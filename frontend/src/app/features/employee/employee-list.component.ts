import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface EmployeeRecord {
  id: string;
  code: string;
  name: string;
  username: string;
  email: string;
  role: string;
  skill: string;
  hourlyRate: number;
  status: string;
  activeWorkOrdersCount: number;
}

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Employee Directory & Skill Matrix</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              6-ROLE RBAC & USER AUTH CONNECTED
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">CoreUI Bright 5.5 — Setiap Karyawan Terhubung ke Akun User (Username/Password Login) & Tarif Rupiah</p>
        </div>

        <button (click)="showRegisterModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
          Registrasi Karyawan Baru
        </button>
      </div>

      <!-- Employee Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        @for (emp of employees(); track emp.id) {
          <div class="coreui-card p-5 space-y-3 relative group hover:border-[#321fdb] transition-all">
            <div class="flex items-start justify-between">
              <div class="w-10 h-10 rounded-full bg-[#321fdb]/10 text-[#321fdb] font-extrabold text-sm flex items-center justify-center border border-[#321fdb]/20">
                {{ emp.name.substring(0, 2).toUpperCase() }}
              </div>
              <button (click)="toggleStatus(emp.id)" [class.bg-emerald-50]="emp.status === 'ACTIVE'" [class.text-[#2eb85c]]="emp.status === 'ACTIVE'" [class.bg-amber-50]="emp.status !== 'ACTIVE'" [class.text-[#f9b115]]="emp.status !== 'ACTIVE'" class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border hover:opacity-80 transition-opacity">
                {{ emp.status }}
              </button>
            </div>

            <div>
              <h4 class="text-sm font-extrabold text-slate-800">{{ emp.name }}</h4>
              <div class="text-xs font-mono text-[#321fdb] font-bold">{{ emp.code }} • User: <span class="underline">{{ emp.username }}</span></div>
              <div class="text-xs text-slate-500 truncate">{{ emp.email }}</div>
            </div>

            <div class="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-500">Role Systems:</span>
                <span class="font-semibold text-slate-800 font-mono">{{ emp.role }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Spesialisasi:</span>
                <span class="font-semibold text-slate-800">{{ emp.skill }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Tarif Labor:</span>
                <span class="font-mono font-bold text-[#2eb85c]">Rp {{ emp.hourlyRate.toLocaleString('id-ID') }}/jam</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Active WO:</span>
                <span class="font-mono font-bold text-[#321fdb]">{{ emp.activeWorkOrdersCount }} Tiket</span>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- MODAL REGISTER EMPLOYEE WITH LINKED USER LOGIN -->
      @if (showRegisterModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-lg p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 class="text-base font-extrabold text-slate-800">Registrasi Karyawan & Akun Login User Baru</h3>
            
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap Karyawan</label>
                <input [(ngModel)]="newName" type="text" placeholder="Contoh: Farhan Syahputra" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#321fdb]">
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Username Login System</label>
                  <input [(ngModel)]="newUsername" type="text" placeholder="farhan.tech" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono focus:outline-none focus:border-[#321fdb]">
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Password Login</label>
                  <input [(ngModel)]="newPassword" type="text" placeholder="password123" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono focus:outline-none focus:border-[#321fdb]">
                </div>
              </div>
              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Role RBAC</label>
                  <select [(ngModel)]="newRole" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800">
                    <option value="TECHNICIAN">TECHNICIAN</option>
                    <option value="MAINTENANCE_MANAGER">MAINTENANCE_MANAGER</option>
                    <option value="ACCOUNTING_MANAGER">ACCOUNTING_MANAGER</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Spesialisasi</label>
                  <input [(ngModel)]="newSkill" type="text" placeholder="HVAC & Boiler" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800">
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Tarif Jam (Rp)</label>
                  <input [(ngModel)]="newHourlyRate" type="number" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 font-mono">
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button (click)="showRegisterModal.set(false)" class="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800">Batal</button>
              <button (click)="submitRegister()" class="px-5 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm">
                Simpan & Generate User Bcrypt Hash
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class EmployeeListComponent {
  showRegisterModal = signal(false);

  newName = '';
  newCode = '';
  newUsername = '';
  newPassword = 'password123';
  newEmail = '';
  newRole = 'TECHNICIAN';
  newSkill = 'Mechanical & Electrical';
  newHourlyRate = 150000;

  employees = signal<EmployeeRecord[]>([
    {
      id: 'emp-001',
      code: 'EMP-001',
      name: 'Super Administrator',
      username: 'admin',
      email: 'admin@enterprise.com',
      role: 'SUPER_ADMIN',
      skill: 'System Administrator',
      hourlyRate: 350000,
      status: 'ACTIVE',
      activeWorkOrdersCount: 0
    },
    {
      id: 'emp-002',
      code: 'EMP-002',
      name: 'Hendra Wijaya',
      username: 'manager.maint',
      email: 'manager.maint@enterprise.com',
      role: 'MAINTENANCE_MANAGER',
      skill: 'Management & Approval',
      hourlyRate: 250000,
      status: 'ACTIVE',
      activeWorkOrdersCount: 12
    },
    {
      id: 'emp-004',
      code: 'EMP-004',
      name: 'Rudi Hermawan',
      username: 'rudi.technician',
      email: 'rudi@enterprise.com',
      role: 'TECHNICIAN',
      skill: 'Electrical & Mechanical',
      hourlyRate: 150000,
      status: 'ACTIVE',
      activeWorkOrdersCount: 3
    },
    {
      id: 'emp-006',
      code: 'EMP-006',
      name: 'Agus Susanto',
      username: 'agus.technician',
      email: 'agus@enterprise.com',
      role: 'TECHNICIAN',
      skill: 'PLC & Automation',
      hourlyRate: 175000,
      status: 'ACTIVE',
      activeWorkOrdersCount: 1
    }
  ]);

  toggleStatus(id: string) {
    this.employees.update(list => list.map(emp => {
      if (emp.id === id) {
        return { ...emp, status: emp.status === 'ACTIVE' ? 'ON_LEAVE' : 'ACTIVE' };
      }
      return emp;
    }));
  }

  submitRegister() {
    if (!this.newName) return;
    const uname = this.newUsername || this.newName.toLowerCase().replace(/\s+/g, '.');
    const code = 'EMP-' + Math.floor(100 + Math.random() * 900);
    const newEmp: EmployeeRecord = {
      id: 'emp-' + Date.now(),
      code: code,
      name: this.newName,
      username: uname,
      email: `${uname}@enterprise.com`,
      role: this.newRole,
      skill: this.newSkill || 'General Maintenance',
      hourlyRate: this.newHourlyRate,
      status: 'ACTIVE',
      activeWorkOrdersCount: 0
    };
    this.employees.update(list => [newEmp, ...list]);
    this.showRegisterModal.set(false);
    this.newName = '';
    this.newUsername = '';
  }
}
