export const bad = m => Object.assign(new Error(m), { status: 400 });
const wib = () => new Date(Date.now() + 7 * 3600e3); // waktu WIB lewat getter UTC

// Tanggal harus hari ini sampai 30 hari ke depan. Hasilnya batas jam paling awal pada hari itu (menit).
export function check(day) {
  const w = wib(), t = w.toISOString().slice(0, 10), max = new Date(w.getTime() + 30 * 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < t || day > max) throw bad('Pilih tanggal dalam 30 hari ke depan.');
  return day === t ? w.getUTCHours() * 60 + w.getUTCMinutes() + 60 : 0;
}
export const fail = e => {
  if (!e.status) console.error(e);
  return Response.json({ error: e.status ? e.message : 'Terjadi kendala di server. Coba lagi sebentar.' }, { status: e.status || 500 });
};
