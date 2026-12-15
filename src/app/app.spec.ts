import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TmdbMedia, TmdbSearchResponse } from './models/movie-model';
import { MovieService } from './services/movie-service';
import { App } from './app';

describe('App', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<App>>;
  let movieService: { searchWithAi: ReturnType<typeof vi.fn> };

  const media: TmdbMedia = {
    id: 1,
    media_type: 'movie',
    overview: 'A science-fiction adventure.',
    poster_path: '/poster.jpg',
    vote_average: 8.5,
    displayTitle: 'Interstellar',
    displayDate: '2014-11-07',
  };

  const response = (results: TmdbMedia[] = []): TmdbSearchResponse => ({
    page: 1,
    results,
    total_pages: 1,
    total_results: results.length,
  });

  beforeEach(async () => {
    movieService = { searchWithAi: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: MovieService, useValue: movieService }],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the search heading and input', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent?.trim()).toBe(
      'O que você quer assistir hoje?',
    );
    expect(element.querySelector<HTMLInputElement>('.search-bar input')).toBeTruthy();
  });

  it('disables the submit button until the user enters a query', () => {
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('.search-bar input')!;
    const button = element.querySelector<HTMLButtonElement>('.send-btn')!;

    expect(button.disabled).toBe(true);

    input.value = 'Interstellar';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it.each(['', '   '])('does not search for an empty query (%j)', (query) => {
    fixture.componentInstance.searchQuery = query;

    fixture.componentInstance.onSearch();

    expect(movieService.searchWithAi).not.toHaveBeenCalled();
    expect(fixture.componentInstance.hasSearched).toBe(false);
  });

  it('submits the entered query when the search button is clicked', () => {
    movieService.searchWithAi.mockReturnValue(of(response()));
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('.search-bar input')!;
    const button = element.querySelector<HTMLButtonElement>('.send-btn')!;

    input.value = 'Interstellar';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    button.click();

    expect(movieService.searchWithAi).toHaveBeenCalledWith('Interstellar');
  });

  it('shows loading state while the search request is pending', () => {
    const resultSubject = new Subject<TmdbSearchResponse>();
    movieService.searchWithAi.mockReturnValue(resultSubject);
    fixture.componentInstance.searchQuery = 'Interstellar';

    fixture.componentInstance.onSearch();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.isLoading).toBe(true);
    expect(element.querySelector('mat-spinner')).toBeTruthy();
    expect(element.querySelector<HTMLButtonElement>('.send-btn')?.disabled).toBe(true);

    resultSubject.next(response([media]));
    resultSubject.complete();
    fixture.detectChanges();

    expect(fixture.componentInstance.isLoading).toBe(false);
    expect(element.querySelector('mat-spinner')).toBeNull();
    expect(element.querySelector('.movie-title')?.textContent?.trim()).toBe('Interstellar');
  });

  it('renders the empty-results state after a search with no matches', () => {
    movieService.searchWithAi.mockReturnValue(of(response()));
    fixture.componentInstance.searchQuery = 'Unknown title';

    fixture.componentInstance.onSearch();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.no-results')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.movie-grid')).toBeNull();
  });

  it('renders movie details including its type, rating, year, and overview', () => {
    movieService.searchWithAi.mockReturnValue(of(response([media])));
    fixture.componentInstance.searchQuery = 'Interstellar';

    fixture.componentInstance.onSearch();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.movie-title')?.textContent?.trim()).toBe('Interstellar');
    expect(element.querySelector('.media-badge')?.textContent?.trim()).toBe('Filme');
    expect(element.querySelector('.rating-badge')?.textContent?.trim()).toContain('8.5');
    expect(element.querySelector('.movie-year')?.textContent?.trim()).toBe('2014');
    expect(element.querySelector('.movie-overview')?.textContent?.trim()).toBe(
      'A science-fiction adventure.',
    );
  });

  it('renders TV results with the series label and fallback overview', () => {
    movieService.searchWithAi.mockReturnValue(
      of(response([{ ...media, media_type: 'tv', overview: '' }])),
    );
    fixture.componentInstance.searchQuery = 'A series';

    fixture.componentInstance.onSearch();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.media-badge')?.textContent?.trim()).toBe('Série');
    expect(element.querySelector('.movie-overview')?.textContent?.trim()).toBe(
      'Sinopse não disponível em português.',
    );
  });

  it('shows a connection error when the search request fails', () => {
    const error = new Error('Backend unavailable');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    movieService.searchWithAi.mockReturnValue(throwError(() => error));
    fixture.componentInstance.searchQuery = 'Interstellar';

    fixture.componentInstance.onSearch();
    fixture.detectChanges();

    expect(consoleErrorSpy).toHaveBeenCalledWith('Erro na chamada HTTP:', error);
    expect(alertSpy).toHaveBeenCalledWith(
      'Erro ao conectar com o servidor backend. Verifique o console.',
    );
    expect(fixture.componentInstance.isLoading).toBe(false);
  });

  it('returns the TMDB poster URL or a placeholder when no poster exists', () => {
    expect(fixture.componentInstance.getPosterUrl('/poster.jpg')).toBe(
      'https://image.tmdb.org/t/p/w500/poster.jpg',
    );
    expect(fixture.componentInstance.getPosterUrl(null)).toBe(
      'https://via.placeholder.com/500x750/1e1e2f/ffffff?text=Sem+Poster',
    );
  });
});
