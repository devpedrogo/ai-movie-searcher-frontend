import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Genre, MediaType, TitleDetails, TmdbSearchResponse } from '../models/movie-model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiUrl = environment.apiUrl;
  private apiBaseUrl = environment.apiUrl.replace(/\/search\/?$/, '');
  private titlesApiUrl = environment.apiUrl.replace(/\/search\/?$/, '/titles');

  constructor(private http: HttpClient) {}

  // Busca Normal (direta no TMDB)
  searchNormal(query: string, year?: string): Observable<TmdbSearchResponse> {
    let params = new HttpParams().set('query', query);
    if (year) {
      params = params.set('year', year);
    }
    return this.http.get<TmdbSearchResponse>(`${this.apiUrl}/normal`, { params });
  }

  // Busca Inteligente (Assistida por IA)
  searchWithAi(prompt: string): Observable<TmdbSearchResponse> {
    const params = new HttpParams().set('prompt', prompt);
    return this.http.get<TmdbSearchResponse>(`${this.apiUrl}/ai`, { params });
  }

  getGenres(type: MediaType): Observable<Genre[]> {
    const params = new HttpParams().set('type', type);
    return this.http.get<Genre[]>(`${this.apiBaseUrl}/genres`, { params });
  }

  discover(type: MediaType, page = 1, genreId?: number): Observable<TmdbSearchResponse> {
    let params = new HttpParams().set('type', type).set('page', page);
    if (genreId !== undefined) params = params.set('genreId', genreId);
    return this.http.get<TmdbSearchResponse>(`${this.apiBaseUrl}/discover`, { params });
  }

  getTitleDetails(type: string, id: number, region = 'BR'): Observable<TitleDetails> {
    const params = new HttpParams().set('region', region);
    return this.http.get<TitleDetails>(`${this.titlesApiUrl}/${encodeURIComponent(type)}/${id}`, { params });
  }
}
