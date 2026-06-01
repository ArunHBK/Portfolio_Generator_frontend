import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  currentUser = signal<User | null>(null);

  constructor(
    private authService: AuthService,
    private portfolioService: PortfolioService
  ) {}

  ngOnInit(): void {
    this.currentUser.set(this.authService.currentUser());
    
    // Subscribe to user changes
    this.authService.user$.subscribe(user => {
      this.currentUser.set(user);
    });

    // Load user's portfolio from backend
    if (this.authService.isLoggedIn()) {
      this.portfolioService.loadPortfolioFromBackend().subscribe({
        next: (response) => {
          console.log('Portfolio loaded successfully');
        },
        error: (error) => {
          console.error('Failed to load portfolio:', error);
        }
      });
    }
  }

  logout(): void {
    this.authService.logout();
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString();
  }
}
