import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { Education } from '../../models/portfolio.model';

@Component({
  selector: 'app-education-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './education-form.html',
  styleUrl: './education-form.scss'
})
export class EducationForm implements OnInit {
  education = signal<Education[]>([]);
  isEditing = signal(false);
  editingIndex = signal(-1);
  
  currentEducation = signal<Education>({
    id: '',
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    gpa: '',
    honors: []
  });

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit() {
    const portfolio = this.portfolioService.portfolio();
    this.education.set([...portfolio.education]);
  }

  addEducation() {
    this.isEditing.set(true);
    this.editingIndex.set(-1);
    this.currentEducation.set({
      id: this.portfolioService.generateId(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      gpa: '',
      honors: []
    });
  }

  editEducation(index: number) {
    this.isEditing.set(true);
    this.editingIndex.set(index);
    this.currentEducation.set({ ...this.education()[index] });
  }

  saveEducation() {
    const edu = this.currentEducation();
    
    if (this.editingIndex() === -1) {
      this.portfolioService.addEducation(edu);
    } else {
      this.portfolioService.updateEducation(edu);
    }
    
    this.cancelEdit();
    this.refreshEducation();
  }

  deleteEducation(index: number) {
    const edu = this.education()[index];
    if (confirm('Are you sure you want to delete this education entry?')) {
      this.portfolioService.deleteEducation(edu.id);
      this.refreshEducation();
    }
  }

  cancelEdit() {
    this.isEditing.set(false);
    this.editingIndex.set(-1);
  }

  updateField(field: keyof Education, value: any) {
    this.currentEducation.update(edu => ({
      ...edu,
      [field]: value
    }));
  }

  addHonor() {
    this.currentEducation.update(edu => ({
      ...edu,
      honors: [...(edu.honors || []), '']
    }));
  }

  updateHonor(index: number, value: string) {
    this.currentEducation.update(edu => ({
      ...edu,
      honors: (edu.honors || []).map((honor, i) => i === index ? value : honor)
    }));
  }

  removeHonor(index: number) {
    this.currentEducation.update(edu => ({
      ...edu,
      honors: (edu.honors || []).filter((_, i) => i !== index)
    }));
  }

  private refreshEducation() {
    const portfolio = this.portfolioService.portfolio();
    this.education.set([...portfolio.education]);
  }
}
