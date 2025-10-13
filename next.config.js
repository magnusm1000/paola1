/** @type {import('next').NextConfig} */
module.exports = {
  output: "standalone",
  basePath: '/paola',
    // swcMinify: false, // disables CSS minification
  assetPrefix: process.env.NODE_ENV === 'development'
    ? '/weigel'
    : ''
  };
