import type { MovieDetails } from "@/types/movieDetails";
import axios from "axios";

const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_TOKEN}`,
    accept: "application/json",
  },
});

export async function getMovieDetails(
  id: number,
  locale: string,
): Promise<MovieDetails> {
  const { data } = await tmdb.get<MovieDetails>(`/movie/${id}`, {
    params: {
      language: locale,
      append_to_response: "credits,videos",
      include_video_language: `en,null,${locale.slice(0, 2)}`,
    },
  });

  // Seçilmiş dildə təsvir yoxdursa, ingilis variantını götür
  if (!data.overview) {
    try {
      const { data: english } = await tmdb.get<MovieDetails>(`/movie/${id}`, {
        params: { language: "en-US" },
      });
      data.overview = english.overview ?? "";
    } catch {
      // ingilis variantı da alınmadısa, təsvir boş qalır
    }
  }

  return data;
}