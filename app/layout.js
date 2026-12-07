import { Gloock, Outfit } from 'next/font/google';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './globals.css';

const display = Gloock({ weight: '400', subsets: ['latin'], variable: '--font-d' });
const sans = Outfit({ weight: ['300', '400', '500', '600'], subsets: ['latin'], variable: '--font-s' });

export const metadata = {
  title: 'Rosé Salon | Reservasi online',
  description: 'Reservasi perawatan rambut, kuku, wajah, dan tubuh. Pilih layanan, stylist, dan jam kosong dalam satu halaman.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${sans.variable}`}>
      <body><Header />{children}<Footer /></body>
    </html>
  );
}
