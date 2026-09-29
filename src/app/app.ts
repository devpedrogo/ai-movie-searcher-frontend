import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from './services/movie-service';
import { TmdbMedia } from './models/movie-model';

import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  searchQuery: string = '';
  isLoading: boolean = false;
  hasSearched: boolean = false;
  mediaList: TmdbMedia[] = [];

  constructor(
    private movieService: MovieService,
    private cdr: ChangeDetectorRef
  ) {}

  onSearch() {
    if (!this.searchQuery.trim()) return;

    this.isLoading = true;
    this.hasSearched = true;
    this.mediaList = [];
    this.cdr.detectChanges(); // Força a exibição do spinner de imediato

    // Envia sempre para a rota unificada inteligente
    this.movieService.searchWithAi(this.searchQuery)
    .pipe(
      finalize(() => {
        this.isLoading = false; // Garante que o spinner NUNCA fica infinito
        this.cdr.detectChanges(); // Força a remoção do spinner e renderização dos cards
      })
    )
    .subscribe({
      next: (res) => {
        this.mediaList = res?.results || [];
      },
      error: (err) => {
        console.error('Erro na chamada HTTP:', err);
        alert('Erro ao conectar com o servidor backend. Verifique o console.');
      }
    });
  }

  getPosterUrl(path: string | null): string {
    return path 
      ? `https://image.tmdb.org/t/p/w500${path}` 
      : 'https://via.placeholder.com/500x750/1e1e2f/ffffff?text=Sem+Poster';
  }
}