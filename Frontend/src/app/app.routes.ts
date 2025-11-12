// src/app/app.routes.ts

import { Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { LoginComponent } from './login-page/login-page';
import { DashboardComponent } from './dashboard/dashboard';
import { VendorProfileComponent } from './user-profile/user-profile';
import { FinanceSheetComponent } from './finance-sheet/finance-sheet';
import { DASHBOARD_ROUTES } from './dashboard/dashboard.routes';
import { FINANCE_SHEET_ROUTES } from './finance-sheet/finance-sheet.routes';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard],
    children: DASHBOARD_ROUTES
  },
  {
    path: 'finance-sheet',
    component: FinanceSheetComponent,
    canActivate: [AuthGuard],
    children: FINANCE_SHEET_ROUTES      
  },
  { 
    path: 'user-profile', 
    component: VendorProfileComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/login' }
];
