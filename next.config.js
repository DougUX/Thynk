// next.config.js
module.exports = {
  output: 'export',       // generate static HTML into /out
  trailingSlash: true,    // /work/velvora → /work/velvora/index.html (needed for FTP hosts)
  reactStrictMode: true,
  images: {
    unoptimized: true,    // required for static export
  },
};
