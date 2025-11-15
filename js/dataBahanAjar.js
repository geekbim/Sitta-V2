const stokBahanAjar = [
  {
    kode: 'UTM-001',
    nama: 'Matematika Ekonomi 1',
    kategori: 'Matematika',
    tingkat: 'S1 Manajemen',
    gudang: 'Jakarta Timur',
    stok: 120,
    minimum: 80,
    satuan: 'paket',
    updated: '2024-05-02'
  },
  {
    kode: 'UTK-014',
    nama: 'Pengantar Akuntansi',
    kategori: 'Akuntansi',
    tingkat: 'D3 Akuntansi',
    gudang: 'Jakarta Timur',
    stok: 45,
    minimum: 60,
    satuan: 'paket',
    updated: '2024-04-30'
  },
  {
    kode: 'UTM-008',
    nama: 'Statistika Terapan',
    kategori: 'Matematika',
    tingkat: 'S1 Ilmu Komputer',
    gudang: 'Surabaya',
    stok: 70,
    minimum: 50,
    satuan: 'paket',
    updated: '2024-05-01'
  },
  {
    kode: 'UTP-021',
    nama: 'Perencanaan Pembelajaran',
    kategori: 'Pendidikan',
    tingkat: 'S1 PGSD',
    gudang: 'Makassar',
    stok: 25,
    minimum: 40,
    satuan: 'paket',
    updated: '2024-04-28'
  },
  {
    kode: 'UTB-003',
    nama: 'Bahasa Inggris 1',
    kategori: 'Bahasa',
    tingkat: 'Umum',
    gudang: 'Bandung',
    stok: 90,
    minimum: 70,
    satuan: 'paket',
    updated: '2024-05-03'
  },
  {
    kode: 'UTK-031',
    nama: 'Akuntansi Biaya',
    kategori: 'Akuntansi',
    tingkat: 'S1 Akuntansi',
    gudang: 'Jakarta Barat',
    stok: 15,
    minimum: 40,
    satuan: 'paket',
    updated: '2024-05-02'
  }
];

const deliveryOrders = [
  {
    noDo: 'DO-240501',
    tanggal: '2024-05-01',
    tujuan: 'UPBJJ Jakarta',
    kota: 'Jakarta',
    kontak: '0821-5555-1234',
    status: 'Dalam Perjalanan',
    progress: 70,
    prioritas: 'Tinggi',
    petugas: 'Rani Putri',
    pengirim: 'Gudang Jakarta Timur',
    jumlahItem: 140,
    detail: ['UTM-001 (60)', 'UTB-003 (40)', 'UTP-021 (40)'],
    riwayat: [
      { tanggal: '2024-04-30', status: 'Diproses Gudang' },
      { tanggal: '2024-05-01', status: 'Dalam Perjalanan' }
    ]
  },
  {
    noDo: 'DO-240489',
    tanggal: '2024-04-29',
    tujuan: 'UPBJJ Makassar',
    kota: 'Makassar',
    kontak: '0813-1000-2211',
    status: 'Tertunda',
    progress: 45,
    prioritas: 'Sedang',
    petugas: 'Fajar Saputra',
    pengirim: 'Gudang Makassar',
    jumlahItem: 90,
    detail: ['UTP-021 (45)', 'UTB-003 (45)'],
    riwayat: [
      { tanggal: '2024-04-27', status: 'Diproses Gudang' },
      { tanggal: '2024-04-28', status: 'Menunggu Armada' }
    ]
  },
  {
    noDo: 'DO-240475',
    tanggal: '2024-04-25',
    tujuan: 'UPBJJ Surabaya',
    kota: 'Surabaya',
    kontak: '0812-7800-4411',
    status: 'Terkirim',
    progress: 100,
    prioritas: 'Rendah',
    petugas: 'Adi Nugroho',
    pengirim: 'Gudang Surabaya',
    jumlahItem: 110,
    detail: ['UTM-008 (80)', 'UTM-001 (30)'],
    riwayat: [
      { tanggal: '2024-04-24', status: 'Dalam Perjalanan' },
      { tanggal: '2024-04-26', status: 'Terkirim' }
    ]
  },
  {
    noDo: 'DO-240493',
    tanggal: '2024-04-30',
    tujuan: 'UPBJJ Bandung',
    kota: 'Bandung',
    kontak: '0811-8899-7766',
    status: 'Diproses Gudang',
    progress: 30,
    prioritas: 'Tinggi',
    petugas: 'Sinta Laras',
    pengirim: 'Gudang Bandung',
    jumlahItem: 150,
    detail: ['UTB-003 (100)', 'UTK-014 (50)'],
    riwayat: [
      { tanggal: '2024-04-29', status: 'Pesanan Diterima' },
      { tanggal: '2024-04-30', status: 'Diproses Gudang' }
    ]
  }
];

window.stokBahanAjar = stokBahanAjar;
window.deliveryOrders = deliveryOrders;
