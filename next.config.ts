import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const cspDefault = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' *.google.com *.googletagmanager.com *.googlesyndication.com *.doubleclick.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: *.google.com *.googlesyndication.com *.doubleclick.net",
  "frame-ancestors 'none'",
  "connect-src 'self' *.google-analytics.com *.googletagmanager.com",
].join("; ");

const cspEmbed = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "frame-ancestors *",
].join("; ");

const sharedHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [
          { key: "Content-Security-Policy", value: cspEmbed },
          ...sharedHeaders,
        ],
      },
      {
        source: "/((?!embed).*)",
        headers: [
          { key: "Content-Security-Policy", value: cspDefault },
          { key: "X-Frame-Options", value: "DENY" },
          ...sharedHeaders,
        ],
      },
    ];
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
