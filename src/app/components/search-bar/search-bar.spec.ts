import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchBar } from './search-bar';

describe('SearchBar', () => {
  let fixture: ComponentFixture<SearchBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchBar],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchBar);
    fixture.detectChanges();
  });

  it('disables submission for blank queries', () => {
    const button = fixture.nativeElement.querySelector(
      '.send-btn',
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(true);

    fixture.componentInstance.query = '   ';
    fixture.detectChanges();

    expect(button.disabled).toBe(true);
  });

  it('emits the query when the user clicks the search button', () => {
    const searchSpy = vi.spyOn(fixture.componentInstance.search, 'emit');
    fixture.componentInstance.query = 'Interstellar';
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.send-btn') as HTMLButtonElement).click();

    expect(searchSpy).toHaveBeenCalledWith('Interstellar');
  });

  it('emits the query when the user presses Enter', () => {
    const searchSpy = vi.spyOn(fixture.componentInstance.search, 'emit');
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    fixture.componentInstance.query = 'Arrival';
    fixture.detectChanges();

    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));

    expect(searchSpy).toHaveBeenCalledWith('Arrival');
  });

  it('does not emit while disabled', () => {
    const searchSpy = vi.spyOn(fixture.componentInstance.search, 'emit');
    fixture.componentInstance.query = 'Interstellar';
    fixture.componentInstance.disabled = true;
    fixture.detectChanges();

    fixture.componentInstance.submitSearch();

    expect(searchSpy).not.toHaveBeenCalled();
  });
});
