import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

export enum AssetLifecycleStage {
  PRE_ASSET = 'PRE_ASSET',           // CWIP / Construction In Progress - NO DEPRECIATION
  OPERATIONAL = 'OPERATIONAL',       // Active Capitalized Asset - Straight Line Depreciation
  UNDER_MAINTENANCE = 'UNDER_MAINTENANCE',
  STANDBY = 'STANDBY',
  DISPOSED = 'DISPOSED'
}

export interface AssetRecord {
  id: string;
  asset_code: string;
  name: string;
  category: string;
  serial_number: string;
  model_number: string;
  manufacturer: string;
  supplier_vendor: string;
  site_location: string;
  building_floor_zone: string;
  cost_center_code: string;
  criticality_rating: 'A_CRITICAL' | 'B_MAJOR' | 'C_MINOR';
  lifecycle_stage: AssetLifecycleStage;
  acquisition_cost: number;
  salvage_value: number;
  useful_life_months: number;
  procurement_po_number: string;
  accumulated_depreciation: number;
  book_value: number;
  monthly_depreciation: number;
}

@Component({
  selector: 'app-asset-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">
              {{ stageFilter() === 'PRE_ASSET' ? 'Pre-Asset (Capital Work In Progress / CWIP)' : 'Operational Asset Register (PSAK 16)' }}
            </h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              SUB-MENU {{ stageFilter() === 'PRE_ASSET' ? 'PRE-ASSET CWIP' : 'OPERATIONAL' }}
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">
            {{ stageFilter() === 'PRE_ASSET' ? 'Daftar aset dalam tahap pengadaan/konstruksi (Rp 0 penyusutan hingga dikapitalisasi)' : 'Daftar aset tetap aktif yang mengalami depresiasi garis lurus bulanan' }}
          </p>
        </div>

        <div class="flex items-center gap-3">
          <button (click)="showCreateAssetModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
            + Registrasi Aset Baru
          </button>
          
          <button (click)="showDisposalModal.set(true)" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm">
            Kalkulator Pelepasan
          </button>
        </div>
      </div>

      <!-- Assets DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
            Tabel Register Aset Tetap
          </h3>
          <span class="text-xs text-slate-500 font-mono">Total Capitalized: <strong class="text-slate-800">Rp {{ getTotalCapitalized().toLocaleString('id-ID') }}</strong></span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Tag & Serial No.</th>
                <th class="py-3.5 px-4">Nama Aset & Kategori</th>
                <th class="py-3.5 px-4">Pabrikan & Vendor</th>
                <th class="py-3.5 px-4">Lokasi & Cost Center</th>
                <th class="py-3.5 px-4">Tahapan Lifecycle</th>
                <th class="py-3.5 px-4">Harga Perolehan</th>
                <th class="py-3.5 px-4">Nilai Buku</th>
                <th class="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (asset of filteredAssets(); track asset.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4">
                    <div class="font-mono font-bold text-[#321fdb]">{{ asset.asset_code }}</div>
                    <div class="text-[10px] font-mono text-slate-400">SN: {{ asset.serial_number }}</div>
                  </td>
                  <td class="py-3.5 px-4 max-w-xs">
                    <div class="font-bold text-slate-800">{{ asset.name }}</div>
                    <div class="text-[10px] font-semibold text-[#321fdb]">{{ asset.category }}</div>
                  </td>
                  <td class="py-3.5 px-4">
                    <div class="font-semibold text-slate-700">{{ asset.manufacturer }}</div>
                    <div class="text-[10px] text-slate-400">{{ asset.supplier_vendor }}</div>
                  </td>
                  <td class="py-3.5 px-4">
                    <div class="font-semibold text-slate-700">{{ asset.site_location }}</div>
                    <div class="text-[10px] font-mono text-[#2eb85c] font-bold">{{ asset.cost_center_code }}</div>
                  </td>
                  <td class="py-3.5 px-4">
                    @if (asset.lifecycle_stage === 'PRE_ASSET') {
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-amber-50 text-amber-600 border border-amber-200">
                        🚧 PRE_ASSET (CWIP)
                      </span>
                    } @else {
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-emerald-50 text-[#2eb85c] border border-emerald-200">
                        ⚡ OPERATIONAL
                      </span>
                    }
                  </td>
                  <td class="py-3.5 px-4 font-mono font-bold text-slate-800">Rp {{ asset.acquisition_cost.toLocaleString('id-ID') }}</td>
                  <td class="py-3.5 px-4 font-mono font-bold text-[#2eb85c]">Rp {{ asset.book_value.toLocaleString('id-ID') }}</td>
                  <td class="py-3.5 px-4 text-right space-x-1.5">
                    @if (asset.lifecycle_stage === 'PRE_ASSET') {
                      <button (click)="capitalizeAsset(asset)" class="px-2 py-1 bg-indigo-50 text-[#321fdb] font-bold text-[10px] rounded border border-indigo-200">
                        Kapitalisasi
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AssetListComponent implements OnInit {
  route = inject(ActivatedRoute);
  showDisposalModal = signal(false);
  showCreateAssetModal = signal(false);

  stageFilter = signal<'ALL' | 'PRE_ASSET' | 'OPERATIONAL'>('OPERATIONAL');

  assets = signal<AssetRecord[]>([
    {
      id: 'ast-499',
      asset_code: 'AST-BOILER-001',
      name: 'High Pressure Steam Boiler Unit 500 HP',
      category: 'Facility Infrastructure',
      serial_number: 'SN-BLR-2026-90',
      model_number: 'MOD-BOILER-500HP',
      manufacturer: 'Kawasaki Heavy Industries',
      supplier_vendor: 'PT Energy Boiler Indonesia',
      site_location: 'Power Plant Cikarang',
      building_floor_zone: 'Power House Zone B',
      cost_center_code: 'CC-UTILITY-002',
      criticality_rating: 'A_CRITICAL',
      lifecycle_stage: AssetLifecycleStage.PRE_ASSET,
      acquisition_cost: 950000000,
      salvage_value: 95000000,
      useful_life_months: 180,
      procurement_po_number: 'PO-2026-0044',
      accumulated_depreciation: 0,
      book_value: 950000000,
      monthly_depreciation: 4750000
    },
    {
      id: 'ast-501',
      asset_code: 'AST-CHILLER-002',
      name: 'Chiller Unit Heavy Duty A-200',
      category: 'Industrial Machinery',
      serial_number: 'SN-CHL-8841',
      model_number: 'MOD-CHL-A200',
      manufacturer: 'Trane Industries',
      supplier_vendor: 'PT Trane Indonesia',
      site_location: 'Pabrik Utama Cikarang',
      building_floor_zone: 'Gedung A Lt 2 Zone 1',
      cost_center_code: 'CC-MAINT-001',
      criticality_rating: 'A_CRITICAL',
      lifecycle_stage: AssetLifecycleStage.OPERATIONAL,
      acquisition_cost: 1200000000,
      salvage_value: 120000000,
      useful_life_months: 120,
      procurement_po_number: 'PO-2024-0112',
      accumulated_depreciation: 270000000,
      book_value: 930000000,
      monthly_depreciation: 9000000
    }
  ]);

  ngOnInit() {
    this.route.data.subscribe(data => {
      if (data['stageFilter']) {
        this.stageFilter.set(data['stageFilter']);
      }
    });
  }

  filteredAssets() {
    const stage = this.stageFilter();
    if (stage === 'ALL') return this.assets();
    return this.assets().filter(a => a.lifecycle_stage === stage);
  }

  getTotalCapitalized(): number {
    return this.assets()
      .filter(a => a.lifecycle_stage === AssetLifecycleStage.OPERATIONAL)
      .reduce((acc, a) => acc + a.acquisition_cost, 0);
  }

  capitalizeAsset(asset: AssetRecord) {
    this.assets.update(list => list.map(a => {
      if (a.id === asset.id) {
        return { ...a, lifecycle_stage: AssetLifecycleStage.OPERATIONAL };
      }
      return a;
    }));
  }
}
