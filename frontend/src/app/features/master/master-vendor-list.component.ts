import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
  selector: 'app-master-vendor-list',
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
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Master Vendor & Pabrikan Brand</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              SUB-MENU VENDOR
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Pengelolaan direktori mitra vendor supplier spare part dan pabrikan brand mesin</p>
        </div>

        <button (click)="showModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
          + Tambah Vendor / Brand Baru
        </button>
      </div>

      <!-- Vendors DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Vendor & Pabrikan</h3>
          <span class="text-xs font-mono text-slate-500">Total Vendors: <strong class="text-slate-800">{{ vendors().length }} Items</strong></span>
        </div>
        <table class="w-full text-left text-xs text-slate-700">
          <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
            <tr>
              <th class="py-3.5 px-4">Kode Vendor</th>
              <th class="py-3.5 px-4">Nama Perusahaan / Brand</th>
              <th class="py-3.5 px-4">Tipe Mitra</th>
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
                <td class="py-3.5 px-4 text-right">
                  <button (click)="deleteItem(v.id)" class="px-2.5 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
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
            <h3 class="text-base font-extrabold text-slate-800">Tambah Master Vendor Baru</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Kode Vendor</label>
                <input [(ngModel)]="newCode" type="text" placeholder="VND-MITSUBISHI" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono font-bold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Perusahaan / Brand</label>
                <input [(ngModel)]="newName" type="text" placeholder="PT Mitsubishi Electric Indonesia" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Tipe Mitra</label>
                <select [(ngModel)]="newType" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
                  <option value="PABRIKAN">PABRIKAN</option>
                  <option value="SUPPLIER">SUPPLIER</option>
                  <option value="KONTRAKTOR">KONTRAKTOR</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Contact Person & Telepon</label>
                <input [(ngModel)]="newCP" type="text" placeholder="Budi Kurnia (021-554499)" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button (click)="showModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Batal</button>
              <button (click)="saveItem()" class="px-5 py-2 bg-[#321fdb] text-white font-bold text-xs rounded">Simpan Vendor</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class MasterVendorListComponent {
  showModal = signal(false);
  toastMsg = signal('');

  newCode = '';
  newName = '';
  newType: 'PABRIKAN' | 'SUPPLIER' | 'KONTRAKTOR' = 'PABRIKAN';
  newCP = '';

  vendors = signal<VendorMaster[]>([
    { id: 'v-1', code: 'VND-TRANE-01', company_name: 'PT Trane Indonesia', vendor_type: 'PABRIKAN', contact_person: 'Budi Kurnia', phone: '021-554499', email: 'sales@trane.co.id' },
    { id: 'v-2', code: 'VND-HAAS-02', company_name: 'PT Haas Machine Tools', vendor_type: 'SUPPLIER', contact_person: 'Agus Setiawan', phone: '021-889900', email: 'info@haas.co.id' }
  ]);

  saveItem() {
    if (!this.newCode || !this.newName) return;
    const item: VendorMaster = {
      id: 'v-' + Date.now(),
      code: this.newCode,
      company_name: this.newName,
      vendor_type: this.newType,
      contact_person: this.newCP || 'Budi Kurnia',
      phone: '021-554499',
      email: 'info@enterprise.com'
    };
    this.vendors.update(l => [item, ...l]);
    this.toastMsg.set(`✨ Master Vendor ${this.newName} berhasil disimpan!`);
    this.newCode = '';
    this.newName = '';
    this.showModal.set(false);
  }

  deleteItem(id: string) {
    this.vendors.update(l => l.filter(v => v.id !== id));
    this.toastMsg.set('🗑️ Master Vendor dihapus!');
  }
}
