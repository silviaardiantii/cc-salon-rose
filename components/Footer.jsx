import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="foot"><div className="wrap">
      <div><b>Rosé Salon</b><br />Perawatan cantik, tanpa terburu-buru.</div>
      <div>Buka setiap hari, 09.00 sampai 19.00<br />Jl. Mawar Merah No. 12, Jakarta<br />WhatsApp: 0812-0000-0000</div>
      <div><Link href="/tentang">Tentang kami</Link><br /><Link href="/riwayat">Riwayat reservasi</Link></div>
    </div></footer>
  );
}
