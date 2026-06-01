import { Component, signal, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { PortfolioEditor } from './components/portfolio-editor/portfolio-editor';
import { PortfolioPreview } from './components/portfolio-preview/portfolio-preview';
import { NotificationToastComponent } from './components/notification-toast/notification-toast';
import { PortfolioService } from './services/portfolio.service';
import { AppStateService } from './services/app-state.service';
import { NotificationService } from './services/notification.service';
import { AuthService } from './services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [PortfolioEditor, PortfolioPreview, NotificationToastComponent, CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('Portfolio Generator');
  private currentSection = signal('templates');
  private isDarkMode = signal(false);

  constructor(
    private portfolioService: PortfolioService,
    private appStateService: AppStateService,
    private notificationService: NotificationService,
    private authService: AuthService,
    private router: Router
  ) {}

  get showPreview() {
    return this.appStateService.showPreview;
  }

  isOnShareRoute(): boolean {
    return this.router.url.startsWith('/share/');
  }

  showPortfolioEditor(): boolean {
    // Show portfolio editor only on the main portfolio-editor route and when authenticated
    return this.router.url === '/portfolio-editor' && this.authService.isLoggedIn();
  }

  ngOnInit() {
    // Load portfolio from backend if user is authenticated, otherwise from localStorage
    if (this.authService.isLoggedIn()) {
      this.portfolioService.loadPortfolioFromBackend().subscribe({
        error: (error) => {
          console.error('Failed to load portfolio from backend, falling back to localStorage:', error);
          this.portfolioService.loadFromLocalStorage();
        }
      });
    } else {
      this.portfolioService.loadFromLocalStorage();
    }
  }

  toggleView() {
    this.appStateService.toggleView();
  }

  getCurrentSectionName(): string {
    const sectionNames: Record<string, string> = {
      templates: 'Templates',
      personal: 'Personal Info',
      experience: 'Experience',
      projects: 'Projects',
      skills: 'Skills',
      education: 'Education',
      theme: 'Theme',
      share: 'Share & Export'
    };
    return sectionNames[this.currentSection()] || 'Portfolio Editor';
  }

  getCompletionPercentage(): number {
    const portfolio = this.portfolioService.portfolio();
    let completedSections = 0;
    const totalSections = 5; // personal, experience, projects, skills, education

    // Check personal info
    if (portfolio.personalInfo.name && portfolio.personalInfo.email && portfolio.personalInfo.summary) {
      completedSections++;
    }

    // Check experience
    if (portfolio.experiences.length > 0) {
      completedSections++;
    }

    // Check projects
    if (portfolio.projects.length > 0) {
      completedSections++;
    }

    // Check skills
    if (portfolio.skills.length > 0) {
      completedSections++;
    }

    // Check education
    if (portfolio.education.length > 0) {
      completedSections++;
    }

    return Math.round((completedSections / totalSections) * 100);
  }

  quickSave(): void {
    this.portfolioService.saveToLocalStorage();
    this.notificationService.success('Saved!', 'Portfolio auto-saved successfully');
  }

  toggleDarkMode(): void {
    this.isDarkMode.update(current => !current);
    document.body.classList.toggle('dark-mode', this.isDarkMode());
    this.notificationService.info('Theme Changed', `Switched to ${this.isDarkMode() ? 'dark' : 'light'} mode`);
  }

  showHelp(): void {
    this.notificationService.info('Help', 'Portfolio Generator Help: Fill out each section to create your professional portfolio. Use the Share & Export tab when you\'re ready to share your work!');
  }
}
