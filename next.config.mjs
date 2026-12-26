export default {
  devIndicators: false,
  turbopack: { root: process.cwd() },
  async redirects() {
    return [{ source: "/contact", destination: "/connect", permanent: true }];
  },
};
