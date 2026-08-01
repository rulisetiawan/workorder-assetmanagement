import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface LocationMaster {
  id: string;
  code: string;
  site_name: string;
  building: string;
  floor_zone: string;
}

@Component({
  selector: 'app-master-location-list',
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
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Master Lokasi & Area Gedung</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              SUB-MENU LOKASI
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Pengelolaan hirarki lokasi fisik site pabrik, gedung, lantai, dan zone perbaikan</p>
        </div>

        <button (click)="showModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
          + Tambah Lokasi Baru
        </button>
      </div>

      <!-- Locations DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Lokasi & Area Gedung</h3>
          <span class="text-xs font-mono text-slate-500">Total Lokasi: <strong class="text-slate-800">{{ locations().length }} Items</strong></span>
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
                <td class="py-3.5 px-4 text-right">
                  <button (click)="deleteItem(loc.id)" class="px-2.5 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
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
            <h3 class="text-base font-extrabold text-slate-800">Tambah Master Lokasi Baru</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Kode Lokasi</label>
                <input [(ngModel)]="newCode" type="text" placeholder="LOC-CKR-FL2" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono font-bold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Site / Pabrik</label>
                <input [(ngModel)]="newSite" type="text" placeholder="Pabrik Utama Cikarang" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Gedung / Building</label>
                <input [(ngModel)]="newBuilding" type="text" placeholder="Gedung B" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Lantai & Zone</label>
                <input [(ngModel)]="newZone" type="text" placeholder="Lantai 2 Zone Chiller" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button (click)="showModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Batal</button>
              <button (click)="saveItem()" class="px-5 py-2 bg-[#321fdb] text-white font-bold text-xs rounded">Simpan Lokasi</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class MasterLocationListComponent {
  showModal = signal(false);
  toastMsg = signal('');

  newCode = '';
  newSite = '';
  newBuilding = '';
  newZone = '';

  locations = signal<LocationMaster[]>([
    { id: 'loc-1', code: 'LOC-CKR-FL1', site_name: 'Pabrik Utama Cikarang', building: 'Gedung A', floor_zone: 'Lantai 1 Zone Produksi' },
    { id: 'loc-2', code: 'LOC-PWR-HOUSE', site_name: 'Power Plant Cikarang', building: 'Power House', floor_zone: 'Zone B Genset' }
  ]);

  saveItem() {
    if (!this.newCode || !this.newSite) return;
    const item: LocationMaster = {
      id: 'loc-' + Date.now(),
      code: this.newCode,
      site_name: this.newSite,
      building: this.newBuilding || 'Gedung Utama',
      floor_zone: this.newZone || 'Lantai 1'
    };
    this.locations.update(l => [item, ...l]);
    this.toastMsg.set(`✨ Master Lokasi ${this.newSite} berhasil disimpan!`);
    this.newCode = '';
    this.newSite = '';
    this.showModal.set(false);
  }

  deleteItem(id: string) {
    this.locations.update(l => l.filter(loc => loc.id !== id));
    this.toastMsg.set('🗑️ Master Lokasi dihapus!');
  }
}
