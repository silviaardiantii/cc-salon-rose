import Link from 'next/link';

export default function Header() {
  return (
    <header><div className="wrap">
      <Link className="logo" href="/">Rosé Salon</Link>
      <nav>
        <Link href="/#layanan">Layanan</Link><Link href="/tentang">Tentang</Link><Link href="/riwayat">Riwayat</Link>
        <Link className="btn" href="/#layanan">Reservasi sekarang</Link>
      </nav>
    </div></header>
  );
}
