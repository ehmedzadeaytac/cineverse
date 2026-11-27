import type { Movie } from "@/types/movie";
import { getDatabase } from "./database";

const MAX_RECENT = 20;

type RecentRow = {
  movie_id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
};

// Cədvəl dəyişəndə xəbər almaq istəyən ekranlar
const listeners = new Set<() => void>();

export function subscribeRecent(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function notifyRecentChanged() {
  listeners.forEach((listener) => listener());
}

export async function addRecentMovie(
  userId: number,
  movie: Movie,
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `
    INSERT INTO recent_movies (user_id, movie_id, title, poster_path, vote_average, viewed_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, movie_id) DO UPDATE SET
      title = excluded.title,
      poster_path = excluded.poster_path,
      vote_average = excluded.vote_average,
      viewed_at = excluded.viewed_at
    `,
    [
      userId,
      movie.id,
      movie.title,
      movie.poster_path,
      movie.vote_average,
      Date.now(),
    ],
  );

  await db.runAsync(
    `
    DELETE FROM recent_movies
    WHERE user_id = ?
      AND movie_id NOT IN (
        SELECT movie_id FROM recent_movies
        WHERE user_id = ?
        ORDER BY viewed_at DESC
        LIMIT ?
      )
    `,
    [userId, userId, MAX_RECENT],
  );

  notifyRecentChanged();
}

export async function getRecentMovies(
  userId: number,
  limit = 10,
): Promise<Movie[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<RecentRow>(
    `
    SELECT movie_id, title, poster_path, vote_average
    FROM recent_movies
    WHERE user_id = ?
    ORDER BY viewed_at DESC
    LIMIT ?
    `,
    [userId, limit],
  );

  return rows.map((row) => ({
    id: row.movie_id,
    title: row.title,
    overview: "",
    poster_path: row.poster_path,
    backdrop_path: null,
    vote_average: row.vote_average,
    release_date: "",
    genre_ids: [],
  }));
}

export async function clearRecentMovies(userId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM recent_movies WHERE user_id = ?", [userId]);
  notifyRecentChanged();
}