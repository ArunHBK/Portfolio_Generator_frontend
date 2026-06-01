import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { PortfolioTheme, DEFAULT_THEMES } from '../../models/portfolio.model';

@Component({
  selector: 'app-theme-customizer',
  imports: [CommonModule, FormsModule],
  templateUrl: './theme-customizer.html',
  styleUrl: './theme-customizer.scss'
})
export class ThemeCustomizer implements OnInit {
  currentTheme = signal<PortfolioTheme>(DEFAULT_THEMES[0]);
  defaultThemes = DEFAULT_THEMES;
  customizing = signal(false);

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit() {
    const portfolio = this.portfolioService.portfolio();
    this.currentTheme.set({ ...portfolio.theme });
  }

  selectTheme(theme: PortfolioTheme) {
    this.currentTheme.set({ ...theme });
    this.portfolioService.updateTheme(theme);
    this.customizing.set(false);
  }

  startCustomizing() {
    this.customizing.set(true);
  }

  updateThemeProperty(property: keyof PortfolioTheme, value: string) {
    this.currentTheme.update(theme => ({
      ...theme,
      [property]: value
    }));
  }

  saveCustomTheme() {
    const customTheme = {
      ...this.currentTheme(),
      name: 'Custom Theme'
    };
    this.portfolioService.updateTheme(customTheme);
    this.customizing.set(false);
  }

  cancelCustomizing() {
    // Revert to the saved theme
    const portfolio = this.portfolioService.portfolio();
    this.currentTheme.set({ ...portfolio.theme });
    this.customizing.set(false);
  }

  getThemeStyles(theme: PortfolioTheme) {
    return {
      'background-color': theme.backgroundColor,
      'color': theme.textColor,
      'border': `2px solid ${theme.primaryColor}`,
      'border-radius': '8px',
      'padding': '16px',
      'margin': '8px 0'
    };
  }

  previewTheme(theme: PortfolioTheme) {
    // Apply theme to CSS custom properties for preview
    const root = document.documentElement;
    root.style.setProperty('--preview-primary', theme.primaryColor);
    root.style.setProperty('--preview-secondary', theme.secondaryColor);
    root.style.setProperty('--preview-background', theme.backgroundColor);
    root.style.setProperty('--preview-text', theme.textColor);
  }

  resetPreview() {
    const root = document.documentElement;
    root.style.removeProperty('--preview-primary');
    root.style.removeProperty('--preview-secondary');
    root.style.removeProperty('--preview-background');
    root.style.removeProperty('--preview-text');
  }
}
