import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TmdbMedia, TitleDetails } from '../../models/movie-model';
import { MovieService } from '../../services/movie-service';
import { TitleDetailsModal } from './title-details-modal';

describe('TitleDetailsModal', () => {
  let fixture: ComponentFixture<TitleDetailsModal>;
  let movieService: { getTitleDetails: ReturnType<typeof vi.fn> };
  let originalBodyOverflow: string;
  const media: TmdbMedia = {
    id: 27205, media_type: 'movie', overview: '', poster_path: null,
    vote_average: 8.4, displayTitle: 'A Origem', displayDate: '2010-07-16',
  };
  const details: TitleDetails = {
    id: 27205, media_type: 'movie', title: 'A Origem', original_title: 'Inception',
    overview: 'Uma ideia pode mudar tudo.', tagline: 'Sua mente é a cena do crime.',
    genres: [{ id: 1, name: 'Ficção científica' }], poster_path: '/poster.jpg',
    backdrop_path: '/backdrop.jpg', release_date: '2010-07-16', first_air_date: null,
    runtime_minutes: 148, episode_runtime_minutes: [], number_of_seasons: null,
    number_of_episodes: null, status: 'Released', vote_average: 8.4, vote_count: 1000,
    cast: [{ id: 2, name: 'Leonardo DiCaprio', character: 'Cobb', profile_path: null }],
    watch_availability: {
      region: 'BR', source: 'JustWatch', link: 'https://example.com',
      subscription: [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/netflix.jpg', display_priority: 1 }],
      free: [], ads: [], rent: [], buy: [],
    },
  };

  beforeEach(async () => {
    originalBodyOverflow = document.body.style.overflow;
    movieService = { getTitleDetails: vi.fn().mockReturnValue(of(details)) };
    await TestBed.configureTestingModule({
      imports: [TitleDetailsModal],
      providers: [{ provide: MovieService, useValue: movieService }],
    }).compileComponents();
    fixture = TestBed.createComponent(TitleDetailsModal);
    fixture.componentRef.setInput('media', media);
    fixture.detectChanges();
  });

  it('requests and renders title details, cast, and streaming providers', () => {
    expect(movieService.getTitleDetails).toHaveBeenCalledWith('movie', 27205);
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.overview-section')?.textContent).toContain(details.overview);
    expect(element.querySelector('.genres')?.textContent).toContain('Ficção científica');
    expect(element.querySelector('.cast-list')?.textContent).toContain('Leonardo DiCaprio');
    expect(element.querySelector('.provider-list')?.textContent).toContain('Netflix');
  });

  it('notifies Angular when an asynchronous response finishes', () => {
    const response = new Subject<TitleDetails>();
    movieService.getTitleDetails.mockReturnValue(response);
    const markForCheck = vi.spyOn(fixture.componentInstance['changeDetector'], 'markForCheck');
    fixture.componentRef.setInput('media', { ...media, id: media.id + 1 });
    fixture.detectChanges();

    response.next(details);
    response.complete();
    fixture.detectChanges();

    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.componentInstance.details).toEqual(details);
    expect(markForCheck).toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).querySelector('.state-panel')).toBeNull();
  });

  it('shows an error state and can retry the request', () => {
    movieService.getTitleDetails.mockReset().mockReturnValue(
      throwError(() => new Error('offline')),
    );
    fixture.componentRef.setInput('media', { ...media, id: media.id + 1 });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Não foi possível carregar os detalhes.');

    movieService.getTitleDetails.mockReturnValue(of(details));
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.retry-button')!.click();
    fixture.detectChanges(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('.hero h2')?.textContent?.trim()).toBe('A Origem');
  });

  it('emits close when Escape is pressed', () => {
    const closeSpy = vi.spyOn(fixture.componentInstance.close, 'emit');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalled();
  });

  it('locks page scrolling while open and restores it when destroyed', () => {
    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();

    expect(document.body.style.overflow).toBe(originalBodyOverflow);
  });
});
