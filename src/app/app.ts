import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovieService } from './services/movie-service';
import { TmdbMedia } from './models/movie-model';
import { finalize } from 'rxjs';
import { LoadingIndicator } from './components/loading-indicator/loading-indicator';
import { MediaResults } from './components/media-results/media-results';
import { SearchBar } from './components/search-bar/search-bar';
import { TitleDetailsModal } from './components/title-details-modal/title-details-modal';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, LoadingIndicator, MediaResults, SearchBar, TitleDetailsModal],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isLoading: boolean = false;
  hasSearched: boolean = false;
  mediaList: TmdbMedia[] = [];
  selectedMedia: TmdbMedia | null = null;

  constructor(
    private movieService: MovieService,
    private cdr: ChangeDetectorRef
  ) {}

  onSearch(query: string) {
    if (!query.trim()) return;

    this.isLoading = true;
    this.hasSearched = true;
    this.mediaList = [];
    this.cdr.detectChanges(); // Força a exibição do spinner de imediato

    // Envia sempre para a rota unificada inteligente
    this.movieService.searchWithAi(query)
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

  openDetails(media: TmdbMedia) {
    this.selectedMedia = media;
  }

  closeDetails() {
    this.selectedMedia = null;
  }
}
