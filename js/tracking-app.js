const DO_STORAGE_KEY = 'sitta_delivery_orders';
const UPDATES_STORAGE_KEY = 'sitta_updates_log';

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

const initialOrders = loadJSON(DO_STORAGE_KEY, window.deliveryOrders || []);
const initialUpdates = loadJSON(UPDATES_STORAGE_KEY, []);

new Vue({
  el: '#tracking-app',
  data() {
    return {
      deliveryOrders: initialOrders,
      trackingFilters: {
        search: '',
        status: 'semua',
        prioritas: 'semua'
      },
      searchSummary: 'Menampilkan semua DO aktif.',
      updateForm: {
        selectedDo: '',
        status: '',
        progress: 0,
        catatan: ''
      },
      statusHint: '',
      updateErrors: [],
      updateAlerts: [],
      updatesLog: initialUpdates
    };
  },
  computed: {
    statusOptions() {
      const set = new Set(this.deliveryOrders.map((order) => order.status));
      return Array.from(set).sort();
    },
    filteredDeliveryOrders() {
      const search = this.trackingFilters.search.toLowerCase();
      return this.deliveryOrders.filter((order) => {
        const matchesSearch = !search
          || order.noDo.toLowerCase().includes(search)
          || order.tujuan.toLowerCase().includes(search)
          || order.kota.toLowerCase().includes(search);
        const matchesStatus = this.trackingFilters.status === 'semua'
          || order.status === this.trackingFilters.status;
        const matchesPriority = this.trackingFilters.prioritas === 'semua'
          || order.prioritas === this.trackingFilters.prioritas;
        return matchesSearch && matchesStatus && matchesPriority;
      });
    },
    statusSummary() {
      const map = this.deliveryOrders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {});
      return Object.keys(map).map((status) => ({ status, total: map[status] }));
    }
  },
  methods: {
    statusBadge(order) {
      if (order.status === 'Tertunda') {
        return 'badge badge--danger';
      }
      if (order.status === 'Dalam Perjalanan') {
        return 'badge badge--warn';
      }
      if (order.status === 'Terkirim') {
        return 'badge badge--success';
      }
      return 'badge';
    },
    selectOrder(order) {
      this.updateForm.selectedDo = order.noDo;
      this.updateForm.status = order.status;
      this.updateForm.progress = order.progress;
      this.updateForm.catatan = `Pembaruan ${order.tujuan}`;
      this.statusHint = '';
    },
    validateUpdate() {
      this.updateErrors = [];
      if (!this.updateForm.selectedDo) {
        this.updateErrors.push('Pilih nomor DO yang ingin diperbarui.');
      }
      if (!this.updateForm.status) {
        this.updateErrors.push('Status terbaru wajib diisi.');
      }
      if (this.updateForm.progress < 0 || this.updateForm.progress > 100) {
        this.updateErrors.push('Progress harus berada pada rentang 0-100%.');
      }
      if (!this.updateForm.catatan) {
        this.updateErrors.push('Catatan diperlukan untuk arsip.');
      }
      return this.updateErrors.length === 0;
    },
    submitUpdate() {
      this.updateAlerts = [];
      if (!this.validateUpdate()) {
        return;
      }
      const target = this.deliveryOrders.find(
        (order) => order.noDo === this.updateForm.selectedDo
      );
      if (!target) {
        this.updateErrors.push('Nomor DO tidak ditemukan di daftar.');
        return;
      }
      target.status = this.updateForm.status;
      target.progress = this.updateForm.progress;
      target.riwayat.push({
        tanggal: new Date().toLocaleDateString('id-ID'),
        status: this.updateForm.status
      });
      const logEntry = {
        id: Date.now(),
        tanggal: new Date().toLocaleString('id-ID'),
        catatan: `DO ${target.noDo} diperbarui menjadi ${this.updateForm.status}.`
      };
      this.updatesLog.unshift(logEntry);
      this.updateAlerts.push({
        id: logEntry.id,
        pesan: `Status DO ${target.noDo} berhasil diperbarui.`,
        status: this.updateForm.status
      });
      this.persistDeliveryOrders();
      this.persistUpdatesLog();
      this.resetUpdate();
    },
    resetUpdate() {
      this.updateForm = {
        selectedDo: '',
        status: '',
        progress: 0,
        catatan: ''
      };
      this.statusHint = '';
    },
    persistDeliveryOrders() {
      saveJSON(DO_STORAGE_KEY, this.deliveryOrders);
    },
    persistUpdatesLog() {
      saveJSON(UPDATES_STORAGE_KEY, this.updatesLog);
    }
  },
  watch: {
    'trackingFilters.search'(value) {
      if (!value) {
        this.searchSummary = 'Menampilkan semua DO aktif.';
        return;
      }
      if (value.length < 3) {
        this.searchSummary = 'Masukkan minimal 3 karakter untuk pencarian yang lebih tepat.';
      } else {
        this.searchSummary = `Menemukan ${this.filteredDeliveryOrders.length} DO dengan kata kunci "${value}".`;
      }
    },
    'updateForm.status'(status) {
      if (!status) {
        this.statusHint = '';
        return;
      }
      if (status === 'Tertunda') {
        this.statusHint = 'Pastikan mencantumkan alasan penundaan di catatan.';
      } else if (status === 'Terkirim') {
        this.statusHint = 'Jangan lupa menghubungi penerima untuk konfirmasi diterima.';
      } else {
        this.statusHint = 'Status diperbarui, periksa kembali progres agar sesuai.';
      }
    },
    'updateForm.progress'(progress) {
      if (progress > 100) {
        this.updateForm.progress = 100;
      } else if (progress < 0) {
        this.updateForm.progress = 0;
      }
      if (progress === 100 && this.updateForm.status !== 'Terkirim') {
        this.statusHint = 'Progress 100% sebaiknya menggunakan status Terkirim.';
      }
    }
  }
});
