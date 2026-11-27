import type { Movie } from "@/types/movie";
import axios from "axios";

const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_TOKEN}`,
    accept: "application/json",
  },
});

export type MoviesPage = {
  page: number;
  total_pages: number;
  results: Movie[];
};

export type Genre = {
  id: number;
  name: string;
};

export async function searchMovies(
  query: string,
  page: number,
  locale: string,
): Promise<MoviesPage> {
  const { data } = await tmdb.get<MoviesPage>("/search/movie", {
    params: { query, page, language: locale, include_adult: false },
  });
  return data;
}

type DiscoverOptions = {
  page: number;
  locale: string;
  genreId: number | null;
  minRating: number;
};

export async function discoverMovies({
  page,
  locale,
  genreId,
  minRating,
}: DiscoverOptions): Promise<MoviesPage> {
  const params: Record<string, string | number | boolean> = {
    page,
    language: locale,
    sort_by: "popularity.desc",
    "vote_count.gte": 50,
    include_adult: false,
  };

  if (genreId) params.with_genres = genreId;
  if (minRating > 0) params["vote_average.gte"] = minRating;

  const { data } = await tmdb.get<MoviesPage>("/discover/movie", { params });
  return data;
}

export async function getGenres(locale: string): Promise<Genre[]> {
  const [localized, english] = await Promise.all([
    tmdb.get<{ genres: Genre[] }>("/genre/movie/list", {
      params: { language: locale },
    }),
    tmdb.get<{ genres: Genre[] }>("/genre/movie/list", {
      params: { language: "en-US" },
    }),
  ]);

  const englishNames = new Map<number, string>(
    english.data.genres.map((g) => [g.id, g.name] as [number, string]),
  );

  return localized.data.genres.map((g) => ({
    id: g.id,
    name: g.name || englishNames.get(g.id) || "",
  }));
}