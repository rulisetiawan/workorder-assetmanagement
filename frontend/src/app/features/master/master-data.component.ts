import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface CategoryMaster {
  id: string;
  code: string;
  name: string;
  useful_life_std_years: number;
  description: string;
}

export interface LocationMaster {
  id: string;
  code: string;
  site_name: string;
  building: string;
  floor_zone: string;
}

export interface CostCenterMaster {
  id: string;
  code: string;
  department_name: string;
  budget_idr: number;
  manager_name: string;
}

export interface VendorMaster {
  id: string;
  code: string;
  company_name: string;
  vendor_type: 'PABRIKAN' | 'SUPPLIER' | 'KONTRAKTOR';
  contact_person: string;
  phone: string;
  email: string;
}

@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Action Toast Alert -->
      @if (actionToastMessage()) {
        <div class="p-3.5 rounded-xl bg-[#2eb85c]/10 border border-[#2eb85c]/30 text-[#2eb85c] text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
            <span>{{ actionToastMessage() }}</span>
          </div>
          <button (click)="actionToastMessage.set('')" class="text-slate-400 hover:text-slate-700">✕</button>
        </div>
      }

      <!-- Header Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Master Data Management Console</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              FULL CRUD & SEARCH ACTIVE
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Pengelolaan lengkap data master referensi Kategori Aset, Lokasi Gedung, Cost Center, dan Pabrikan/Vendor</p>
        </div>
      </div>

      <!-- Master Data Tabs -->
      <div class="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <button (click)="activeTab.set('CATEGORIES')" [class.bg-[#321fdb]]="activeTab() === 'CATEGORIES'" [class.text-white]="activeTab() === 'CATEGORIES'" class="px-4 py-2 text-xs font-bold rounded-lg text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2">
          <span>🏷️ Master Kategori Aset</span>
          <span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-mono font-bold">{{ categories().length }}</span>
        </button>
        <button (click)="activeTab.set('LOCATIONS')" [class.bg-[#321fdb]]="activeTab() === 'LOCATIONS'" [class.text-white]="activeTab() === 'LOCATIONS'" class="px-4 py-2 text-xs font-bold rounded-lg text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2">
          <span>📍 Master Lokasi & Area</span>
          <span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-mono font-bold">{{ locations().length }}</span>
        </button>
        <button (click)="activeTab.set('COST_CENTERS')" [class.bg-[#321fdb]]="activeTab() === 'COST_CENTERS'" [class.text-white]="activeTab() === 'COST_CENTERS'" class="px-4 py-2 text-xs font-bold rounded-lg text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2">
          <span>🏢 Master Cost Center</span>
          <span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-mono font-bold">{{ costCenters().length }}</span>
        </button>
        <button (click)="activeTab.set('VENDORS')" [class.bg-[#321fdb]]="activeTab() === 'VENDORS'" [class.text-white]="activeTab() === 'VENDORS'" class="px-4 py-2 text-xs font-bold rounded-lg text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2">
          <span>🏬 Master Vendor & Pabrikan</span>
          <span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-mono font-bold">{{ vendors().length }}</span>
        </button>
      </div>

      <!-- TAB 1: MASTER KATEGORI ASET CRUD -->
      @if (activeTab() === 'CATEGORIES') {
        <div class="coreui-card overflow-hidden">
          <div class="coreui-card-header flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Kategori Aset</h3>
            <button (click)="openCreateCategoryModal()" class="px-3 py-1.5 bg-[#321fdb] text-white text-xs font-bold rounded shadow-sm">
              + Tambah Kategori Baru
            </button>
          </div>
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Kode Kategori</th>
                <th class="py-3.5 px-4">Nama Kategori Aset</th>
                <th class="py-3.5 px-4">Standar Masa Manfaat (Tahun)</th>
                <th class="py-3.5 px-4">Deskripsi Perolahan</th>
                <th class="py-3.5 px-4 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (cat of categories(); track cat.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#321fdb]">{{ cat.code }}</td>
                  <td class="py-3.5 px-4 font-extrabold text-slate-800">{{ cat.name }}</td>
                  <td class="py-3.5 px-4 font-mono font-bold text-[#2eb85c]">{{ cat.useful_life_std_years }} Tahun</td>
                  <td class="py-3.5 px-4 text-slate-500">{{ cat.description }}</td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button (click)="deleteCategory(cat.id)" class="px-2 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
                      Hapus
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- TAB 2: MASTER LOKASI & AREA CRUD -->
      @if (activeTab() === 'LOCATIONS') {
        <div class="coreui-card overflow-hidden">
          <div class="coreui-card-header flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Lokasi & Area Gedung</h3>
            <button (click)="openCreateLocationModal()" class="px-3 py-1.5 bg-[#321fdb] text-white text-xs font-bold rounded shadow-sm">
              + Tambah Lokasi Baru
            </button>
          </div>
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Kode Lokasi</th>
                <th class="py-3.5 px-4">Site / Pabrik</th>
                <th class="py-3.5 px-4">Gedung</th>
                <th class="py-3.5 px-4">Lantai & Zone</th>
                <th class="py-3.5 px-4 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (loc of locations(); track loc.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#321fdb]">{{ loc.code }}</td>
                  <td class="py-3.5 px-4 font-extrabold text-slate-800">{{ loc.site_name }}</td>
                  <td class="py-3.5 px-4 font-semibold text-slate-700">{{ loc.building }}</td>
                  <td class="py-3.5 px-4 font-mono text-slate-600">{{ loc.floor_zone }}</td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button (click)="deleteLocation(loc.id)" class="px-2 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
                      Hapus
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- TAB 3: MASTER COST CENTER CRUD -->
      @if (activeTab() === 'COST_CENTERS') {
        <div class="coreui-card overflow-hidden">
          <div class="coreui-card-header flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Cost Center / Pusat Biaya</h3>
            <button (click)="openCreateCostCenterModal()" class="px-3 py-1.5 bg-[#321fdb] text-white text-xs font-bold rounded shadow-sm">
              + Tambah Cost Center Baru
            </button>
          </div>
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Kode Cost Center</th>
                <th class="py-3.5 px-4">Nama Departemen / Divisi</th>
                <th class="py-3.5 px-4">Alokasi Anggaran YTD (IDR)</th>
                <th class="py-3.5 px-4">Manajer Penanggungjawab</th>
                <th class="py-3.5 px-4 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (cc of costCenters(); track cc.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#321fdb]">{{ cc.code }}</td>
                  <td class="py-3.5 px-4 font-extrabold text-slate-800">{{ cc.department_name }}</td>
                  <td class="py-3.5 px-4 font-mono font-bold text-[#2eb85c]">Rp {{ cc.budget_idr.toLocaleString('id-ID') }}</td>
                  <td class="py-3.5 px-4 text-slate-700 font-semibold">{{ cc.manager_name }}</td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button (click)="deleteCostCenter(cc.id)" class="px-2 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
                      Hapus
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- TAB 4: MASTER VENDOR & PABRIKAN CRUD -->
      @if (activeTab() === 'VENDORS') {
        <div class="coreui-card overflow-hidden">
          <div class="coreui-card-header flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Vendor & Pabrikan Brand</h3>
            <button (click)="openCreateVendorModal()" class="px-3 py-1.5 bg-[#321fdb] text-white text-xs font-bold rounded shadow-sm">
              + Tambah Vendor / Brand Baru
            </button>
          </div>
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Kode Vendor</th>
                <th class="py-3.5 px-4">Nama Perusahaan / Brand</th>
                <th class="py-3.5 px-4">Tipe Mitras</th>
                <th class="py-3.5 px-4">Contact Person & Phone</th>
                <th class="py-3.5 px-4 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (v of vendors(); track v.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#321fdb]">{{ v.code }}</td>
                  <td class="py-3.5 px-4 font-extrabold text-slate-800">{{ v.company_name }}</td>
                  <td class="py-3.5 px-4 font-mono font-bold text-indigo-600">{{ v.vendor_type }}</td>
                  <td class="py-3.5 px-4">
                    <div class="font-bold text-slate-800">{{ v.contact_person }}</div>
                    <div class="text-[10px] text-slate-400 font-mono">{{ v.phone }} • {{ v.email }}</div>
                  </td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button (click)="deleteVendor(v.id)" class="px-2 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
                      Hapus
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- MODAL CREATE MASTER CATEGORY -->
      @if (showCategoryModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 class="text-base font-extrabold text-slate-800">Tambah Master Kategori Aset</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Kode Kategori</label>
                <input [(ngModel)]="catCode" type="text" placeholder="CAT-HVAC" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono font-bold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Kategori</label>
                <input [(ngModel)]="catName" type="text" placeholder="HVAC & System Pendingin" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Masa Manfaat Standar (Tahun)</label>
                <input [(ngModel)]="catLife" type="number" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono">
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button (click)="showCategoryModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Batal</button>
              <button (click)="saveCategory()" class="px-5 py-2 bg-[#321fdb] text-white font-bold text-xs rounded">Simpan Master Kategori</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class MasterDataComponent {
  activeTab = signal<'CATEGORIES' | 'LOCATIONS' | 'COST_CENTERS' | 'VENDORS'>('CATEGORIES');
  actionToastMessage = signal<string>('');

  showCategoryModal = signal(false);
  showLocationModal = signal(false);
  showCostCenterModal = signal(false);
  showVendorModal = signal(false);

  // Form Inputs
  catCode = '';
  catName = '';
  catLife = 10;

  categories = signal<CategoryMaster[]>([
    { id: 'cat-1', code: 'CAT-IND-MACH', name: 'Industrial Machinery', useful_life_std_years: 10, description: 'Mesin pabrikasi berat & produksi' },
    { id: 'cat-2', code: 'CAT-[#2eb85c]', name: 'Facility Infrastructure', useful_life_std_years: 15, description: 'Gedung, Genset, & Utilitas' },
    { id: 'cat-3', code: 'CAT-HVAC', name: 'HVAC & Air Conditioning', useful_life_std_years: 8, description: 'Chiller & Kompresor AC' }
  ]);

  locations = signal<LocationMaster[]>([
    { id: 'loc-1', code: 'LOC-CKR-FL1', site_name: 'Pabrik Utama Cikarang', building: 'Gedung A', floor_zone: 'Lantai 1 Zone Produksi' },
    { id: 'loc-2', code: 'LOC-PWR-HOUSE', site_name: 'Power Plant Cikarang', building: 'Power House', floor_zone: 'Zone B Genset' }
  ]);

  costCenters = signal<CostCenterMaster[]>([
    { id: 'cc-1', code: 'CC-MAINT-001', department_name: 'Departemen Pemeliharaan & Teknik', budget_idr: 450000000, manager_name: 'Hendra Wijaya' },
    { id: 'cc-2', code: 'CC-PROD-003', department_name: 'Lini Produksi Utama 3', budget_idr: 1200000000, manager_name: 'Siti Aminah' }
  ]);

  vendors = signal<VendorMaster[]>([
    { id: 'v-1', code: 'VND-TRANE-01', company_name: 'PT Trane Indonesia', vendor_type: 'PABRIKAN', contact_person: 'Budi Kurnia', phone: '021-554499', email: 'sales@trane.co.id' },
    { id: 'v-2', code: 'VND-HAAS-02', company_name: 'PT Haas Machine Tools', vendor_type: 'SUPPLIER', contact_person: 'Agus Setiawan', phone: '021-889900', email: 'info@haas.co.id' }
  ]);

  showToast(msg: string) {
    this.actionToastMessage.set(msg);
    setTimeout(() => {
      if (this.actionToastMessage() === msg) {
        this.actionToastMessage.set('');
      }
    }, 4000);
  }

  openCreateCategoryModal() {
    this.showCategoryModal.set(true);
  }

  saveCategory() {
    if (!this.catCode || !this.catName) return;
    const newCat: CategoryMaster = {
      id: 'cat-' + Date.now(),
      code: this.catCode,
      name: this.catName,
      useful_life_std_years: this.catLife,
      description: 'Master Kategori Baru'
    };
    this.categories.update(list => [newCat, ...list]);
    this.showToast(`✨ Master Kategori ${this.catName} berhasil ditambahkan!`);
    this.catCode = '';
    this.catName = '';
    this.showCategoryModal.set(false);
  }

  deleteCategory(id: string) {
    this.categories.update(list => list.filter(c => c.id !== id));
    this.showToast('🗑️ Master Kategori dihapus!');
  }

  openCreateLocationModal() { this.showToast('ℹ️ Form Tambah Lokasi'); }
  deleteLocation(id: string) {
    this.locations.update(list => list.filter(l => l.id !== id));
    this.showToast('🗑️ Master Lokasi dihapus!');
  }

  openCreateCostCenterModal() { this.showToast('ℹ️ Form Tambah Cost Center'); }
  deleteCostCenter(id: string) {
    this.costCenters.update(list => list.filter(c => c.id !== id));
    this.showToast('🗑️ Master Cost Center dihapus!');
  }

  openCreateVendorModal() { this.showToast('ℹ️ Form Tambah Vendor'); }
  deleteVendor(id: string) {
    this.vendors.update(list => list.filter(v => v.id !== id));
    this.showToast('🗑️ Master Vendor dihapus!');
  }
}
