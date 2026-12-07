// Data awal layanan dan stylist. Otomatis masuk ke database saat pertama kali dijalankan.
const S = (id, name, category, minutes, price, description) => ({ id, name, category, minutes, price, description });
module.exports = {
  services: [
    S(1, 'Potong dan Styling', 'Rambut', 60, 120000, 'Konsultasi bentuk wajah, potong, keramas, dan blow dry.'),
    S(2, 'Creambath', 'Rambut', 60, 150000, 'Perawatan akar dan batang rambut dengan pijat kepala.'),
    S(3, 'Hair Coloring', 'Rambut', 150, 450000, 'Pewarnaan penuh dengan pelindung rambut dan toning.'),
    S(4, 'Hair Smoothing', 'Rambut', 180, 650000, 'Rambut halus berkilau, tahan sampai berbulan-bulan.'),
    S(5, 'Manicure', 'Kuku', 45, 90000, 'Rapikan kuku dan kutikula, cat warna pilihan.'),
    S(6, 'Pedicure', 'Kuku', 60, 110000, 'Rendam, scrub, rapikan kuku kaki, dan cat warna.'),
    S(7, 'Nail Art', 'Kuku', 90, 180000, 'Desain kuku sesuai referensi, termasuk gel polish.'),
    S(8, 'Facial Glow', 'Wajah', 75, 250000, 'Bersihkan, eksfoliasi, masker, dan pijat wajah.'),
    S(9, 'Eyelash Lift', 'Wajah', 60, 220000, 'Bulu mata melentik alami tanpa ekstensi.'),
    S(10, 'Massage Relax', 'Tubuh', 60, 200000, 'Pijat seluruh tubuh dengan minyak aromaterapi.')
  ],
  stylists: [
    { id: 1, name: 'Dinda', role: 'Penata rambut', skills: 'Rambut', color: '#ff8fb1' },
    { id: 2, name: 'Maya', role: 'Nail artist', skills: 'Kuku', color: '#ffb199' },
    { id: 3, name: 'Sekar', role: 'Terapis kecantikan', skills: 'Wajah,Tubuh', color: '#e9a5d8' },
    { id: 4, name: 'Ratih', role: 'Stylist senior', skills: 'Rambut,Kuku,Wajah,Tubuh', color: '#f08aa0' }
  ]
};
