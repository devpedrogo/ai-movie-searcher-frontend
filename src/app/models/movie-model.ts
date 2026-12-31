export interface TmdbMedia {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  media_type: string;
  overview: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  displayTitle: string;
  displayDate: string;
}

export interface TmdbSearchResponse {
  page: number;
  results: TmdbMedia[];
  total_pages: number;
  total_results: number;
}

export interface TitleGenre {
  id: number;
  name: string;
}

export type MediaType = 'movie' | 'tv';

export type Genre = TitleGenre;

export interface TitleCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
}

export interface WatchAvailability {
  region: string;
  source: string;
  link: string;
  subscription: WatchProvider[];
  free: WatchProvider[];
  ads: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}

export interface TitleDetails {
  id: number;
  media_type: string;
  title: string | null;
  original_title: string | null;
  overview: string | null;
  tagline: string | null;
  genres: TitleGenre[];
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  first_air_date: string | null;
  runtime_minutes: number | null;
  episode_runtime_minutes: number[];
  number_of_seasons: number | null;
  number_of_episodes: number | null;
  status: string | null;
  vote_average: number | null;
  vote_count: number | null;
  cast: TitleCastMember[];
  watch_availability: WatchAvailability | null;
}
