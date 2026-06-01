import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { Project } from '../../models/portfolio.model';

@Component({
  selector: 'app-projects-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './projects-form.html',
  styleUrl: './projects-form.scss'
})
export class ProjectsForm implements OnInit {
  projects = signal<Project[]>([]);
  isEditing = signal(false);
  editingIndex = signal(-1);
  
  currentProject = signal<Project>({
    id: '',
    name: '',
    description: '',
    technologies: [],
    liveUrl: '',
    githubUrl: '',
    imageUrl: '',
    featured: false
  });

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit() {
    const portfolio = this.portfolioService.portfolio();
    this.projects.set([...portfolio.projects]);
  }

  addProject() {
    this.isEditing.set(true);
    this.editingIndex.set(-1);
    this.currentProject.set({
      id: this.portfolioService.generateId(),
      name: '',
      description: '',
      technologies: [],
      liveUrl: '',
      githubUrl: '',
      imageUrl: '',
      featured: false
    });
  }

  editProject(index: number) {
    this.isEditing.set(true);
    this.editingIndex.set(index);
    this.currentProject.set({ ...this.projects()[index] });
  }

  saveProject() {
    const proj = this.currentProject();
    
    if (this.editingIndex() === -1) {
      this.portfolioService.addProject(proj);
    } else {
      this.portfolioService.updateProject(proj);
    }
    
    this.cancelEdit();
    this.refreshProjects();
  }

  deleteProject(index: number) {
    const proj = this.projects()[index];
    if (confirm('Are you sure you want to delete this project?')) {
      this.portfolioService.deleteProject(proj.id);
      this.refreshProjects();
    }
  }

  cancelEdit() {
    this.isEditing.set(false);
    this.editingIndex.set(-1);
  }

  updateField(field: keyof Project, value: any) {
    this.currentProject.update(proj => ({
      ...proj,
      [field]: value
    }));
  }

  updateTechnologies(value: string) {
    const techs = value.split(',').map(t => t.trim()).filter(t => t);
    this.currentProject.update(proj => ({
      ...proj,
      technologies: techs
    }));
  }

  private refreshProjects() {
    const portfolio = this.portfolioService.portfolio();
    this.projects.set([...portfolio.projects]);
  }
}
