import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from './services/movie-service';
import { TmdbMedia } from './models/movie-model';

// Componentes do Angular Material
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSlideToggleModule,
    MatChipsModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  searchQuery: string = '';
  isAiSearch: boolean = true; // Busca assistida por IA por padrão
  isLoading: boolean = false;
  mediaList: TmdbMedia[] = [];

  constructor(private movieService: MovieService) {}

  onSearch() {
    if (!this.searchQuery.trim()) return;

    this.isLoading = true;
    this.mediaList = [];

    if (this.isAiSearch) {
      this.movieService.searchWithAi(this.searchQuery).subscribe({
        next: (res) => {
          this.mediaList = res.results;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erro na busca por IA:', err);
          this.isLoading = false;
        }
      });
    } else {
      this.movieService.searchNormal(this.searchQuery).subscribe({
        next: (res) => {
          this.mediaList = res.results;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erro na busca normal:', err);
          this.isLoading = false;
        }
      });
    }
  }

  getPosterUrl(path: string | null): string {
    return path 
      ? `https://image.tmdb.org/t/p/w500${path}` 
      : 'https://via.placeholder.com/500x750?text=Sem+Imagem';
  }
}