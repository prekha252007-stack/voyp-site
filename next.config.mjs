/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['nodemailer'],
  // Membership is switched off for now; old links go to the homepage.
  async redirects() {
    return [{ source: '/membership', destination: '/', permanent: false }];
  },
};

export default nextConfig;
