/** @type {import('next').NextConfig} */
module.exports = {
  output: "standalone",
    // swcMinify: false, // disables CSS minification
  assetPrefix: process.env.NODE_ENV === 'development'
    ? '/weigel'
    : ''
  };
