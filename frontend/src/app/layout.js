import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/lib/AuthContext';

export const metadata = {
  title: 'Bharat Darpan — Incredible India',
  description:
    'Discover India: cities, attractions, verified guides, bookings, reviews and packages.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
        />
      </head>
      <body>
        <AuthProvider>
          <Navbar />
          <main id="top">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
