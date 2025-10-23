/** @type {import('next').NextConfig} */
module.exports = {
  output: "standalone",
  basePath: '/paola',
  /* // Weitereleitung der API-Anfragen an die externe API
  async rewrites() {
    return [
      {
        // Wenn das Front-end diese URL aufruft...
        source: '/api/:path*',
        // ... leitet Next.js die Anfrage weiter an die tatsächliche API-URL
        destination: 'https://studie.tel.ifi.lmu.de/paola/api/:path*',
      },
    ]
  },*/
    // swcMinify: false, // disables CSS minification
  assetPrefix: process.env.NODE_ENV === 'development'
    ? '/paola'
    : ''
  };
