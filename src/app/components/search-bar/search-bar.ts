import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule, MatIconModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss',
})
export class SearchBar {
  @Input() searched = false;
  @Input() disabled = false;
  @Output() search = new EventEmitter<string>();

  query = '';

  submitSearch(): void {
    if (!this.disabled && this.query.trim()) {
      this.search.emit(this.query);
    }
  }
}
