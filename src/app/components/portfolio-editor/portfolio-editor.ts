import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PersonalInfoForm } from '../personal-info-form/personal-info-form';
import { ExperienceForm } from '../experience-form/experience-form';
import { ProjectsForm } from '../projects-form/projects-form';
import { SkillsForm } from '../skills-form/skills-form';
import { EducationForm } from '../education-form/education-form';
import { ThemeCustomizer } from '../theme-customizer/theme-customizer';
import { TemplateSelector } from '../template-selector/template-selector';
import { SharingHub } from '../sharing-hub/sharing-hub';
import { PortfolioService } from '../../services/portfolio.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-portfolio-editor',
  imports: [CommonModule, PersonalInfoForm, ExperienceForm, ProjectsForm, SkillsForm, EducationForm, ThemeCustomizer, TemplateSelector, SharingHub],
  templateUrl: './portfolio-editor.html',
  styleUrl: './portfolio-editor.scss'
})
export class PortfolioEditor implements OnInit {
  activeTab = signal('templates'); // Start with templates tab

  constructor(
    private portfolioService: PortfolioService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load user's portfolio from backend when component initializes
    this.portfolioService.loadPortfolioFromBackend().subscribe({
      next: (response) => {
        console.log('Portfolio loaded in editor');
      },
      error: (error) => {
        console.error('Failed to load portfolio in editor:', error);
        // Fall back to localStorage if backend fails
        this.portfolioService.loadFromLocalStorage();
      }
    });
  }

  setActiveTab(tab: string) {
    this.activeTab.set(tab);
  }

  goToDashboard() {
    // Auto-save before navigating
    this.portfolioService.saveToLocalStorage();
    this.notificationService.success('Saved!', 'Portfolio saved successfully');
    this.router.navigate(['/dashboard']);
  }

  importFromJSON(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const jsonData = e.target?.result as string;
          this.portfolioService.importFromJSON(jsonData);
          alert('Portfolio imported successfully!');
        } catch (error) {
          alert('Error importing portfolio: Invalid file format');
        }
      };
      reader.readAsText(file);
    }
  }

  resetPortfolio() {
    if (confirm('Are you sure you want to reset your portfolio? This action cannot be undone.')) {
      this.portfolioService.resetPortfolio();
    }
  }
}
