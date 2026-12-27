import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TmdbMedia } from '../../models/movie-model';
import { MediaResults } from './media-results';

describe('MediaResults', () => {
  let fixture: ComponentFixture<MediaResults>;
  const media: TmdbMedia = {
    id: 1,
    media_type: 'movie',
    overview: 'A science-fiction adventure.',
    poster_path: '/poster.jpg',
    vote_average: 8.5,
    displayTitle: 'Interstellar',
    displayDate: '2014-11-07',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaResults],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaResults);
  });

  it('renders a card for every search result', () => {
    fixture.componentInstance.mediaList = [media, { ...media, id: 2, displayTitle: 'Arrival' }];
    fixture.detectChanges();

    const titles = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.movie-title'),
      (title) => title.textContent?.trim(),
    );

    expect(titles).toEqual(['Interstellar', 'Arrival']);
  });

  it('shows the empty state after a completed search with no results', () => {
    fixture.componentInstance.hasSearched = true;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.no-results')).toBeTruthy();
  });

  it('does not show results before searching', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.no-results')).toBeNull();
    expect(fixture.nativeElement.querySelector('.results-container')).toBeNull();
  });

  it('emits the selected media when a result card is activated', () => {
    fixture.componentInstance.mediaList = [media];
    fixture.detectChanges();
    const selected: TmdbMedia[] = [];
    fixture.componentInstance.selectMedia.subscribe((value) => selected.push(value));

    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.movie-card')!.click();

    expect(selected).toEqual([media]);
  });
});
