import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { LoadingIndicator } from './loading-indicator';

describe('LoadingIndicator', () => {
  let fixture: ComponentFixture<LoadingIndicator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingIndicator],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingIndicator);
    fixture.detectChanges();
  });

  it('renders the progress spinner and loading message', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('mat-spinner')).toBeTruthy();
    expect(element.querySelector('p')?.textContent?.trim()).toBe(
      'A procurar no catálogo...',
    );
  });
});
