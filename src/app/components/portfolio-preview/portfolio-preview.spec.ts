import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PortfolioPreview } from './portfolio-preview';

describe('PortfolioPreview', () => {
  let component: PortfolioPreview;
  let fixture: ComponentFixture<PortfolioPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioPreview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PortfolioPreview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
