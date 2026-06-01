import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { Skill } from '../../models/portfolio.model';

@Component({
  selector: 'app-skills-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './skills-form.html',
  styleUrl: './skills-form.scss'
})
export class SkillsForm implements OnInit {
  skills = signal<Skill[]>([]);
  newSkill = signal<Skill>({
    name: '',
    level: 3,
    category: 'Technical'
  });

  skillCategories = ['Technical', 'Soft', 'Language', 'Tool'] as const;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit() {
    const portfolio = this.portfolioService.portfolio();
    this.skills.set([...portfolio.skills]);
  }

  addSkill() {
    const skill = this.newSkill();
    if (skill.name.trim()) {
      const updatedSkills = [...this.skills(), skill];
      this.skills.set(updatedSkills);
      this.portfolioService.updateSkills(updatedSkills);
      
      // Reset form
      this.newSkill.set({
        name: '',
        level: 3,
        category: 'Technical'
      });
    }
  }

  removeSkill(index: number) {
    const updatedSkills = this.skills().filter((_, i) => i !== index);
    this.skills.set(updatedSkills);
    this.portfolioService.updateSkills(updatedSkills);
  }

  updateSkillLevel(index: number, level: number) {
    const updatedSkills = this.skills().map((skill, i) => 
      i === index ? { ...skill, level } : skill
    );
    this.skills.set(updatedSkills);
    this.portfolioService.updateSkills(updatedSkills);
  }

  updateNewSkillField(field: keyof Skill, value: any) {
    this.newSkill.update(skill => ({
      ...skill,
      [field]: value
    }));
  }

  getSkillsByCategory(category: string) {
    return this.skills().filter(skill => skill.category === category);
  }

  getAllCategories() {
    return this.skillCategories.filter(category => 
      this.skills().some(skill => skill.category === category)
    );
  }
}
