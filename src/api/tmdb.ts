import axios from "axios";
import type { MoviesResponse } from "@/types/movie";

const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_TOKEN}`,
    accept: "application/json",
  },
});

export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
export const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w780";

const fetchMovies = async (
  path: string,
  page: number,
  language: string,
): Promise<MoviesResponse> => {
  const res = await tmdb.get<MoviesResponse>(path, {
    params: { page, language },
  });
  return res.data;
};

export const getTrendingMovies = (page = 1, language = "en-US") =>
  fetchMovies("/trending/movie/week", page, language);

export const getPopularMovies = (page = 1, language = "en-US") =>
  fetchMovies("/movie/popular", page, language);

export const getTopRatedMovies = (page = 1, language = "en-US") =>
  fetchMovies("/movie/top_rated", page, language);