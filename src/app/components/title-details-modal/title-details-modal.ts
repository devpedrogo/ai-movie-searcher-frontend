import { CommonModule, DOCUMENT } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { finalize } from 'rxjs';
import { TmdbMedia, TitleDetails, WatchProvider } from '../../models/movie-model';
import { MovieService } from '../../services/movie-service';

@Component({
  selector: 'app-title-details-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './title-details-modal.html',
  styleUrl: './title-details-modal.scss',
})
export class TitleDetailsModal implements OnChanges, OnInit, OnDestroy {
  @Input({ required: true }) media!: TmdbMedia;
  @Output() close = new EventEmitter<void>();

  details: TitleDetails | null = null;
  loading = true;
  failed = false;
  private readonly document = inject(DOCUMENT);
  private originalBodyOverflow = '';

  constructor(
    private movieService: MovieService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.originalBodyOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = this.originalBodyOverflow;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['media'] && this.media) this.loadDetails();
  }

  @HostListener('document:keydown.escape') onEscape(): void { this.close.emit(); }

  loadDetails(): void {
    this.loading = true;
    this.failed = false;
    this.movieService.getTitleDetails(this.media.media_type, this.media.id)
      .pipe(finalize(() => {
        this.loading = false;
        this.changeDetector.markForCheck();
      }))
      .subscribe({
        next: (details) => {
          this.details = details;
          this.changeDetector.markForCheck();
        },
        error: () => {
          this.failed = true;
          this.changeDetector.markForCheck();
        },
      });
  }

  image(path: string | null, size = 'w500'): string | null {
    return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
  }

  providers(providers: WatchProvider[] | undefined): WatchProvider[] {
    return [...(providers ?? [])].sort((a, b) => a.display_priority - b.display_priority);
  }

  get releaseYear(): string | null {
    const date = this.details?.release_date || this.details?.first_air_date;
    return date ? date.slice(0, 4) : null;
  }
}
