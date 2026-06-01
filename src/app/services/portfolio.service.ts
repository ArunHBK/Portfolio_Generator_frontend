import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Portfolio, PersonalInfo, Experience, Education, Project, Skill, DEFAULT_THEMES } from '../models/portfolio.model';
import { NotificationService } from './notification.service';
import { AuthService } from './auth.service';
import { ValidationService } from './validation.service';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {
  private readonly API_URL = 'http://localhost:5000/api/portfolio';
  private portfolioSignal = signal<Portfolio>(this.createEmptyPortfolio());
  private autoSaveTimer: any = null;

  constructor(
    private notificationService: NotificationService,
    private http: HttpClient,
    private authService: AuthService,
    private validationService: ValidationService
  ) {}

  get portfolio() {
    return this.portfolioSignal.asReadonly();
  }

  // Load portfolio from backend
  loadPortfolioFromBackend(): Observable<any> {
    if (!this.authService.isLoggedIn()) {
      return throwError(() => new Error('User not authenticated'));
    }

    return this.http.get<any>(`${this.API_URL}`, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      tap(response => {
        if (response.success && response.data?.portfolio) {
          // Transform backend format to frontend format
          const frontendPortfolio = this.transformFromBackendFormat(response.data.portfolio);
          this.portfolioSignal.set(frontendPortfolio);
        }
      }),
      catchError(error => {
        console.error('Error loading portfolio:', error);
        this.notificationService.error('Error', 'Failed to load portfolio from server');
        return throwError(() => error);
      })
    );
  }

  // Save portfolio to backend
  savePortfolioToBackend(): Observable<any> {
    if (!this.authService.isLoggedIn()) {
      return throwError(() => new Error('User not authenticated'));
    }

    const portfolioData = this.portfolioSignal();
    
    // Validate portfolio data before saving
    const validationResult = this.validationService.validatePortfolio(portfolioData);
    if (!validationResult.isValid) {
      const errorMessages = validationResult.errors.map(error => `${error.field}: ${error.message}`).join(', ');
      console.warn('Portfolio validation failed:', validationResult.errors);
      console.warn('Current portfolio data:', portfolioData);
      
      // Only show errors for critical fields (name, email)
      const criticalErrors = validationResult.errors.filter(error => 
        error.field.includes('personalInfo.name') || 
        error.field.includes('personalInfo.email')
      );
      
      if (criticalErrors.length > 0) {
        const errorDetails = criticalErrors.map(error => error.message).join('; ');
        this.notificationService.error('Critical Validation Error', `Please fix: ${errorDetails}`);
        
        // Don't save if critical errors exist
        return throwError(() => new Error('Critical validation errors'));
      } else {
        // Just log non-critical errors, don't show to user during auto-save
        console.warn('Non-critical validation errors (saving anyway):', validationResult.errors);
      }
    }

    // Transform frontend format to backend format (with validation and defaults)
    const backendData = this.transformToBackendFormat(portfolioData);
    
    console.log('Saving portfolio to backend:', backendData);
    
    return this.http.put<any>(`${this.API_URL}`, backendData, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          this.notificationService.success('Saved!', 'Portfolio saved successfully');
        }
      }),
      catchError(error => {
        console.error('Error saving portfolio:', error);
        console.error('Portfolio data that failed to save:', backendData);
        
        // Provide more specific error messages
        let errorMessage = 'Failed to save portfolio to server';
        if (error.status === 400) {
          errorMessage = 'Invalid portfolio data format';
        } else if (error.status === 401) {
          errorMessage = 'Authentication failed. Please log in again.';
        } else if (error.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        
        this.notificationService.error('Error', errorMessage);
        return throwError(() => error);
      })
    );
  }

  // Transform frontend portfolio format to backend format
  private transformToBackendFormat(portfolio: Portfolio): any {
    // Validate and ensure all required fields are present
    const validatedData = this.validatePortfolioData(portfolio);
    
    return {
      personalInfo: validatedData.personalInfo,
      experience: validatedData.experiences || [], // Frontend uses 'experiences', backend expects 'experience'
      education: validatedData.education || [],
      skills: validatedData.skills || [],
      projects: validatedData.projects || [],
      template: {
        name: portfolio.theme?.name || 'modern',
        theme: portfolio.theme?.primaryColor || 'blue',
        layout: 'single-page'
      }
    };
  }

  // Validate portfolio data and ensure all required fields are present
  private validatePortfolioData(portfolio: Portfolio): Portfolio {
    const validatedPortfolio = { ...portfolio };

    // Validate personal info (all required fields)
    validatedPortfolio.personalInfo = {
      name: portfolio.personalInfo.name?.trim() || 'Your Name',
      title: portfolio.personalInfo.title?.trim() || 'Professional Title',
      email: portfolio.personalInfo.email?.trim() || '',
      phone: portfolio.personalInfo.phone?.trim() || '',
      location: portfolio.personalInfo.location?.trim() || '',
      summary: portfolio.personalInfo.summary?.trim() || 'Professional summary to be updated',
      linkedin: portfolio.personalInfo.linkedin?.trim() || '',
      github: portfolio.personalInfo.github?.trim() || '',
      website: portfolio.personalInfo.website?.trim() || '',
      socialLinks: portfolio.personalInfo.socialLinks || {}
    };

    // Validate experiences - ensure required fields
    validatedPortfolio.experiences = (portfolio.experiences || []).map(exp => ({
      ...exp,
      company: exp.company?.trim() || 'Company Name',
      position: exp.position?.trim() || 'Position Title',
      startDate: exp.startDate || new Date().toISOString().split('T')[0],
      description: exp.description?.trim() || '',
      achievements: exp.achievements || [],
      technologies: exp.technologies || [],
      current: exp.current || false
    }));

    // Validate education - ensure required fields
    validatedPortfolio.education = (portfolio.education || []).map(edu => ({
      ...edu,
      institution: edu.institution?.trim() || 'Institution Name',
      degree: edu.degree?.trim() || 'Degree',
      field: edu.field?.trim() || '',
      startDate: edu.startDate || new Date().toISOString().split('T')[0],
      gpa: edu.gpa?.trim() || '',
      honors: edu.honors || []
    }));

    // Validate skills - ensure required fields
    validatedPortfolio.skills = (portfolio.skills || []).map(skill => ({
      ...skill,
      name: skill.name?.trim() || 'Skill Name',
      level: this.validateSkillLevel(skill.level),
      category: skill.category || 'Technical'
    }));

    // Validate projects - ensure required fields
    validatedPortfolio.projects = (portfolio.projects || []).map(project => ({
      ...project,
      name: project.name?.trim() || 'Project Name',
      description: project.description?.trim() || 'Project description',
      technologies: project.technologies || [],
      liveUrl: project.liveUrl?.trim() || '',
      githubUrl: project.githubUrl?.trim() || '',
      imageUrl: project.imageUrl?.trim() || '',
      featured: project.featured || false
    }));

    return validatedPortfolio;
  }

  // Validate skill level value
  private validateSkillLevel(level: any): number {
    // If it's already a valid number between 1-5, return it
    if (typeof level === 'number' && level >= 1 && level <= 5) {
      return level;
    }
    
    // If it's a string number, parse it
    if (typeof level === 'string') {
      const numLevel = parseInt(level);
      if (!isNaN(numLevel) && numLevel >= 1 && numLevel <= 5) {
        return numLevel;
      }
      
      // Convert enum strings to numbers
      switch (level) {
        case 'Beginner': return 1;
        case 'Intermediate': return 3;
        case 'Advanced': return 4;
        case 'Expert': return 5;
        default: return 3; // Default to Intermediate
      }
    }
    
    // Default fallback
    return 3;
  }

  // Transform backend portfolio format to frontend format
  private transformFromBackendFormat(backendData: any): Portfolio {
    return {
      personalInfo: backendData.personalInfo || this.createEmptyPortfolio().personalInfo,
      experiences: backendData.experience || [], // Backend uses 'experience', frontend expects 'experiences'
      education: backendData.education || [],
      skills: backendData.skills || [],
      projects: backendData.projects || [],
      theme: backendData.template ? {
        name: backendData.template.name || 'Modern',
        primaryColor: backendData.template.theme || '#3b82f6',
        secondaryColor: '#1e40af',
        backgroundColor: '#ffffff',
        textColor: '#1f2937',
        fontFamily: 'Inter, sans-serif'
      } : this.createEmptyPortfolio().theme
    };
  }

  updatePersonalInfo(personalInfo: PersonalInfo) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      personalInfo
    }));
    this.scheduleAutoSaveToBackend();
  }

  addExperience(experience: Experience) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      experiences: [...portfolio.experiences, experience]
    }));
    this.autoSave();
  }

  updateExperience(updatedExperience: Experience) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      experiences: portfolio.experiences.map(exp => 
        exp.id === updatedExperience.id ? updatedExperience : exp
      )
    }));
    this.autoSave();
  }

  deleteExperience(id: string) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      experiences: portfolio.experiences.filter(exp => exp.id !== id)
    }));
    this.autoSave();
  }

  addEducation(education: Education) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      education: [...portfolio.education, education]
    }));
    this.autoSave();
  }

  updateEducation(updatedEducation: Education) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      education: portfolio.education.map(edu => 
        edu.id === updatedEducation.id ? updatedEducation : edu
      )
    }));
    this.autoSave();
  }

  deleteEducation(id: string) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      education: portfolio.education.filter(edu => edu.id !== id)
    }));
    this.autoSave();
  }

  addProject(project: Project) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      projects: [...portfolio.projects, project]
    }));
    this.autoSave();
  }

  updateProject(updatedProject: Project) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      projects: portfolio.projects.map(proj => 
        proj.id === updatedProject.id ? updatedProject : proj
      )
    }));
    this.autoSave();
  }

  deleteProject(id: string) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      projects: portfolio.projects.filter(proj => proj.id !== id)
    }));
    this.autoSave();
  }

  updateSkills(skills: Skill[]) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      skills
    }));
    this.autoSave();
  }

  updateTheme(theme: any) {
    this.portfolioSignal.update(portfolio => ({
      ...portfolio,
      theme
    }));
    this.autoSave();
  }

  loadFromLocalStorage() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem('portfolio-data');
        if (saved) {
          const portfolio = JSON.parse(saved);
          this.portfolioSignal.set(portfolio);
        }
      } catch (error) {
        console.error('Error loading from localStorage:', error);
      }
    }
  }

  private autoSaveToLocalStorage() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('portfolio-data', JSON.stringify(this.portfolioSignal()));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
        this.notificationService.error('Save Failed', 'Failed to save portfolio to local storage');
      }
    }
  }

  // Public method for manual saving with feedback
  saveToLocalStorage() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        this.notificationService.showLoading('Saving portfolio...');
        localStorage.setItem('portfolio-data', JSON.stringify(this.portfolioSignal()));
        this.notificationService.hideLoading();
        this.notificationService.success('Saved!', 'Portfolio saved to local storage');
      } catch (error) {
        this.notificationService.hideLoading();
        console.error('Error saving to localStorage:', error);
        this.notificationService.error('Save Failed', 'Failed to save portfolio to local storage');
      }
    }
  }

  exportAsJSON(): string {
    try {
      this.notificationService.showLoading('Preparing portfolio data...');
      const jsonData = JSON.stringify(this.portfolioSignal(), null, 2);
      this.notificationService.hideLoading();
      return jsonData;
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Export Failed', 'Failed to export portfolio data');
      throw error;
    }
  }

  importFromJSON(jsonData: string) {
    try {
      this.notificationService.showLoading('Importing portfolio data...');
      const portfolio = JSON.parse(jsonData);
      this.portfolioSignal.set(portfolio);
      this.autoSave(); // Silent save for import
      this.notificationService.hideLoading();
      this.notificationService.success('Import Successful!', 'Portfolio data has been imported successfully');
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Import Failed', 'Invalid JSON data. Please check your file and try again.');
      console.error('Error importing JSON:', error);
      throw new Error('Invalid JSON format');
    }
  }

  resetPortfolio() {
    this.notificationService.showLoading('Resetting portfolio...');
    this.portfolioSignal.set(this.createEmptyPortfolio());
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('portfolio-data');
    }
    this.notificationService.hideLoading();
    this.notificationService.success('Portfolio Reset!', 'Your portfolio has been reset to a clean state');
  }

  private createEmptyPortfolio(): Portfolio {
    return {
      personalInfo: {
        name: 'Your Name',
        title: 'Professional Title',
        email: 'your.email@example.com',
        phone: '',
        location: '',
        summary: 'I am a dedicated professional with expertise in my field. I bring passion and commitment to every project I work on, delivering high-quality results.'
      },
      experiences: [],
      education: [],
      projects: [],
      skills: [],
      theme: DEFAULT_THEMES[0]
    };
  }

  generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private scheduleAutoSaveToBackend() {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    
    this.autoSaveTimer = setTimeout(() => {
      if (this.authService.isLoggedIn()) {
        this.savePortfolioToBackend().subscribe({
          error: (error) => {
            console.error('Auto-save failed:', error);
            // Fallback to localStorage on backend failure
            this.autoSaveToLocalStorage();
          }
        });
      } else {
        // Fallback to localStorage if not logged in
        this.autoSaveToLocalStorage();
      }
    }, 2000); // Auto-save after 2 seconds of inactivity
  }

  applyTemplate(templateData: Partial<Portfolio>) {
    console.log('Applying template:', templateData);
    
    // Update the portfolio with template data, preserving existing user data where appropriate
    this.portfolioSignal.update(portfolio => {
      const updatedPortfolio = { ...portfolio };
      
      // Apply personal info with fallbacks to preserve user's existing data
      if (templateData.personalInfo) {
        updatedPortfolio.personalInfo = {
          ...portfolio.personalInfo,
          ...templateData.personalInfo,
          // Preserve user's personal details if they exist
          name: portfolio.personalInfo.name || templateData.personalInfo.name || 'Your Name',
          email: portfolio.personalInfo.email || templateData.personalInfo.email || '',
          phone: portfolio.personalInfo.phone || templateData.personalInfo.phone || '',
          location: portfolio.personalInfo.location || templateData.personalInfo.location || ''
        };
      }
      
      // Apply template theme
      if (templateData.theme) {
        updatedPortfolio.theme = templateData.theme;
      }
      
      // Apply template skills (replace existing)
      if (templateData.skills) {
        updatedPortfolio.skills = templateData.skills;
      }
      
      // Apply template projects (replace existing)
      if (templateData.projects) {
        updatedPortfolio.projects = templateData.projects;
      }
      
      // Apply template experiences (replace existing)
      if (templateData.experiences) {
        updatedPortfolio.experiences = templateData.experiences;
      }
      
      // Apply template education (replace existing)
      if (templateData.education) {
        updatedPortfolio.education = templateData.education;
      }
      
      return updatedPortfolio;
    });
    
    // Save the updated portfolio
    this.autoSave();
    this.notificationService.success('Template Applied!', 'Portfolio template has been applied successfully');
  }

  // Unified save method that tries backend first, falls back to localStorage
  private autoSave() {
    if (this.authService.isLoggedIn()) {
      // Save to backend for authenticated users
      this.savePortfolioToBackend().subscribe({
        error: (error) => {
          console.error('Backend save failed, falling back to localStorage:', error);
          this.autoSaveToLocalStorage();
        }
      });
    } else {
      // Save to localStorage for non-authenticated users
      this.autoSaveToLocalStorage();
    }
  }

  // Public method to validate current portfolio data
  validateCurrentPortfolio() {
    const portfolioData = this.portfolioSignal();
    const validationResult = this.validationService.validatePortfolio(portfolioData);
    
    if (!validationResult.isValid) {
      console.warn('Portfolio validation failed:', validationResult.errors);
      
      // Only show critical validation errors to user
      const criticalErrors = validationResult.errors.filter(error => 
        error.field.includes('personalInfo.name') || 
        error.field.includes('personalInfo.email') ||
        error.field.includes('personalInfo.title')
      );
      
      if (criticalErrors.length > 0) {
        this.notificationService.error(
          'Critical Fields Missing', 
          `Please fill required fields: ${criticalErrors.map(e => e.field.split('.')[1]).join(', ')}`
        );
      } else {
        this.notificationService.success('Core Data Valid', 'Essential portfolio information is complete!');
      }
    } else {
      this.notificationService.success('Validation Passed', 'All portfolio data is valid!');
    }
    
    return validationResult;
  }

  // Get validation errors for specific section
  getValidationErrors(section: 'personalInfo' | 'experiences' | 'education' | 'projects' | 'skills') {
    const portfolioData = this.portfolioSignal();
    let validationResult;
    
    switch (section) {
      case 'personalInfo':
        validationResult = this.validationService.validatePersonalInfo(portfolioData.personalInfo);
        break;
      case 'experiences':
        const expErrors = portfolioData.experiences.map((exp, index) => {
          const result = this.validationService.validateExperience(exp);
          return result.errors.map(error => ({
            ...error,
            field: `experiences.${index}.${error.field}`
          }));
        }).flat();
        validationResult = { isValid: expErrors.length === 0, errors: expErrors };
        break;
      case 'education':
        const eduErrors = portfolioData.education.map((edu, index) => {
          const result = this.validationService.validateEducation(edu);
          return result.errors.map(error => ({
            ...error,
            field: `education.${index}.${error.field}`
          }));
        }).flat();
        validationResult = { isValid: eduErrors.length === 0, errors: eduErrors };
        break;
      case 'projects':
        const projErrors = portfolioData.projects.map((proj, index) => {
          const result = this.validationService.validateProject(proj);
          return result.errors.map(error => ({
            ...error,
            field: `projects.${index}.${error.field}`
          }));
        }).flat();
        validationResult = { isValid: projErrors.length === 0, errors: projErrors };
        break;
      case 'skills':
        const skillErrors = portfolioData.skills.map((skill, index) => {
          const result = this.validationService.validateSkill(skill);
          return result.errors.map(error => ({
            ...error,
            field: `skills.${index}.${error.field}`
          }));
        }).flat();
        validationResult = { isValid: skillErrors.length === 0, errors: skillErrors };
        break;
      default:
        validationResult = { isValid: true, errors: [] };
    }
    
    return validationResult;
  }
}
