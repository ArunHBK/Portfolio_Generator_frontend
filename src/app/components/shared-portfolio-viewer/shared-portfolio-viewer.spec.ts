import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedPortfolioViewer } from './shared-portfolio-viewer';

describe('SharedPortfolioViewer', () => {
  let component: SharedPortfolioViewer;
  let fixture: ComponentFixture<SharedPortfolioViewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedPortfolioViewer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SharedPortfolioViewer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
