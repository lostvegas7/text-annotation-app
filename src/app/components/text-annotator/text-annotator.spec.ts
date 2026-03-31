import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextAnnotator } from './text-annotator';

describe('TextAnnotator', () => {
  let component: TextAnnotator;
  let fixture: ComponentFixture<TextAnnotator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextAnnotator],
    }).compileComponents();

    fixture = TestBed.createComponent(TextAnnotator);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
