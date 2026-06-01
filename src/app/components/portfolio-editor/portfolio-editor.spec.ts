import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PortfolioEditor } from './portfolio-editor';

describe('PortfolioEditor', () => {
  let component: PortfolioEditor;
  let fixture: ComponentFixture<PortfolioEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioEditor]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PortfolioEditor);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
