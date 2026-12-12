import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TmdbSearchResponse } from '../models/movie-model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiUrl = environment.apiUrl;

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