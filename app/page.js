import Hero from '../components/Hero';
import Booking from '../components/Booking';
import db from '../lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { services, stylists } = await db.catalog();
  return (
    <main>
      <Hero />
      <Booking services={services} stylists={stylists} />
    </main>
  );
}
