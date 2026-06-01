import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree {
    const isAuth = this.authService.isLoggedIn();
    console.log('[AuthGuard] Checking authentication:', isAuth);
    
    if (isAuth) {
      console.log('[AuthGuard] User is authenticated, allowing access');
      return true;
    }
    
    console.log('[AuthGuard] User not authenticated, redirecting to login');
    // Redirect to login page if not authenticated
    return this.router.createUrlTree(['/login']);
  }
}

@Injectable({
  providedIn: 'root'
})
export class GuestGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree {
    const isAuth = this.authService.isLoggedIn();
    console.log('[GuestGuard] Checking authentication:', isAuth);
    
    if (!isAuth) {
      console.log('[GuestGuard] User not authenticated, allowing access to guest pages');
      return true;
    }
    
    console.log('[GuestGuard] User is authenticated, redirecting to dashboard');
    // Redirect to dashboard if already authenticated
    return this.router.createUrlTree(['/dashboard']);
  }
}
