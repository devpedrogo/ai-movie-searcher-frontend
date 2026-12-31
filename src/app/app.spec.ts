import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Genre, TmdbMedia, TmdbSearchResponse } from './models/movie-model';
import { MovieService } from './services/movie-service';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let movieService: { searchWithAi: ReturnType<typeof vi.fn>; getTitleDetails: ReturnType<typeof vi.fn>; getGenres: ReturnType<typeof vi.fn>; discover: ReturnType<typeof vi.fn> };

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
    movieService = {
      searchWithAi: vi.fn(), getTitleDetails: vi.fn(),
      getGenres: vi.fn().mockReturnValue(of([])), discover: vi.fn().mockReturnValue(of(response())),
    };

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

  it('loads popular movies and genres on the home screen', () => {
    const genres: Genre[] = [{ id: 28, name: 'Ação' }];
    movieService.getGenres.mockReturnValue(of(genres));
    movieService.discover.mockReturnValue(of(response([media])));
    expect(movieService.getGenres).toHaveBeenCalledWith('movie');
    expect(movieService.discover).toHaveBeenCalledWith('movie', 1, undefined);
    fixture.componentInstance.selectType('tv');
    fixture.detectChanges();

    expect(movieService.getGenres).toHaveBeenLastCalledWith('tv');
    expect(fixture.nativeElement.querySelector('.genre-chip')?.textContent?.trim()).toBe('Em alta');
    expect(fixture.nativeElement.querySelector('.movie-title')?.textContent?.trim()).toBe('Interstellar');
  });

  it('changes media type, filters genres, and loads another page', () => {
    const genres: Genre[] = [{ id: 28, name: 'Ação' }];
    movieService.getGenres.mockReturnValue(of(genres));
    movieService.discover.mockReturnValue(of({ ...response([media]), total_pages: 2 }));
    const app = fixture.componentInstance;

    app.selectType('tv');
    app.selectGenre(28);
    app.loadMore();

    expect(movieService.getGenres).toHaveBeenLastCalledWith('tv');
    expect(movieService.discover).toHaveBeenLastCalledWith('tv', 2, 28);
    app.selectGenre(null);
    expect(movieService.discover).toHaveBeenLastCalledWith('tv', 1, undefined);
  });

  it('does not request results for a blank query', () => {
    fixture.componentInstance.onSearch('   ');

    expect(movieService.searchWithAi).not.toHaveBeenCalled();
    expect(fixture.componentInstance.hasSearched).toBe(false);
  });

  it('sends the query emitted by the search component to the service', () => {
    movieService.searchWithAi.mockReturnValue(of(response()));
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('.search-bar input')!;

    input.value = 'Interstellar';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.send-btn')!.click();

    expect(movieService.searchWithAi).toHaveBeenCalledWith('Interstellar');
  });

  it('returns from search results to the home catalog', () => {
    movieService.searchWithAi.mockReturnValue(of(response([media])));
    movieService.discover.mockReturnValue(of(response()));

    fixture.componentInstance.onSearch('Interstellar');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.back-home')).toBeTruthy();

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.back-home')!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.hasSearched).toBe(false);
    expect(fixture.nativeElement.querySelector('.back-home')).toBeNull();
    expect(fixture.nativeElement.querySelector('.browse-section')).toBeTruthy();
  });

  it('shows loading state while the search request is pending', () => {
    const resultSubject = new Subject<TmdbSearchResponse>();
    movieService.searchWithAi.mockReturnValue(resultSubject);

    fixture.componentInstance.onSearch('Interstellar');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.isLoading).toBe(true);
    expect(element.querySelector('mat-spinner')).toBeTruthy();

    resultSubject.next(response([media]));
    resultSubject.complete();
    fixture.detectChanges();

    expect(fixture.componentInstance.isLoading).toBe(false);
    expect(element.querySelector('mat-spinner')).toBeNull();
    expect(element.querySelector('.movie-title')?.textContent?.trim()).toBe('Interstellar');
  });

  it('renders the empty-results state after a search with no matches', () => {
    movieService.searchWithAi.mockReturnValue(of(response()));

    fixture.componentInstance.onSearch('Unknown title');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.no-results')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.movie-grid')).toBeNull();
  });

  it('renders returned movie cards', () => {
    movieService.searchWithAi.mockReturnValue(of(response([media])));

    fixture.componentInstance.onSearch('Interstellar');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.movie-title')?.textContent?.trim()).toBe(
      'Interstellar',
    );
  });

  it('opens and closes the details modal for a selected search result', () => {
    movieService.searchWithAi.mockReturnValue(of(response([media])));
    movieService.getTitleDetails.mockReturnValue(of({
      id: 1, media_type: 'movie', title: 'Interstellar', original_title: 'Interstellar',
      overview: 'A journey through space.', tagline: null, genres: [], poster_path: null,
      backdrop_path: null, release_date: '2014-11-07', first_air_date: null,
      runtime_minutes: 169, episode_runtime_minutes: [], number_of_seasons: null,
      number_of_episodes: null, status: 'Released', vote_average: 8.5, vote_count: 10,
      cast: [], watch_availability: null,
    }));
    fixture.componentInstance.onSearch('Interstellar');
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.movie-card')!.click();
    fixture.detectChanges();

    expect(movieService.getTitleDetails).toHaveBeenCalledWith('movie', 1);
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.hero h2')?.textContent?.trim()).toBe('Interstellar');

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.close-button')!.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('shows a connection error when the search request fails', () => {
    const error = new Error('Backend unavailable');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    movieService.searchWithAi.mockReturnValue(throwError(() => error));

    fixture.componentInstance.onSearch('Interstellar');
    fixture.detectChanges();

    expect(consoleErrorSpy).toHaveBeenCalledWith('Erro na chamada HTTP:', error);
    expect(alertSpy).toHaveBeenCalledWith(
      'Erro ao conectar com o servidor backend. Verifique o console.',
    );
    expect(fixture.componentInstance.isLoading).toBe(false);
  });
});
