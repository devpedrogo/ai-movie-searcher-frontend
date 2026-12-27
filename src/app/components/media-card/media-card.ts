import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TmdbMedia } from '../../models/movie-model';

@Component({
  selector: 'app-media-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './media-card.html',
  styleUrl: './media-card.scss',
})
export class MediaCard {
  @Input() item!: TmdbMedia;
  @Output() select = new EventEmitter<TmdbMedia>();

  getPosterUrl(path: string | null): string {
    return path
      ? `https://image.tmdb.org/t/p/w500${path}`
      : 'https://via.placeholder.com/500x750/1e1e2f/ffffff?text=Sem+Poster';
  }
}
