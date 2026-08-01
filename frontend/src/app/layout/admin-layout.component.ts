import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-slate-100 flex text-slate-800 font-sans selection:bg-indigo-600 selection:text-white">
      <!-- COREUI DARK SLATE SIDEBAR -->
      <aside [class.w-64]="!isCollapsed()" [class.w-20]="isCollapsed()" class="bg-[#2a3650] text-slate-300 flex flex-col justify-between transition-all duration-300 relative z-30 shrink-0 shadow-lg">
        <!-- Sidebar Brand Header -->
        <div class="h-16 bg-[#212b3d] px-4 flex items-center justify-between border-b border-slate-700/50">
          <div class="flex items-center gap-3 overflow-hidden">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#321fdb] to-indigo-500 flex items-center justify-center shrink-0 shadow-md">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
            </div>
            @if (!isCollapsed()) {
              <div class="leading-tight">
                <h1 class="text-sm font-extrabold tracking-tight text-white">CORE<span class="text-cyan-400">UI</span> ERP</h1>
                <span class="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Enterprise Maintenance</span>
              </div>
            }
          </div>
        </div>

        <!-- Sidebar Navigation Menu -->
        <div class="flex-1 py-4 space-y-4 overflow-y-auto">
          <!-- Group 1: EXECUTIVE DASHBOARD -->
          <div>
            @if (!isCollapsed()) {
              <div class="px-4 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">NAVIGASI UTAMA</div>
            }
            <nav class="space-y-0.5">
              <a routerLink="/admin/dashboard" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3.5 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent">
                <svg class="w-4 h-4 shrink-0 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                @if (!isCollapsed()) { <span>Dashboard Executive</span> }
              </a>
            </nav>
          </div>

          <!-- Group 2: WORK ORDER MANAGEMENT -->
          <div>
            @if (!isCollapsed()) {
              <div class="px-4 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">WORK ORDERS</div>
            }
            <nav class="space-y-0.5">
              <a routerLink="/admin/work-orders/kanban" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">📋</span>
                @if (!isCollapsed()) { <span>Work Orders Kanban</span> }
              </a>

              <a routerLink="/admin/work-orders/table" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">📊</span>
                @if (!isCollapsed()) { <span>Work Orders Table</span> }
              </a>
            </nav>
          </div>

          <!-- Group 3: ASSET MANAGEMENT -->
          <div>
            @if (!isCollapsed()) {
              <div class="px-4 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">ASSET MANAGEMENT (PSAK 16)</div>
            }
            <nav class="space-y-0.5">
              <a routerLink="/admin/assets/operational" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">📦</span>
                @if (!isCollapsed()) { <span>Operational Assets</span> }
              </a>

              <a routerLink="/admin/assets/pre-asset" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">🚧</span>
                @if (!isCollapsed()) { <span>Pre-Asset (CWIP)</span> }
              </a>
            </nav>
          </div>

          <!-- Group 4: MASTER DATA SYSTEM -->
          <div>
            @if (!isCollapsed()) {
              <div class="px-4 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">MASTER DATA SYSTEM</div>
            }
            <nav class="space-y-0.5">
              <a routerLink="/admin/master/categories" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">🏷️</span>
                @if (!isCollapsed()) { <span>Master Kategori Aset</span> }
              </a>

              <a routerLink="/admin/master/locations" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">📍</span>
                @if (!isCollapsed()) { <span>Master Lokasi & Area</span> }
              </a>

              <a routerLink="/admin/master/cost-centers" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">🏢</span>
                @if (!isCollapsed()) { <span>Master Cost Center</span> }
              </a>

              <a routerLink="/admin/master/vendors" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent pl-5">
                <span class="text-xs">🏬</span>
                @if (!isCollapsed()) { <span>Master Vendor & Brand</span> }
              </a>
            </nav>
          </div>

          <!-- Group 5: INVENTARIS & SDM -->
          <div>
            @if (!isCollapsed()) {
              <div class="px-4 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">INVENTARIS & SDM</div>
            }
            <nav class="space-y-0.5">
              <a routerLink="/admin/inventory" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent">
                <svg class="w-4 h-4 shrink-0 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
                @if (!isCollapsed()) { <span>Spare Parts Inventory</span> }
              </a>

              <a routerLink="/admin/employees" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent">
                <svg class="w-4 h-4 shrink-0 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                @if (!isCollapsed()) { <span>Employee Directory</span> }
              </a>

              <a routerLink="/admin/audit-logs" routerLinkActive="bg-white/10 text-white border-l-4 border-[#321fdb]" class="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all border-l-4 border-transparent">
                <svg class="w-4 h-4 shrink-0 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                @if (!isCollapsed()) { <span>Audit Trail Logs</span> }
              </a>
            </nav>
          </div>
        </div>

        <!-- Sidebar User Profile Footer -->
        <div class="p-3 bg-[#212b3d] border-t border-slate-700/50">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5 overflow-hidden">
              <div class="w-8 h-8 rounded-full bg-[#321fdb] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow">
                {{ authService.currentUser()?.username?.substring(0,2)?.toUpperCase() }}
              </div>
              @if (!isCollapsed()) {
                <div class="leading-tight overflow-hidden">
                  <div class="text-xs font-bold text-white truncate">{{ authService.currentUser()?.username }}</div>
                  <div class="text-[10px] font-mono text-cyan-400 truncate">{{ authService.currentUser()?.role }}</div>
                </div>
              }
            </div>

            <button (click)="logout()" title="Logout" class="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- MAIN CONTENT AREA -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- TOP COREUI BRIGHT NAVBAR HEADER -->
        <header class="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div class="flex items-center gap-4">
            <button (click)="toggleSidebar()" class="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all border border-slate-200">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"></path></svg>
            </button>

            <nav class="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
              <a routerLink="/admin/dashboard" class="hover:text-[#321fdb]">Home</a>
              <span class="text-slate-300">/</span>
              <span class="text-slate-400">Enterprise CMMS Portal</span>
              <span class="text-slate-300">/</span>
              <span class="text-slate-800 font-bold">Sidebar Sub-Menu System</span>
            </nav>
          </div>

          <div class="flex items-center gap-4">
            <div class="hidden lg:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              <span class="text-[11px] text-slate-400 font-medium">Role:</span>
              <span class="text-xs font-mono font-bold text-[#321fdb]">{{ authService.currentUser()?.role }}</span>
            </div>
          </div>
        </header>

        <!-- ROUTER OUTLET BODY CONTENT -->
        <main class="flex-1 p-6 overflow-y-auto">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class AdminLayoutComponent {
  authService = inject(AuthService);
  router = inject(Router);

  isCollapsed = signal(false);

  toggleSidebar() {
    this.isCollapsed.update(v => !v);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
