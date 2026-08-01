import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit_of_measure: string;
  unit_cost: number;
  quantity_on_hand: number;
  min_safety_stock: number;
  reorder_point: number;
  location_bin: string;
}

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Spare Parts & Materials Inventory</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-[#f9b115] text-xs font-mono font-bold border border-amber-200">
              SAFETY STOCK ALERTS ACTIVE
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">CoreUI Bright 5.5 — Manajemen Stok Suku Cadang Dalam Rupiah, Lokasi Bin, & Pengeluaran Bahan Perbaikan</p>
        </div>

        <button (click)="showAddModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          Tambah Spare Part SKU Baru
        </button>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="coreui-card p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-indigo-50 text-[#321fdb] font-bold flex items-center justify-center text-xl shrink-0">📦</div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Total Valuation Inventory</div>
            <div class="text-lg font-extrabold text-slate-800 font-mono">Rp {{ getTotalValuation().toLocaleString('id-ID') }}</div>
          </div>
        </div>

        <div class="coreui-card p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-amber-50 text-[#f9b115] font-bold flex items-center justify-center text-xl shrink-0">⚠️</div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Restock Warning (Under Min)</div>
            <div class="text-xl font-extrabold text-[#f9b115] font-mono">{{ getLowStockCount() }} SKU (Critical)</div>
          </div>
        </div>

        <div class="coreui-card p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-emerald-50 text-[#2eb85c] font-bold flex items-center justify-center text-xl shrink-0">✅</div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Parts Issued This Month</div>
            <div class="text-xl font-extrabold text-[#2eb85c] font-mono">142 Items</div>
          </div>
        </div>
      </div>

      <!-- Inventory DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Katalog Suku Cadang & Bahan Maintenance</h3>
          <input [(ngModel)]="searchTerm" placeholder="Cari SKU atau nama part..." class="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#321fdb]">
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">SKU / Kode Part</th>
                <th class="py-3.5 px-4">Nama Suku Cadang</th>
                <th class="py-3.5 px-4">Kategori</th>
                <th class="py-3.5 px-4">Lokasi Bin</th>
                <th class="py-3.5 px-4">Harga Satuan (IDR)</th>
                <th class="py-3.5 px-4">Stok Fisik</th>
                <th class="py-3.5 px-4">Min. Safety</th>
                <th class="py-3.5 px-4">Status Stok</th>
                <th class="py-3.5 px-4 text-right">Aksi Stok</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (item of filteredItems(); track item.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#321fdb]">{{ item.sku }}</td>
                  <td class="py-3.5 px-4 font-bold text-slate-800">{{ item.name }}</td>
                  <td class="py-3.5 px-4 font-medium text-slate-600">{{ item.category }}</td>
                  <td class="py-3.5 px-4 font-mono text-slate-600">{{ item.location_bin }}</td>
                  <td class="py-3.5 px-4 font-mono font-bold text-slate-800">Rp {{ item.unit_cost.toLocaleString('id-ID') }} / {{ item.unit_of_measure }}</td>
                  <td class="py-3.5 px-4 font-mono font-extrabold text-slate-800 text-sm">{{ item.quantity_on_hand }} {{ item.unit_of_measure }}</td>
                  <td class="py-3.5 px-4 font-mono text-slate-500">{{ item.min_safety_stock }} {{ item.unit_of_measure }}</td>
                  <td class="py-3.5 px-4">
                    @if (item.quantity_on_hand <= item.min_safety_stock) {
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-rose-50 text-[#e55353] border border-rose-200 animate-pulse">
                        ⚠️ REORDER NOW
                      </span>
                    } @else {
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-emerald-50 text-[#2eb85c] border border-emerald-200">
                        HEALTHY
                      </span>
                    }
                  </td>
                  <td class="py-3.5 px-4 text-right space-x-1.5">
                    <button (click)="restock(item.id, 5)" class="px-2 py-1 bg-emerald-50 text-[#2eb85c] hover:bg-emerald-100 font-mono font-bold text-[10px] rounded border border-emerald-200">
                      + Restock 5
                    </button>
                    <button (click)="issue(item.id, 1)" [disabled]="item.quantity_on_hand <= 0" class="px-2 py-1 bg-indigo-50 text-[#321fdb] hover:bg-indigo-100 font-mono font-bold text-[10px] rounded border border-indigo-200 disabled:opacity-50">
                      - Issue WO
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- MODAL ADD NEW SKU PART -->
      @if (showAddModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-lg p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 class="text-base font-extrabold text-slate-800">Registrasi Suku Cadang SKU Baru</h3>
            
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Spare Part / Material</label>
                <input [(ngModel)]="newPartName" type="text" placeholder="Contoh: Filter Oli Hydro 500 Bar" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#321fdb]">
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">SKU Code</label>
                  <input [(ngModel)]="newSKU" type="text" placeholder="PRT-FLT-099" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono focus:outline-none focus:border-[#321fdb]">
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori Part</label>
                  <select [(ngModel)]="newCategory" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800">
                    <option value="Electrical & Wiring">Electrical & Wiring</option>
                    <option value="Mechanical & Bearings">Mechanical & Bearings</option>
                    <option value="Hydraulics & Pneumatics">Hydraulics & Pneumatics</option>
                    <option value="Lubricants & Filters">Lubricants & Filters</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Harga Satuan (Rp)</label>
                  <input [(ngModel)]="newUnitCost" type="number" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono">
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Stok Awal</label>
                  <input [(ngModel)]="newQty" type="number" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono">
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Lokasi Bin</label>
                  <input [(ngModel)]="newBin" type="text" placeholder="BIN-D4-01" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono">
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button (click)="showAddModal.set(false)" class="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800">Batal</button>
              <button (click)="submitCreateItem()" class="px-5 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
                Simpan SKU & Sinkron Katalog
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class InventoryListComponent {
  searchTerm = '';
  showAddModal = signal(false);

  newPartName = '';
  newSKU = '';
  newCategory = 'Electrical & Wiring';
  newUnitCost = 150000;
  newQty = 20;
  newBin = 'BIN-A1-01';

  items = signal<InventoryItem[]>([
    {
      id: 'inv-001',
      sku: 'PRT-ELC-001',
      name: 'High-Temp Industrial Relay 24V DC',
      category: 'Electrical & Wiring',
      unit_of_measure: 'PCS',
      unit_cost: 150000,
      quantity_on_hand: 24,
      min_safety_stock: 5,
      reorder_point: 10,
      location_bin: 'BIN-A1-04'
    },
    {
      id: 'inv-002',
      sku: 'PRT-MCH-042',
      name: 'SKF Heavy Duty Ball Bearing 6205-2RS',
      category: 'Mechanical & Bearings',
      unit_of_measure: 'PCS',
      unit_cost: 450000,
      quantity_on_hand: 3,
      min_safety_stock: 8,
      reorder_point: 15,
      location_bin: 'BIN-B2-12'
    },
    {
      id: 'inv-003',
      sku: 'PRT-HYD-009',
      name: 'Hydraulic Pressure Valve 300 Bar',
      category: 'Hydraulics & Pneumatics',
      unit_of_measure: 'PCS',
      unit_cost: 3200000,
      quantity_on_hand: 12,
      min_safety_stock: 4,
      reorder_point: 8,
      location_bin: 'BIN-C3-01'
    },
    {
      id: 'inv-004',
      sku: 'PRT-LUB-015',
      name: 'Shell Tellus S2 MX 46 Hydraulic Oil',
      category: 'Lubricants & Filters',
      unit_of_measure: 'DRUM',
      unit_cost: 4500000,
      quantity_on_hand: 2,
      min_safety_stock: 3,
      reorder_point: 5,
      location_bin: 'OIL-BAY-02'
    }
  ]);

  getTotalValuation(): number {
    return this.items().reduce((acc, i) => acc + (i.unit_cost * i.quantity_on_hand), 0);
  }

  getLowStockCount(): number {
    return this.items().filter(i => i.quantity_on_hand <= i.min_safety_stock).length;
  }

  restock(id: string, amount: number) {
    this.items.update(list => list.map(item => {
      if (item.id === id) {
        return { ...item, quantity_on_hand: item.quantity_on_hand + amount };
      }
      return item;
    }));
  }

  issue(id: string, amount: number) {
    this.items.update(list => list.map(item => {
      if (item.id === id && item.quantity_on_hand >= amount) {
        return { ...item, quantity_on_hand: item.quantity_on_hand - amount };
      }
      return item;
    }));
  }

  submitCreateItem() {
    if (!this.newPartName || !this.newSKU) return;
    const newItem: InventoryItem = {
      id: 'inv-' + Date.now(),
      sku: this.newSKU,
      name: this.newPartName,
      category: this.newCategory,
      unit_of_measure: 'PCS',
      unit_cost: this.newUnitCost,
      quantity_on_hand: this.newQty,
      min_safety_stock: 5,
      reorder_point: 10,
      location_bin: this.newBin || 'BIN-A1-01'
    };
    this.items.update(list => [newItem, ...list]);
    this.showAddModal.set(false);
    this.newPartName = '';
    this.newSKU = '';
  }

  filteredItems() {
    if (!this.searchTerm) return this.items();
    return this.items().filter(i => 
      i.sku.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      i.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
}
