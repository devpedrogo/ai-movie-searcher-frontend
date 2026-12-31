import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MovieService } from './services/movie-service';
import { Genre, MediaType, TmdbMedia } from './models/movie-model';
import { finalize, Subscription } from 'rxjs';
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
export class App implements OnInit, OnDestroy {
  isLoading: boolean = false;
  hasSearched: boolean = false;
  mediaList: TmdbMedia[] = [];
  selectedMedia: TmdbMedia | null = null;
  selectedType: MediaType = 'movie';
  selectedGenreId: number | null = null;
  genres: Genre[] = [];
  genreError = '';
  isBrowseLoading = false;
  isLoadingMore = false;
  browseError = '';
  currentPage = 0;
  totalPages = 0;
  private browseRequest?: Subscription;
  private genresRequest?: Subscription;
  private searchRequest?: Subscription;

  constructor(
    private movieService: MovieService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadGenres();
    this.loadDiscover();
  }

  ngOnDestroy() {
    this.browseRequest?.unsubscribe();
    this.genresRequest?.unsubscribe();
    this.searchRequest?.unsubscribe();
  }

  selectType(type: MediaType) {
    if (this.selectedType === type) return;
    this.selectedType = type;
    this.selectedGenreId = null;
    this.loadGenres();
    this.loadDiscover();
  }

  selectGenre(genreId: number | null) {
    if (this.selectedGenreId === genreId) return;
    this.selectedGenreId = genreId;
    this.loadDiscover();
  }

  loadMore() {
    if (!this.isBrowseLoading && this.currentPage < this.totalPages) {
      this.loadDiscover(this.currentPage + 1, true);
    }
  }

  private loadGenres() {
    this.genresRequest?.unsubscribe();
    this.genreError = '';
    this.genresRequest = this.movieService.getGenres(this.selectedType).subscribe({
      next: (genres) => { this.genres = genres || []; },
      error: () => {
        this.genres = [];
        this.genreError = 'Não foi possível carregar os gêneros.';
      },
    });
  }

  private loadDiscover(page = 1, append = false) {
    this.browseRequest?.unsubscribe();
    this.browseError = '';
    this.isBrowseLoading = true;
    if (!append) {
      this.mediaList = [];
      this.currentPage = 0;
      this.totalPages = 0;
    } else {
      this.isLoadingMore = true;
    }
    this.browseRequest = this.movieService.discover(
      this.selectedType,
      page,
      this.selectedGenreId ?? undefined,
    ).pipe(finalize(() => {
      this.isBrowseLoading = false;
      this.isLoadingMore = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: (response) => {
        this.mediaList = append ? [...this.mediaList, ...(response?.results || [])] : (response?.results || []);
        this.currentPage = response?.page || page;
        this.totalPages = response?.total_pages || 0;
      },
      error: () => {
        this.browseError = 'Não foi possível carregar os títulos. Tente novamente.';
      },
    });
  }

  onSearch(query: string) {
    if (!query.trim()) return;

    this.searchRequest?.unsubscribe();
    this.isLoading = true;
    this.browseRequest?.unsubscribe();
    this.isBrowseLoading = false;
    this.hasSearched = true;
    this.mediaList = [];
    this.cdr.detectChanges(); // Força a exibição do spinner de imediato

    // Envia sempre para a rota unificada inteligente
    this.searchRequest = this.movieService.searchWithAi(query)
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

  returnToHome() {
    this.searchRequest?.unsubscribe();
    this.isLoading = false;
    this.hasSearched = false;
    this.loadDiscover();
  }

  openDetails(media: TmdbMedia) {
    this.selectedMedia = media;
  }

  closeDetails() {
    this.selectedMedia = null;
  }
}
