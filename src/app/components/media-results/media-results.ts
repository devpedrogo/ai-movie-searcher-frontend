import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TmdbMedia } from '../../models/movie-model';
import { MediaCard } from '../media-card/media-card';

@Component({
  selector: 'app-media-results',
  standalone: true,
  imports: [CommonModule, MatIconModule, MediaCard],
  templateUrl: './media-results.html',
  styleUrl: './media-results.scss',
})
export class MediaResults {
  @Input() mediaList: TmdbMedia[] = [];
  @Input() hasSearched = false;
  @Output() selectMedia = new EventEmitter<TmdbMedia>();
}
