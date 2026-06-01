import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { Experience } from '../../models/portfolio.model';

@Component({
  selector: 'app-experience-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './experience-form.html',
  styleUrl: './experience-form.scss'
})
export class ExperienceForm implements OnInit {
  experiences = signal<Experience[]>([]);
  isEditing = signal(false);
  editingIndex = signal(-1);
  
  currentExperience = signal<Experience>({
    id: '',
    company: '',
    position: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
    achievements: [],
    technologies: []
  });

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit() {
    const portfolio = this.portfolioService.portfolio();
    this.experiences.set([...portfolio.experiences]);
  }

  addExperience() {
    this.isEditing.set(true);
    this.editingIndex.set(-1);
    this.currentExperience.set({
      id: this.portfolioService.generateId(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      achievements: [],
      technologies: []
    });
  }

  editExperience(index: number) {
    this.isEditing.set(true);
    this.editingIndex.set(index);
    this.currentExperience.set({ ...this.experiences()[index] });
  }

  saveExperience() {
    const exp = this.currentExperience();
    
    if (this.editingIndex() === -1) {
      // Adding new experience
      this.portfolioService.addExperience(exp);
    } else {
      // Updating existing experience
      this.portfolioService.updateExperience(exp);
    }
    
    this.cancelEdit();
    this.refreshExperiences();
  }

  deleteExperience(index: number) {
    const exp = this.experiences()[index];
    if (confirm('Are you sure you want to delete this experience?')) {
      this.portfolioService.deleteExperience(exp.id);
      this.refreshExperiences();
    }
  }

  cancelEdit() {
    this.isEditing.set(false);
    this.editingIndex.set(-1);
  }

  updateField(field: keyof Experience, value: any) {
    this.currentExperience.update(exp => ({
      ...exp,
      [field]: value
    }));
  }

  addAchievement() {
    this.currentExperience.update(exp => ({
      ...exp,
      achievements: [...exp.achievements, '']
    }));
  }

  updateAchievement(index: number, value: string) {
    this.currentExperience.update(exp => ({
      ...exp,
      achievements: exp.achievements.map((ach, i) => i === index ? value : ach)
    }));
  }

  removeAchievement(index: number) {
    this.currentExperience.update(exp => ({
      ...exp,
      achievements: exp.achievements.filter((_, i) => i !== index)
    }));
  }

  updateTechnologies(value: string) {
    const techs = value.split(',').map(t => t.trim()).filter(t => t);
    this.currentExperience.update(exp => ({
      ...exp,
      technologies: techs
    }));
  }

  private refreshExperiences() {
    const portfolio = this.portfolioService.portfolio();
    this.experiences.set([...portfolio.experiences]);
  }
}
