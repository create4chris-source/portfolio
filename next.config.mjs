import { withContentCollections } from "@content-collections/next";

// Set STATIC_EXPORT=true to build plain HTML files into /out (used for
// GitHub Pages). NEXT_PUBLIC_BASE_PATH is the sub-folder the site lives in,
// e.g. "/portfolio" for https://user.github.io/portfolio. Leave both unset
// on Vercel.
const staticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(staticExport && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  ...(basePath && { basePath }),
  // Static hosts ignore these headers, so only send them from a server.
  ...(!staticExport && { headers: securityHeaders }),
};

async function securityHeaders() {
  return [
    {
      source: "/:path*",
      headers: [
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
        {
          key: "X-Frame-Options",
          // Only this site may frame itself (the form builder shows a live preview).
          value: "SAMEORIGIN",
        },
        {
          key: "Referrer-Policy",
          value: "strict-origin-when-cross-origin",
        },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
  ];
}

// withContentCollections must be the outermost plugin
export default withContentCollections(nextConfig);
