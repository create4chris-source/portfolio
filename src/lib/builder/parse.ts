/**
 * Reads an existing portfolio.config.ts WITHOUT running it.
 *
 * This is a tiny parser for plain data: objects, arrays, strings, numbers,
 * true/false/null, comments and trailing commas. Anything else (variables,
 * function calls, spreads, `${...}` in template strings) is rejected with a
 * line number, so pasted text can never execute code.
 */

export class ConfigParseError extends Error {
  constructor(message: string, public line: number) {
    super(`Line ${line}: ${message}`);
    this.name = "ConfigParseError";
  }
}

const MAX_DEPTH = 40;

export function parseConfigSource(source: string): unknown {
  if (source.length > 1_000_000) throw new ConfigParseError("this file is too large to import", 1);
  let i = 0;
  const src = source;

  const lineAt = (pos: number) => src.slice(0, pos).split("\n").length;
  const fail = (msg: string, pos = i): never => {
    throw new ConfigParseError(msg, lineAt(pos));
  };

  function skip() {
    for (;;) {
      const c = src[i];
      if (c === " " || c === "\t" || c === "\n" || c === "\r" || c === "\uFEFF" || c === "\u00A0") i++;
      else if (c === "/" && src[i + 1] === "/") {
        while (i < src.length && src[i] !== "\n") i++;
      } else if (c === "/" && src[i + 1] === "*") {
        const end = src.indexOf("*/", i + 2);
        if (end < 0) fail("a /* comment */ is never closed");
        i = end + 2;
      } else return;
    }
  }

  function parseString(): string {
    const q = src[i];
    const start = i;
    i++;
    let out = "";
    for (;;) {
      if (i >= src.length) fail("a text value is missing its closing quote", start);
      const c = src[i];
      if (c === q) {
        i++;
        return out;
      }
      if (q === "`" && c === "$" && src[i + 1] === "{") fail("${...} inside `backticks` can't be imported. Use plain text.");
      if (c === "\n" && q !== "`") fail("a text value is missing its closing quote", start);
      if (c !== "\\") {
        out += c;
        i++;
        continue;
      }
      const e = src[i + 1];
      i += 2;
      switch (e) {
        case "n": out += "\n"; break;
        case "t": out += "\t"; break;
        case "r": out += "\r"; break;
        case "b": out += "\b"; break;
        case "f": out += "\f"; break;
        case "v": out += "\v"; break;
        case "0": out += "\0"; break;
        case "\r": if (src[i] === "\n") i++; break; // line continuation
        case "\n": break;
        case "x": {
          const hex = src.slice(i, i + 2);
          if (!/^[0-9a-fA-F]{2}$/.test(hex)) fail("bad \\x escape");
          out += String.fromCharCode(parseInt(hex, 16));
          i += 2;
          break;
        }
        case "u": {
          let hex: string;
          if (src[i] === "{") {
            const end = src.indexOf("}", i);
            hex = src.slice(i + 1, end);
            i = end + 1;
          } else {
            hex = src.slice(i, i + 4);
            i += 4;
          }
          if (!/^[0-9a-fA-F]{1,6}$/.test(hex) || parseInt(hex, 16) > 0x10ffff) fail("bad \\u escape");
          out += String.fromCodePoint(parseInt(hex, 16));
          break;
        }
        case undefined: fail("a text value is missing its closing quote", start); break;
        default: out += e;
      }
    }
  }

  function parseValue(depth: number): unknown {
    if (depth > MAX_DEPTH) fail("the file is nested too deeply");
    skip();
    const c = src[i];
    let value: unknown;
    if (c === "{") value = parseObject(depth);
    else if (c === "[") value = parseArray(depth);
    else if (c === '"' || c === "'" || c === "`") {
      let s = parseString();
      // Allow "long text " + "joined like this".
      for (;;) {
        skip();
        if (src[i] !== "+") break;
        i++;
        skip();
        if (src[i] !== '"' && src[i] !== "'" && src[i] !== "`") fail("only text can be joined with +");
        s += parseString();
      }
      value = s;
    } else {
      const m = /^(-?(?:\d[\d_]*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null|undefined)(?![\w$])/.exec(src.slice(i, i + 64));
      if (!m) {
        const word = /^[^\s,}\]]{1,30}/.exec(src.slice(i))?.[0] ?? src[i] ?? "end of file";
        fail(`"${word}" isn't plain data. The importer only reads text, numbers, true/false, lists and { } blocks.`);
      }
      i += m![0].length;
      const w = m![0];
      value = w === "true" ? true : w === "false" ? false : w === "null" ? null : w === "undefined" ? undefined : Number(w.replace(/_/g, ""));
    }
    skip();
    if (src.startsWith("as const", i)) i += "as const".length;
    return value;
  }

  function parseObject(depth: number): Record<string, unknown> {
    const out: Record<string, unknown> = Object.create(null);
    i++; // {
    for (;;) {
      skip();
      if (src[i] === "}") {
        i++;
        return { ...out };
      }
      if (src.startsWith("...", i)) fail("\"...\" (spread) can't be imported");
      let k: string;
      if (src[i] === '"' || src[i] === "'") k = parseString();
      else {
        const m = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 200));
        if (!m) fail("expected a field name");
        k = m![0];
        i += k.length;
      }
      skip();
      if (src[i] !== ":") fail(`expected ":" after ${k}`);
      i++;
      const v = parseValue(depth + 1);
      if (k !== "__proto__" && k !== "constructor" && k !== "prototype") out[k] = v;
      skip();
      if (src[i] === ",") i++;
      else if (src[i] !== "}") fail(`expected "," or "}" after ${k}`);
    }
  }

  function parseArray(depth: number): unknown[] {
    const out: unknown[] = [];
    i++; // [
    for (;;) {
      skip();
      if (src[i] === "]") {
        i++;
        return out;
      }
      if (out.length > 10_000) fail("a list is too long");
      out.push(parseValue(depth + 1));
      skip();
      if (src[i] === ",") i++;
      else if (src[i] !== "]") fail(`expected "," or "]" in a list`);
    }
  }

  // Find the object passed to definePortfolio(...) or after `export default`.
  const call = /definePortfolio\s*\(/.exec(src);
  const exp = /export\s+default\s+/.exec(src);
  const anchor = call ? call.index + call[0].length : exp ? exp.index + exp[0].length : -1;
  if (anchor < 0) {
    // Also accept a bare { ... } block.
    i = 0;
    skip();
    if (src[i] !== "{") throw new ConfigParseError('couldn\'t find "definePortfolio({" in this text', 1);
  } else {
    i = anchor;
    skip();
    if (src[i] !== "{") fail('expected "{" after definePortfolio(');
  }
  return parseObject(0);
}
