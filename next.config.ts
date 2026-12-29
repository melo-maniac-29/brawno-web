import type { NextConfig } from 'next';

// Every page is written as a file at build time. scripts/postbuild.ts then takes Next's own scripts out.
const config: NextConfig = {
  output: 'export',
  poweredByHeader: false,
  reactStrictMode: true,
  // The Functions import a file the build writes afterwards, so types are checked after it (package.json).
  typescript: { ignoreBuildErrors: true },
};

export default config;
