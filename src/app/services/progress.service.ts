import { Injectable, computed, signal } from '@angular/core';
import { Portfolio } from '../models/portfolio.model';

export interface ProgressSection {
  name: string;
  weight: number;
  completed: boolean;
  completionPercentage: number;
  requiredFields: string[];
  optionalFields: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private portfolio = signal<Portfolio | null>(null);

  setPortfolio(portfolio: Portfolio) {
    this.portfolio.set(portfolio);
  }

  get overallProgress() {
    return computed(() => {
      const portfolio = this.portfolio();
      if (!portfolio) return 0;

      const sections = this.getSections(portfolio);
      const totalWeight = sections.reduce((sum, section) => sum + section.weight, 0);
      const completedWeight = sections.reduce((sum, section) => 
        sum + (section.completionPercentage / 100) * section.weight, 0
      );

      return Math.round((completedWeight / totalWeight) * 100);
    });
  }

  get sectionsProgress() {
    return computed(() => {
      const portfolio = this.portfolio();
      if (!portfolio) return [];
      return this.getSections(portfolio);
    });
  }

  get nextSteps() {
    return computed(() => {
      const portfolio = this.portfolio();
      if (!portfolio) return [];

      const sections = this.getSections(portfolio);
      const incompleteSteps: string[] = [];

      sections.forEach(section => {
        if (section.completionPercentage < 100) {
          section.requiredFields.forEach(field => {
            incompleteSteps.push(`Complete ${field} in ${section.name}`);
          });
        }
      });

      return incompleteSteps.slice(0, 3); // Return top 3 next steps
    });
  }

  private getSections(portfolio: Portfolio): ProgressSection[] {
    return [
      {
        name: 'Personal Information',
        weight: 25,
        completed: this.isPersonalInfoComplete(portfolio.personalInfo),
        completionPercentage: this.calculatePersonalInfoProgress(portfolio.personalInfo),
        requiredFields: ['name', 'title', 'email', 'summary'],
        optionalFields: ['phone', 'location', 'linkedin', 'github', 'website']
      },
      {
        name: 'Work Experience',
        weight: 30,
        completed: portfolio.experiences.length > 0,
        completionPercentage: this.calculateExperienceProgress(portfolio.experiences),
        requiredFields: ['at least one work experience'],
        optionalFields: ['achievements', 'technologies']
      },
      {
        name: 'Projects',
        weight: 25,
        completed: portfolio.projects.length > 0,
        completionPercentage: this.calculateProjectsProgress(portfolio.projects),
        requiredFields: ['at least one project'],
        optionalFields: ['live URL', 'GitHub URL', 'project image']
      },
      {
        name: 'Skills',
        weight: 15,
        completed: portfolio.skills.length >= 3,
        completionPercentage: this.calculateSkillsProgress(portfolio.skills),
        requiredFields: ['at least 3 skills'],
        optionalFields: ['skill proficiency levels']
      },
      {
        name: 'Education',
        weight: 5,
        completed: portfolio.education.length > 0,
        completionPercentage: this.calculateEducationProgress(portfolio.education),
        requiredFields: [],
        optionalFields: ['education history']
      }
    ];
  }

  private isPersonalInfoComplete(personalInfo: any): boolean {
    return !!(personalInfo.name && personalInfo.title && personalInfo.email && personalInfo.summary);
  }

  private calculatePersonalInfoProgress(personalInfo: any): number {
    const requiredFields = ['name', 'title', 'email', 'summary'];
    const optionalFields = ['phone', 'location', 'linkedin', 'github', 'website'];
    
    const requiredComplete = requiredFields.filter(field => personalInfo[field]?.trim()).length;
    const optionalComplete = optionalFields.filter(field => personalInfo[field]?.trim()).length;
    
    const requiredWeight = 80; // 80% for required fields
    const optionalWeight = 20; // 20% for optional fields
    
    const requiredScore = (requiredComplete / requiredFields.length) * requiredWeight;
    const optionalScore = (optionalComplete / optionalFields.length) * optionalWeight;
    
    return Math.round(requiredScore + optionalScore);
  }

  private calculateExperienceProgress(experiences: any[]): number {
    if (experiences.length === 0) return 0;
    if (experiences.length >= 2) return 100;
    
    // Calculate based on completeness of the existing experience
    const experience = experiences[0];
    const requiredFields = ['company', 'position', 'startDate', 'description'];
    const completedFields = requiredFields.filter(field => experience[field]?.toString().trim()).length;
    
    return Math.round((completedFields / requiredFields.length) * 75); // Max 75% for one experience
  }

  private calculateProjectsProgress(projects: any[]): number {
    if (projects.length === 0) return 0;
    if (projects.length >= 3) return 100;
    
    let totalScore = 0;
    projects.forEach(project => {
      const requiredFields = ['name', 'description', 'technologies'];
      const completedFields = requiredFields.filter(field => {
        if (field === 'technologies') return project[field]?.length > 0;
        return project[field]?.trim();
      }).length;
      
      totalScore += (completedFields / requiredFields.length) * (100 / 3); // Each project worth 33.33%
    });
    
    return Math.round(totalScore);
  }

  private calculateSkillsProgress(skills: any[]): number {
    if (skills.length === 0) return 0;
    if (skills.length >= 5) return 100;
    
    return Math.round((skills.length / 5) * 100);
  }

  private calculateEducationProgress(education: any[]): number {
    return education.length > 0 ? 100 : 0;
  }

  getProgressColor(percentage: number): string {
    if (percentage >= 80) return '#10b981'; // Green
    if (percentage >= 60) return '#f59e0b'; // Yellow
    if (percentage >= 40) return '#f97316'; // Orange
    return '#ef4444'; // Red
  }

  getProgressMessage(percentage: number): string {
    if (percentage >= 90) return 'Excellent! Your portfolio is almost complete.';
    if (percentage >= 70) return 'Great progress! Just a few more details needed.';
    if (percentage >= 50) return 'You\'re halfway there! Keep adding content.';
    if (percentage >= 25) return 'Good start! Continue building your portfolio.';
    return 'Let\'s get started on your portfolio!';
  }
}
