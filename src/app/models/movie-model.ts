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