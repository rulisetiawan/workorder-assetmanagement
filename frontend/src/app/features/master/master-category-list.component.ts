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

@Component({
  selector: 'app-master-category-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      @if (toastMsg()) {
        <div class="p-3.5 rounded-xl bg-[#2eb85c]/10 border border-[#2eb85c]/30 text-[#2eb85c] text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
          <span>{{ toastMsg() }}</span>
          <button (click)="toastMsg.set('')" class="text-slate-400">✕</button>
        </div>
      }

      <!-- Header Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Master Kategori Aset Tetap</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              SUB-MENU KATEGORI
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Pengelolaan data master referensi kategori aset dan standar masa manfaat PSAK 16</p>
        </div>

        <button (click)="showModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
          + Tambah Kategori Baru
        </button>
      </div>

      <!-- Categories DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Referensi Kategori Aset</h3>
          <span class="text-xs font-mono text-slate-500">Total Kategori: <strong class="text-slate-800">{{ categories().length }} Items</strong></span>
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
                <td class="py-3.5 px-4 text-right">
                  <button (click)="deleteItem(cat.id)" class="px-2.5 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
                    Hapus
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- CREATE MODAL -->
      @if (showModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 class="text-base font-extrabold text-slate-800">Tambah Master Kategori Aset Baru</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Kode Kategori</label>
                <input [(ngModel)]="newCode" type="text" placeholder="CAT-HVAC" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono font-bold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Kategori</label>
                <input [(ngModel)]="newName" type="text" placeholder="HVAC & System Pendingin" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Masa Manfaat Standar (Tahun)</label>
                <input [(ngModel)]="newLife" type="number" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono">
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button (click)="showModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Batal</button>
              <button (click)="saveItem()" class="px-5 py-2 bg-[#321fdb] text-white font-bold text-xs rounded">Simpan Kategori</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class MasterCategoryListComponent {
  showModal = signal(false);
  toastMsg = signal('');

  newCode = '';
  newName = '';
  newLife = 10;

  categories = signal<CategoryMaster[]>([
    { id: 'cat-1', code: 'CAT-IND-MACH', name: 'Industrial Machinery', useful_life_std_years: 10, description: 'Mesin pabrikasi berat & produksi' },
    { id: 'cat-2', code: 'CAT-FAC-INF', name: 'Facility Infrastructure', useful_life_std_years: 15, description: 'Gedung, Genset, & Utilitas' },
    { id: 'cat-3', code: 'CAT-HVAC', name: 'HVAC & Air Conditioning', useful_life_std_years: 8, description: 'Chiller & Kompresor AC' }
  ]);

  saveItem() {
    if (!this.newCode || !this.newName) return;
    const item: CategoryMaster = {
      id: 'cat-' + Date.now(),
      code: this.newCode,
      name: this.newName,
      useful_life_std_years: this.newLife,
      description: 'Master Kategori Baru'
    };
    this.categories.update(l => [item, ...l]);
    this.toastMsg.set(`✨ Master Kategori ${this.newName} berhasil disimpan!`);
    this.newCode = '';
    this.newName = '';
    this.showModal.set(false);
  }

  deleteItem(id: string) {
    this.categories.update(l => l.filter(c => c.id !== id));
    this.toastMsg.set('🗑️ Master Kategori dihapus!');
  }
}
