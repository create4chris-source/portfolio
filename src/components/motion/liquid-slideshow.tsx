"use client";

/* eslint-disable @next/next/no-img-element */
import { cn, linkProps, withBase } from "@/lib/utils";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export interface Slide {
  src: string;
  title: string;
  href?: string;
}

const HOLD = 5200; // how long a picture stays
const MELT = 1500; // how long the change takes

const VERTEX = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

/* Two pictures and a noise field. While one replaces the other, the noise bends both,
   so the edge runs like ink. The pointer pushes the picture around it a little. */
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D a,b;
uniform vec2 size,sizeA,sizeB,mouse,push;
uniform float t;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<4;i++){v+=s*noise(p);p=p*2.03+17.;s*=.5;}return v;}
vec2 cover(vec2 q,vec2 img){float k=max(size.x/img.x,size.y/img.y);return (q-.5)*size/(img*k)+.5;}
void main(){
  float aspect=size.x/size.y;
  vec2 q=vec2(uv.x*aspect,uv.y);
  float d=distance(q,vec2(mouse.x*aspect,mouse.y));
  vec2 bend=push*exp(-d*d*14.)*.35;
  float n=fbm(q*2.3+3.);
  float edge=smoothstep(0.,1.,clamp((t*1.7-(n*.75+uv.x*.25))/.45,0.,1.));
  float wave=sin(t*3.14159);
  vec2 warp=(vec2(fbm(q*3.+7.),fbm(q*3.-11.))-.47)*wave*.55;
  vec4 A=texture2D(a,cover(uv-bend+warp*t,sizeA)*(1.-.06*t)+.03*t);
  vec4 B=texture2D(b,cover(uv-bend-warp*(1.-t),sizeB)*(1.-.06*(1.-t))+.03*(1.-t));
  gl_FragColor=mix(A,B,edge);
}`;

/** Loads a picture so WebGL may read it. Rejects when another website doesn't allow that. */
function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

interface Stage {
  show: (index: number) => void;
  melt: (from: number, to: number) => void;
  poke: (x: number, y: number, dx: number, dy: number) => void;
  destroy: () => void;
}

function createStage(canvas: HTMLCanvasElement, images: HTMLImageElement[]): Stage | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const textures = images.map((img) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    return texture;
  });
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { a: at("a"), b: at("b"), size: at("size"), sizeA: at("sizeA"), sizeB: at("sizeB"), mouse: at("mouse"), push: at("push"), t: at("t") };
  gl.uniform1i(u.a, 0);
  gl.uniform1i(u.b, 1);

  let from = 0;
  let to = 0;
  let started = 0;
  let frame = 0;
  const mouse = { x: 0.5, y: 0.5 };
  const push = { x: 0, y: 0 };

  const bind = (unit: number, index: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[index]!);
    gl.uniform2f(unit ? u.sizeB : u.sizeA, images[index]!.naturalWidth, images[index]!.naturalHeight);
  };
  const draw = (now: number) => {
    frame = 0;
    const x = started ? Math.min(1, (now - started) / MELT) : 1;
    const t = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    bind(0, from);
    bind(1, to);
    gl.uniform1f(u.t, t);
    gl.uniform2f(u.mouse, mouse.x, mouse.y);
    gl.uniform2f(u.push, push.x, push.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    push.x *= 0.92;
    push.y *= 0.92;
    if (x >= 1) started = 0;
    // Stand still between changes, so the page doesn't use power for nothing.
    if (started || Math.abs(push.x) + Math.abs(push.y) > 0.0015) request();
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const resize = () => {
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.size, canvas.width, canvas.height);
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    show(index) {
      from = to = index;
      started = 0;
      request();
    },
    melt(a, b) {
      from = a;
      to = b;
      started = performance.now();
      request();
    },
    poke(x, y, dx, dy) {
      mouse.x = x;
      mouse.y = y;
      push.x = Math.max(-0.3, Math.min(0.3, push.x + dx * 1.4));
      push.y = Math.max(-0.3, Math.min(0.3, push.y + dy * 1.4));
      request();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(program);
    },
  };
}

/**
 * Full-size pictures that melt into each other. Without WebGL they simply
 * fade, and for people who ask for less motion they only change on a tap.
 */
export function LiquidSlideshow({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [awake, setAwake] = useState(false); // false until the first picture is shown, so the others can wait
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const current = useRef(0);
  const visible = useRef(true);

  const go = useCallback((next: number) => {
    const from = current.current;
    if (next === from) return;
    current.current = next;
    setIndex(next);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) stage.current?.show(next);
    else stage.current?.melt(from, next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAwake(true);
    if (slides.length > 1) setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    Promise.all(slides.map((s) => load(withBase(s.src))))
      .then((images) => {
        if (cancelled || !canvas.current) return;
        stage.current = createStage(canvas.current, images);
        stage.current?.show(current.current);
        if (stage.current) setReady(true);
      })
      .catch(() => {}); // the plain pictures underneath keep working
    const observer = new IntersectionObserver(([entry]) => (visible.current = entry!.isIntersecting));
    if (root.current) observer.observe(root.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      stage.current?.destroy();
      stage.current = null;
    };
  }, [slides]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      if (visible.current && !document.hidden) go((current.current + 1) % slides.length);
    }, HOLD);
    return () => clearInterval(id);
  }, [playing, slides.length, go]);

  const slide = slides[index]!;
  const control = "flex size-11 cursor-pointer items-center justify-center rounded-md bg-black/60 text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <div
      ref={root}
      className="absolute inset-0"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        stage.current?.poke((e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height, e.movementX / box.width, -e.movementY / box.height);
      }}
    >
      {slides.map((s, i) =>
        i === 0 || awake ? (
          <img
            key={`${s.src}-${i}`}
            src={withBase(s.src)}
            alt={i === index ? `Preview of ${s.title}` : ""}
            fetchPriority={i === 0 ? "high" : "low"}
            className={cn("absolute inset-0 size-full object-cover transition-opacity duration-700 motion-reduce:transition-none", i === index ? "opacity-100" : "opacity-0")}
          />
        ) : null,
      )}
      <canvas ref={canvas} aria-hidden="true" className={cn("absolute inset-0 size-full", ready ? "opacity-100" : "opacity-0")} />
      {slides.length > 1 && (
        <div className="absolute right-5 top-5 z-10 flex items-center gap-2 sm:right-8 sm:top-8">
          {slide.href ? (
            <a {...linkProps(slide.href)} className="rounded-md bg-black/60 px-3.5 py-2.5 text-sm font-medium text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {slide.title}
            </a>
          ) : (
            <p className="rounded-md bg-black/60 px-3.5 py-2.5 text-sm font-medium text-white">{slide.title}</p>
          )}
          <button type="button" className={control} aria-label={playing ? "Pause the pictures" : "Play the pictures"} onClick={() => setPlaying((x) => !x)}>
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
          <button type="button" className={control} aria-label="Next picture" onClick={() => go((current.current + 1) % slides.length)}>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
