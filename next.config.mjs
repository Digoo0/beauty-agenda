// O app é 100% client-side (Supabase no navegador), então pode ser exportado como
// site estático — necessário para o GitHub Pages.
// NEXT_PUBLIC_BASE_PATH = subpasta onde o site fica (ex.: "/beauty-agenda" no Pages).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
