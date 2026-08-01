import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface CostCenterMaster {
  id: string;
  code: string;
  department_name: string;
  budget_idr: number;
  manager_name: string;
}

@Component({
  selector: 'app-master-cost-center-list',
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
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Master Cost Center / Pusat Biaya</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              SUB-MENU COST CENTER
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Pengelolaan alokasi anggaran pemeliharaan per departemen / divisi perusahaan</p>
        </div>

        <button (click)="showModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
          + Tambah Cost Center Baru
        </button>
      </div>

      <!-- Cost Centers DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tabel Master Cost Center</h3>
          <span class="text-xs font-mono text-slate-500">Total Cost Centers: <strong class="text-slate-800">{{ costCenters().length }} Items</strong></span>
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
                <td class="py-3.5 px-4 font-semibold text-slate-700">{{ cc.manager_name }}</td>
                <td class="py-3.5 px-4 text-right">
                  <button (click)="deleteItem(cc.id)" class="px-2.5 py-1 bg-rose-50 text-[#e55353] hover:bg-rose-100 font-bold text-[10px] rounded border border-rose-200">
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
            <h3 class="text-base font-extrabold text-slate-800">Tambah Master Cost Center Baru</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Kode Cost Center</label>
                <input [(ngModel)]="newCode" type="text" placeholder="CC-QA-005" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono font-bold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Departemen</label>
                <input [(ngModel)]="newDept" type="text" placeholder="Departemen QA & Calibration" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Anggaran YTD (Rp)</label>
                <input [(ngModel)]="newBudget" type="number" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Manajer</label>
                <input [(ngModel)]="newManager" type="text" placeholder="Farhan Syahputra" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-semibold">
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button (click)="showModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Batal</button>
              <button (click)="saveItem()" class="px-5 py-2 bg-[#321fdb] text-white font-bold text-xs rounded">Simpan Cost Center</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class MasterCostCenterListComponent {
  showModal = signal(false);
  toastMsg = signal('');

  newCode = '';
  newDept = '';
  newBudget = 500000000;
  newManager = '';

  costCenters = signal<CostCenterMaster[]>([
    { id: 'cc-1', code: 'CC-MAINT-001', department_name: 'Departemen Pemeliharaan & Teknik', budget_idr: 450000000, manager_name: 'Hendra Wijaya' },
    { id: 'cc-2', code: 'CC-PROD-003', department_name: 'Lini Produksi Utama 3', budget_idr: 1200000000, manager_name: 'Siti Aminah' }
  ]);

  saveItem() {
    if (!this.newCode || !this.newDept) return;
    const item: CostCenterMaster = {
      id: 'cc-' + Date.now(),
      code: this.newCode,
      department_name: this.newDept,
      budget_idr: this.newBudget,
      manager_name: this.newManager || 'Hendra Wijaya'
    };
    this.costCenters.update(l => [item, ...l]);
    this.toastMsg.set(`✨ Master Cost Center ${this.newDept} berhasil disimpan!`);
    this.newCode = '';
    this.newDept = '';
    this.showModal.set(false);
  }

  deleteItem(id: string) {
    this.costCenters.update(l => l.filter(c => c.id !== id));
    this.toastMsg.set('🗑️ Master Cost Center dihapus!');
  }
}
