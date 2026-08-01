import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { WorkOrderListComponent } from './features/workorder/workorder-list.component';
import { AssetListComponent } from './features/asset/asset-list.component';
import { InventoryListComponent } from './features/inventory/inventory-list.component';
import { EmployeeListComponent } from './features/employee/employee-list.component';
import { AuditLogListComponent } from './features/audit/audit-log-list.component';
import { MasterCategoryListComponent } from './features/master/master-category-list.component';
import { MasterLocationListComponent } from './features/master/master-location-list.component';
import { MasterCostCenterListComponent } from './features/master/master-cost-center-list.component';
import { MasterVendorListComponent } from './features/master/master-vendor-list.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'admin/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      
      // Work Order Sub-Menus
      { path: 'work-orders', redirectTo: 'work-orders/kanban', pathMatch: 'full' },
      { path: 'work-orders/kanban', component: WorkOrderListComponent, data: { viewMode: 'kanban' } },
      { path: 'work-orders/table', component: WorkOrderListComponent, data: { viewMode: 'table' } },
      
      // Fixed Asset Sub-Menus
      { path: 'assets', redirectTo: 'assets/operational', pathMatch: 'full' },
      { path: 'assets/operational', component: AssetListComponent, data: { stageFilter: 'OPERATIONAL' } },
      { path: 'assets/pre-asset', component: AssetListComponent, data: { stageFilter: 'PRE_ASSET' } },
      
      // Master Data Sub-Menus
      {
        path: 'master',
        children: [
          { path: '', redirectTo: 'categories', pathMatch: 'full' },
          { path: 'categories', component: MasterCategoryListComponent },
          { path: 'locations', component: MasterLocationListComponent },
          { path: 'cost-centers', component: MasterCostCenterListComponent },
          { path: 'vendors', component: MasterVendorListComponent }
        ]
      },
      
      { path: 'inventory', component: InventoryListComponent },
      { path: 'employees', component: EmployeeListComponent },
      { path: 'locations', component: MasterLocationListComponent },
      { path: 'audit-logs', component: AuditLogListComponent }
    ]
  },
  { path: '**', redirectTo: 'admin/dashboard' }
];
