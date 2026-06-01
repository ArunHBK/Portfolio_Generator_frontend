import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-portfolio-preview',
  imports: [CommonModule],
  templateUrl: './portfolio-preview.html',
  styleUrl: './portfolio-preview.scss'
})
export class PortfolioPreview {
  portfolio;
  currentExperiences;
  pastExperiences;
  featuredProjects;
  otherProjects;

  constructor(
    private portfolioService: PortfolioService
  ) {
    this.portfolio = this.portfolioService.portfolio;

    // Computed values for better template performance
    this.currentExperiences = computed(() =>
      this.portfolio().experiences.filter(exp => exp.current)
    );

    this.pastExperiences = computed(() =>
      this.portfolio().experiences.filter(exp => !exp.current)
    );

    this.featuredProjects = computed(() =>
      this.portfolio().projects.filter(proj => proj.featured)
    );

    this.otherProjects = computed(() =>
      this.portfolio().projects.filter(proj => !proj.featured)
    );
  }
}

