import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabaseOrigin = "https://*.supabase.co";
let supabaseWebSocket = "wss://*.supabase.co";
if (supabaseUrl) {
  try {
    const url = new URL(supabaseUrl);
    supabaseOrigin = url.origin;
    supabaseWebSocket = `${url.protocol === "http:" ? "ws:" : "wss:"}//${url.host}`;
  } catch {
    // Keep a restrictive Supabase wildcard if the build value is not a valid URL.
  }
}

// unsafe-inline supports current Next.js inline bootstrap/style output; unsafe-eval is limited to development.
const contentSecurityPolicy = [
  "default-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  `img-src 'self' data: blob: ${supabaseOrigin} https://avatars.githubusercontent.com`,
  `connect-src 'self' ${supabaseOrigin} ${supabaseWebSocket}`,
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
    ];
  },
};

export default nextConfig;
