/** @type {import('next').NextConfig} */
module.exports = {
  output: "standalone",
  assetPrefix: process.env.NODE_ENV === 'development'
    ? '/weigel'
    : ''
};
