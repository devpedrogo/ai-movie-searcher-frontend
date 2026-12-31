import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { Genre, TitleDetails, TmdbSearchResponse } from '../models/movie-model';
import { MovieService } from './movie-service';

describe('MovieService', () => {
  let service: MovieService;
  let httpTestingController: HttpTestingController;

  const response: TmdbSearchResponse = {
    page: 1,
    results: [],
    total_pages: 0,
    total_results: 0,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('sends a normal search with the query and optional year', () => {
    let result: TmdbSearchResponse | undefined;
    service.searchNormal('Dune', '2024').subscribe((value) => (result = value));

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl}/normal`,
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('query')).toBe('Dune');
    expect(request.request.params.get('year')).toBe('2024');

    request.flush(response);
    expect(result).toEqual(response);
  });

  it('omits the year parameter when it is not provided', () => {
    service.searchNormal('Dune').subscribe();

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl}/normal`,
    );
    expect(request.request.params.get('query')).toBe('Dune');
    expect(request.request.params.has('year')).toBe(false);

    request.flush(response);
  });

  it('sends an AI search using the prompt parameter and returns the response', () => {
    let result: TmdbSearchResponse | undefined;
    const prompt = 'filme de ficção científica';
    service.searchWithAi(prompt).subscribe((value) => (result = value));

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl}/ai`,
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('prompt')).toBe(prompt);

    request.flush(response);
    expect(result).toEqual(response);
  });

  it('loads genres for the selected media type', () => {
    const genres: Genre[] = [{ id: 28, name: 'Ação' }];
    let result: Genre[] | undefined;
    service.getGenres('movie').subscribe((value) => (result = value));

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl.replace(/\/search\/?$/, '')}/genres`,
    );
    expect(request.request.params.get('type')).toBe('movie');
    request.flush(genres);
    expect(result).toEqual(genres);
  });

  it('discovers popular titles with type and page and optionally a genre', () => {
    service.discover('tv', 2, 10765).subscribe();

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl.replace(/\/search\/?$/, '')}/discover`,
    );
    expect(request.request.params.get('type')).toBe('tv');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('genreId')).toBe('10765');
    request.flush(response);
  });

  it('omits genreId for popular titles', () => {
    service.discover('movie').subscribe();
    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl.replace(/\/search\/?$/, '')}/discover`,
    );
    expect(request.request.params.get('type')).toBe('movie');
    expect(request.request.params.get('page')).toBe('1');
    expect(request.request.params.has('genreId')).toBe(false);
    request.flush(response);
  });

  it('forwards HTTP errors to subscribers', () => {
    let receivedError: unknown;
    service.searchWithAi('Dune').subscribe({
      error: (error: unknown) => (receivedError = error),
    });

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl}/ai`,
    );
    request.flush('Backend unavailable', {
      status: 503,
      statusText: 'Service Unavailable',
    });

    expect(receivedError).toMatchObject({ status: 503 });
  });

  it('loads title details using media type, id, and region', () => {
    const details: TitleDetails = {
      id: 27205, media_type: 'movie', title: 'A Origem', original_title: 'Inception',
      overview: 'Uma ideia pode mudar tudo.', tagline: 'Sua mente é a cena do crime.',
      genres: [{ id: 1, name: 'Ficção científica' }], poster_path: '/poster.jpg',
      backdrop_path: '/backdrop.jpg', release_date: '2010-07-16', first_air_date: null,
      runtime_minutes: 148, episode_runtime_minutes: [], number_of_seasons: null,
      number_of_episodes: null, status: 'Released', vote_average: 8.4, vote_count: 1000,
      cast: [], watch_availability: null,
    };
    let result: TitleDetails | undefined;
    service.getTitleDetails('movie', 27205).subscribe((value) => (result = value));

    const request = httpTestingController.expectOne(
      (req) => req.url === `${environment.apiUrl.replace('/search', '/titles')}/movie/27205`,
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('region')).toBe('BR');
    request.flush(details);
    expect(result).toEqual(details);
  });
});
