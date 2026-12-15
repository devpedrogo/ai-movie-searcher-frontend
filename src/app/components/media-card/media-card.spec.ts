import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TmdbMedia } from '../../models/movie-model';
import { MediaCard } from './media-card';

describe('MediaCard', () => {
  let fixture: ComponentFixture<MediaCard>;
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
      imports: [MediaCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaCard);
    fixture.componentRef.setInput('item', media);
    fixture.detectChanges();
  });

  it('renders a movie poster, title, rating, year, and overview', () => {
    const element = fixture.nativeElement as HTMLElement;
    const image = element.querySelector<HTMLImageElement>('.poster-img');

    expect(image?.src).toBe('https://image.tmdb.org/t/p/w500/poster.jpg');
    expect(image?.alt).toBe('Interstellar');
    expect(element.querySelector('.movie-title')?.textContent?.trim()).toBe('Interstellar');
    expect(element.querySelector('.rating-badge')?.textContent?.trim()).toContain('8.5');
    expect(element.querySelector('.movie-year')?.textContent?.trim()).toBe('2014');
    expect(element.querySelector('.movie-overview')?.textContent?.trim()).toBe(
      'A science-fiction adventure.',
    );
  });

  it('uses the series label and fallback poster and overview', () => {
    fixture.componentRef.setInput('item', {
      ...media,
      media_type: 'tv',
      poster_path: null,
      overview: '',
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.media-badge')?.textContent?.trim()).toBe('Série');
    expect(element.querySelector('.media-badge')?.classList.contains('tv')).toBe(true);
    expect(element.querySelector<HTMLImageElement>('.poster-img')?.src).toBe(
      'https://via.placeholder.com/500x750/1e1e2f/ffffff?text=Sem+Poster',
    );
    expect(element.querySelector('.movie-overview')?.textContent?.trim()).toBe(
      'Sinopse não disponível em português.',
    );
  });

  it('returns a TMDB URL for a poster path', () => {
    expect(fixture.componentInstance.getPosterUrl('/poster.jpg')).toBe(
      'https://image.tmdb.org/t/p/w500/poster.jpg',
    );
  });
});
