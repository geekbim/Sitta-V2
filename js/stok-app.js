const REQUEST_STORAGE_KEY = 'sitta_requests_log';

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn('Gagal membaca data lokal', error);
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Gagal menyimpan data lokal', error);
  }
}

new Vue({
  el: '#stok-app',
  data() {
    return {
      bahanAjar: window.stokBahanAjar || [],
      stokFilters: {
        search: '',
        kategori: 'semua',
        gudang: 'semua',
        status: 'semua'
      },
      searchFeedback: 'Menampilkan seluruh data stok',
      selectedItem: null,
      requestForm: {
        kode: '',
        jumlah: 1,
        pengaju: '',
        kebutuhan: '',
        catatan: ''
      },
      quantityHint: '',
      requestErrors: [],
      successMessage: '',
      requestsLog: []
    };
  },
  created() {
    this.requestsLog = loadJSON(REQUEST_STORAGE_KEY, []);
  },
  computed: {
    categories() {
      const set = new Set(this.bahanAjar.map((item) => item.kategori));
      return Array.from(set).sort();
    },
    gudangOptions() {
      const set = new Set(this.bahanAjar.map((item) => item.gudang));
      return Array.from(set).sort();
    },
    filteredBahanAjar() {
      return this.bahanAjar.filter((item) => {
        const search = this.stokFilters.search.toLowerCase();
        const matchesSearch = !search
          || item.nama.toLowerCase().includes(search)
          || item.kode.toLowerCase().includes(search);
        const matchesCategory = this.stokFilters.kategori === 'semua'
          || item.kategori === this.stokFilters.kategori;
        const matchesGudang = this.stokFilters.gudang === 'semua'
          || item.gudang === this.stokFilters.gudang;
        const matchesStatus = this.stokFilters.status === 'semua'
          || (this.stokFilters.status === 'menipis' && this.isLowStock(item))
          || (this.stokFilters.status === 'aman' && !this.isLowStock(item));

        return matchesSearch && matchesCategory && matchesGudang && matchesStatus;
      });
    },
    lowStockItems() {
      return this.bahanAjar.filter((item) => this.isLowStock(item));
    },
    totalUnit() {
      return this.bahanAjar.reduce((total, item) => total + item.stok, 0);
    }
  },
  methods: {
    isLowStock(item) {
      return item.stok <= item.minimum;
    },
    statusLabel(item) {
      if (this.isLowStock(item)) {
        return 'Perlu Reorder';
      }
      if (item.stok - item.minimum < 15) {
        return 'Waspada';
      }
      return 'Aman';
    },
    statusBadge(item) {
      if (this.isLowStock(item)) {
        return 'badge badge--danger';
      }
      if (item.stok - item.minimum < 15) {
        return 'badge badge--warn';
      }
      return 'badge badge--success';
    },
    selectForRequest(item) {
      this.selectedItem = item;
      this.requestForm.kode = item.kode;
      const recommendedQty = Math.max(item.minimum * 2 - item.stok, 1);
      this.requestForm.jumlah = recommendedQty;
      this.quantityHint = `Disarankan memesan minimal ${recommendedQty} paket untuk kembali ke batas aman.`;
    },
    validateRequest() {
      this.requestErrors = [];
      if (!this.requestForm.kode) {
        this.requestErrors.push('Kode bahan ajar wajib diisi.');
      }
      if (!this.selectedItem) {
        this.requestErrors.push('Pilih kode yang valid dari tabel.');
      }
      if (!this.requestForm.jumlah || this.requestForm.jumlah < 1) {
        this.requestErrors.push('Jumlah harus lebih besar dari 0.');
      }
      if (!this.requestForm.pengaju) {
        this.requestErrors.push('Nama pengaju wajib diisi.');
      }
      if (!this.requestForm.kebutuhan) {
        this.requestErrors.push('Tujuan distribusi wajib dipilih.');
      }
      return this.requestErrors.length === 0;
    },
    submitRequest() {
      this.successMessage = '';
      if (!this.validateRequest()) {
        return;
      }
      const log = {
        id: Date.now(),
        kode: this.requestForm.kode,
        nama: this.selectedItem ? this.selectedItem.nama : '-',
        jumlah: this.requestForm.jumlah,
        pengaju: this.requestForm.pengaju,
        kebutuhan: this.requestForm.kebutuhan,
        tanggal: new Date().toLocaleString('id-ID')
      };
      this.requestsLog.unshift(log);
      this.persistRequests();
      this.successMessage = 'Pengajuan berhasil dikirim ke bagian pengadaan.';
      this.resetForm();
    },
    resetForm() {
      this.requestForm = {
        kode: '',
        jumlah: 1,
        pengaju: '',
        kebutuhan: '',
        catatan: ''
      };
      this.selectedItem = null;
      this.quantityHint = '';
    },
    persistRequests() {
      saveJSON(REQUEST_STORAGE_KEY, this.requestsLog);
    }
  },
  watch: {
    'stokFilters.search'(newValue) {
      if (!newValue) {
        this.searchFeedback = 'Menampilkan seluruh data stok';
        return;
      }
      if (newValue.length < 3) {
        this.searchFeedback = 'Ketik minimal 3 huruf untuk pencarian yang lebih spesifik.';
      } else {
        this.searchFeedback = `Mencari dengan kata kunci "${newValue}"...`;
      }
    },
    'requestForm.kode'(kode) {
      if (!kode) {
        this.selectedItem = null;
        return;
      }
      const match = this.bahanAjar.find(
        (item) => item.kode.toLowerCase() === kode.toLowerCase()
      );
      this.selectedItem = match || null;
      if (!match) {
        this.quantityHint = 'Kode belum ditemukan, pastikan huruf kapital sesuai.';
      } else {
        this.quantityHint = '';
      }
    },
    'requestForm.jumlah'(jumlah) {
      if (jumlah < 1) {
        this.requestForm.jumlah = 1;
        this.quantityHint = 'Jumlah minimal 1 paket.';
        return;
      }
      if (this.selectedItem && jumlah < this.selectedItem.minimum) {
        this.quantityHint = `Jumlah di bawah batas minimal ${this.selectedItem.minimum} paket.`;
      } else {
        this.quantityHint = '';
      }
    }
  }
});
