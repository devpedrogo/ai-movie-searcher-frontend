import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TmdbSearchResponse } from '../models/movie-model';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiUrl = 'http://localhost:8080/api/search';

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
}