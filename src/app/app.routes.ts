import { Routes } from '@angular/router';
import { SharedPortfolioViewer } from './components/shared-portfolio-viewer/shared-portfolio-viewer';
import { LoginComponent } from './components/auth/login.component';
import { SignupComponent } from './components/auth/signup.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PortfolioEditor } from './components/portfolio-editor/portfolio-editor';
import { PortfolioPreview } from './components/portfolio-preview/portfolio-preview';
import { SharingHub } from './components/sharing-hub/sharing-hub';
import { ThemeCustomizer } from './components/theme-customizer/theme-customizer';
import { AuthGuard, GuestGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Public routes (guests only)
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [GuestGuard],
    title: 'Login - Portfolio Generator'
  },
  {
    path: 'signup',
    component: SignupComponent,
    canActivate: [GuestGuard],
    title: 'Sign Up - Portfolio Generator'
  },
  
  // Protected routes (authenticated users only)
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    title: 'Dashboard - Portfolio Generator'
  },
  {
    path: 'portfolio-editor',
    component: PortfolioEditor,
    canActivate: [AuthGuard],
    title: 'Portfolio Editor - Portfolio Generator'
  },
  {
    path: 'preview',
    component: PortfolioPreview,
    canActivate: [AuthGuard],
    title: 'Portfolio Preview - Portfolio Generator'
  },
  {
    path: 'sharing',
    component: SharingHub,
    canActivate: [AuthGuard],
    title: 'Share Portfolio - Portfolio Generator'
  },
  {
    path: 'settings',
    component: ThemeCustomizer,
    canActivate: [AuthGuard],
    title: 'Settings - Portfolio Generator'
  },
  
  // Public portfolio viewing
  {
    path: 'share/:id',
    component: SharedPortfolioViewer,
    title: 'Shared Portfolio - Portfolio Generator'
  },
  
  // Default redirects
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
