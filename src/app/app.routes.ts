import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login-component/login-component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register-component/register-component').then((m) => m.RegisterComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/escrow/escrow-list/escrow-list').then((m) => m.EscrowList),
  },
  {
    path: 'escrows/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/escrow/escrow-create/escrow-create').then((m) => m.EscrowCreate),
  },
  {
    path: 'escrows/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/escrow/escrow-detail/escrow-detail').then((m) => m.EscrowDetail),
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];