import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { TmdbSearchResponse } from '../models/movie-model';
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
});
