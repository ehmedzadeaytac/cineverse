import { addRecentMovie } from "@/database/recentRepository";
import type { Movie } from "@/types/movie";
import { router } from "expo-router";

export function openMovieDetails(movie: Movie, userId?: number) {
  if (userId !== undefined) {
    addRecentMovie(userId, movie).catch((error) =>
      console.warn("Could not save recent movie", error),
    );
  }

  router.push({
    pathname: "/movie/[id]",
    params: { id: String(movie.id) },
  });
}