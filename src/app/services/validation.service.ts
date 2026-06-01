import { Injectable } from '@angular/core';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

@Injectable({
  providedIn: 'root'
})
export class ValidationService {

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePhone(phone: string): boolean {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  validatePersonalInfo(personalInfo: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!personalInfo.name?.trim()) {
      errors.push({ field: 'name', message: 'Full name is required' });
    }

    if (!personalInfo.title?.trim()) {
      errors.push({ field: 'title', message: 'Professional title is required' });
    }

    if (!personalInfo.email?.trim()) {
      errors.push({ field: 'email', message: 'Email address is required' });
    } else if (!this.validateEmail(personalInfo.email)) {
      errors.push({ field: 'email', message: 'Please enter a valid email address' });
    }

    if (personalInfo.phone && personalInfo.phone.trim() && !this.validatePhone(personalInfo.phone)) {
      errors.push({ field: 'phone', message: 'Please enter a valid phone number' });
    }

    if (!personalInfo.summary?.trim()) {
      errors.push({ field: 'summary', message: 'Professional summary is required' });
    } else if (personalInfo.summary.trim().length < 30) {
      errors.push({ field: 'summary', message: 'Summary should be at least 30 characters long' });
    }

    if (personalInfo.linkedin && personalInfo.linkedin.trim() && !this.validateUrl(personalInfo.linkedin)) {
      errors.push({ field: 'linkedin', message: 'Please enter a valid LinkedIn URL' });
    }

    if (personalInfo.github && personalInfo.github.trim() && !this.validateUrl(personalInfo.github)) {
      errors.push({ field: 'github', message: 'Please enter a valid GitHub URL' });
    }

    if (personalInfo.website && personalInfo.website.trim() && !this.validateUrl(personalInfo.website)) {
      errors.push({ field: 'website', message: 'Please enter a valid website URL' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateExperience(experience: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!experience.company?.trim()) {
      errors.push({ field: 'company', message: 'Company name is required' });
    }

    if (!experience.position?.trim()) {
      errors.push({ field: 'position', message: 'Position title is required' });
    }

    if (!experience.startDate) {
      errors.push({ field: 'startDate', message: 'Start date is required' });
    }

    if (!experience.current && !experience.endDate) {
      errors.push({ field: 'endDate', message: 'End date is required for past positions' });
    }

    if (experience.startDate && experience.endDate && new Date(experience.startDate) > new Date(experience.endDate)) {
      errors.push({ field: 'endDate', message: 'End date must be after start date' });
    }

    if (!experience.description?.trim()) {
      errors.push({ field: 'description', message: 'Job description is required' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateProject(project: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!project.name?.trim()) {
      errors.push({ field: 'name', message: 'Project name is required' });
    }

    if (!project.description?.trim()) {
      errors.push({ field: 'description', message: 'Project description is required' });
    }

    if (!project.technologies || project.technologies.length === 0) {
      errors.push({ field: 'technologies', message: 'At least one technology is required' });
    }

    if (project.liveUrl && !this.validateUrl(project.liveUrl)) {
      errors.push({ field: 'liveUrl', message: 'Please enter a valid live URL' });
    }

    if (project.githubUrl && !this.validateUrl(project.githubUrl)) {
      errors.push({ field: 'githubUrl', message: 'Please enter a valid GitHub URL' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateEducation(education: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!education.institution?.trim()) {
      errors.push({ field: 'institution', message: 'Institution name is required' });
    }

    if (!education.degree?.trim()) {
      errors.push({ field: 'degree', message: 'Degree is required' });
    }

    if (!education.startDate) {
      errors.push({ field: 'startDate', message: 'Start date is required' });
    }

    if (education.startDate && education.endDate && new Date(education.startDate) > new Date(education.endDate)) {
      errors.push({ field: 'endDate', message: 'End date must be after start date' });
    }

    if (education.gpa && (isNaN(parseFloat(education.gpa)) || parseFloat(education.gpa) < 0 || parseFloat(education.gpa) > 4.0)) {
      errors.push({ field: 'gpa', message: 'GPA must be a number between 0.0 and 4.0' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateSkill(skill: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!skill.name?.trim()) {
      errors.push({ field: 'name', message: 'Skill name is required' });
    }

    if (!skill.level && skill.level !== 0) {
      errors.push({ field: 'level', message: 'Skill level is required' });
    } else {
      const level = typeof skill.level === 'string' ? parseInt(skill.level) : skill.level;
      if (isNaN(level) || level < 1 || level > 5) {
        errors.push({ field: 'level', message: 'Skill level must be between 1 and 5' });
      }
    }

    if (!skill.category?.trim()) {
      errors.push({ field: 'category', message: 'Skill category is required' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validatePortfolio(portfolio: any): ValidationResult {
    const errors: ValidationError[] = [];

    // Validate personal info
    const personalInfoResult = this.validatePersonalInfo(portfolio.personalInfo || {});
    errors.push(...personalInfoResult.errors.map(error => ({
      ...error,
      field: `personalInfo.${error.field}`
    })));

    // Validate experiences
    if (portfolio.experiences) {
      portfolio.experiences.forEach((exp: any, index: number) => {
        const expResult = this.validateExperience(exp);
        errors.push(...expResult.errors.map(error => ({
          ...error,
          field: `experiences.${index}.${error.field}`
        })));
      });
    }

    // Validate education
    if (portfolio.education) {
      portfolio.education.forEach((edu: any, index: number) => {
        const eduResult = this.validateEducation(edu);
        errors.push(...eduResult.errors.map(error => ({
          ...error,
          field: `education.${index}.${error.field}`
        })));
      });
    }

    // Validate projects
    if (portfolio.projects) {
      portfolio.projects.forEach((project: any, index: number) => {
        const projectResult = this.validateProject(project);
        errors.push(...projectResult.errors.map(error => ({
          ...error,
          field: `projects.${index}.${error.field}`
        })));
      });
    }

    // Validate skills
    if (portfolio.skills) {
      portfolio.skills.forEach((skill: any, index: number) => {
        const skillResult = this.validateSkill(skill);
        errors.push(...skillResult.errors.map(error => ({
          ...error,
          field: `skills.${index}.${error.field}`
        })));
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
