import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { ValidationService, ValidationResult } from '../../services/validation.service';
import { NotificationService } from '../../services/notification.service';
import { PersonalInfo } from '../../models/portfolio.model';

@Component({
  selector: 'app-personal-info-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './personal-info-form.html',
  styleUrl: './personal-info-form.scss'
})
export class PersonalInfoForm implements OnInit {
  personalInfo = signal<PersonalInfo>({
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
    socialLinks: {}
  });

  validationErrors = signal<ValidationResult>({ isValid: true, errors: [] });
  isSubmitting = signal(false);

  private countries = [
    { code: 'USA', dialCode: '+1', name: 'United States' },
    { code: 'CAN', dialCode: '+1', name: 'Canada' },
    { code: 'GBR', dialCode: '+44', name: 'United Kingdom' },
    { code: 'AUS', dialCode: '+61', name: 'Australia' },
    { code: 'DEU', dialCode: '+49', name: 'Germany' },
    { code: 'FRA', dialCode: '+33', name: 'France' },
    { code: 'JPN', dialCode: '+81', name: 'Japan' },
    { code: 'CHN', dialCode: '+86', name: 'China' },
    { code: 'IND', dialCode: '+91', name: 'India' },
    { code: 'BRA', dialCode: '+55', name: 'Brazil' },
    { code: 'MEX', dialCode: '+52', name: 'Mexico' },
    { code: 'RUS', dialCode: '+7', name: 'Russia' },
    { code: 'ZAF', dialCode: '+27', name: 'South Africa' },
    { code: 'KOR', dialCode: '+82', name: 'South Korea' },
    { code: 'ESP', dialCode: '+34', name: 'Spain' },
    { code: 'ITA', dialCode: '+39', name: 'Italy' },
    { code: 'NLD', dialCode: '+31', name: 'Netherlands' },
    { code: 'SWE', dialCode: '+46', name: 'Sweden' },
    { code: 'NOR', dialCode: '+47', name: 'Norway' },
    { code: 'DNK', dialCode: '+45', name: 'Denmark' }
  ];

  constructor(
    private portfolioService: PortfolioService,
    private validationService: ValidationService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    const portfolio = this.portfolioService.portfolio();
    this.personalInfo.set({ ...portfolio.personalInfo });
  }

  onSubmit() {
    this.isSubmitting.set(true);
    
    // Validate form
    const validation = this.validationService.validatePersonalInfo(this.personalInfo());
    this.validationErrors.set(validation);
    
    if (validation.isValid) {
      try {
        this.portfolioService.updatePersonalInfo(this.personalInfo());
        // Success notification is handled by the service
      } catch (error) {
        this.notificationService.error('Error', 'Failed to save personal information');
      }
    } else {
      this.notificationService.error('', 'Please fill the required feilds');
    }
    
    this.isSubmitting.set(false);
  }

  updateField(field: keyof PersonalInfo, value: string) {
    this.personalInfo.update(info => ({
      ...info,
      [field]: value
    }));
    
    // Clear validation errors for this field
    this.validationErrors.update(validation => ({
      ...validation,
      errors: validation.errors.filter(error => error.field !== field)
    }));
  }

  updateSocialLink(platform: string, value: string) {
    this.personalInfo.update(info => ({
      ...info,
      socialLinks: {
        ...info.socialLinks,
        [platform]: value
      }
    }));
  }

  getFieldError(fieldName: string): string | null {
    const error = this.validationErrors().errors.find(e => e.field === fieldName);
    return error ? error.message : null;
  }

  hasFieldError(fieldName: string): boolean {
    return this.validationErrors().errors.some(e => e.field === fieldName);
  }

  getCountries() {
    return this.countries;
  }

  getCountryCode(): string {
    const phone = this.personalInfo().phone;
    if (!phone) return '+1'; // Default to US
    
    // Extract country code from phone number
    const match = phone.match(/^(\+\d{1,4})/);
    return match ? match[1] : '+1';
  }

  getPhoneNumber(): string {
    const phone = this.personalInfo().phone;
    if (!phone) return '';
    
    // Remove country code from phone number
    const match = phone.match(/^\+\d{1,4}\s*(.*)$/);
    return match ? match[1].trim() : phone;
  }

  updateCountryCode(countryCode: string) {
    const phoneNumber = this.getPhoneNumber();
    const fullPhone = phoneNumber ? `${countryCode} ${phoneNumber}` : countryCode;
    this.updateField('phone', fullPhone);
  }

  updatePhoneNumber(phoneNumber: string) {
    const countryCode = this.getCountryCode();
    const fullPhone = phoneNumber ? `${countryCode} ${phoneNumber}` : countryCode;
    this.updateField('phone', fullPhone);
  }

  // Validate current form data
  validateForm() {
    const validationResult = this.portfolioService.getValidationErrors('personalInfo');
    this.validationErrors.set(validationResult);
    
    if (!validationResult.isValid) {
      this.notificationService.error('Validation Error', 'Please fix the errors in the form');
    } else {
      this.notificationService.success('Valid!', 'Personal information is complete and valid');
    }
    
    return validationResult.isValid;
  }

  // Check if form can be saved
  canSave(): boolean {
    const info = this.personalInfo();
    return !!(info.name?.trim() && info.title?.trim() && info.email?.trim() && info.summary?.trim());
  }
}
