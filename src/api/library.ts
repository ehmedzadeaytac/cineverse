import type {
  Review,
  WatchedItem,
  WatchlistItem,
  WatchStatus,
} from "@/types/library";
import axios from "axios";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 8000,
});

// ---------- Users (avatar) ----------

type UserRow = {
  id: number;
  avatar?: string | null;
};

export async function fetchUserRow(userId: number): Promise<UserRow> {
  const { data } = await api.get<UserRow>(`/users/${userId}`);
  return data;
}

export async function patchAvatar(
  userId: number,
  avatar: string | null,
): Promise<void> {
  await api.patch(`/users/${userId}`, { avatar });
}

// ---------- Watchlist ----------

export async function fetchWatchlist(userId: number): Promise<WatchlistItem[]> {
  const { data } = await api.get<WatchlistItem[]>("/watchlist", {
    params: { userId, _sort: "addedAt", _order: "desc" },
  });
  return data;
}

export async function createWatchlistItem(
  item: Omit<WatchlistItem, "id">,
): Promise<WatchlistItem> {
  const { data } = await api.post<WatchlistItem>("/watchlist", item);
  return data;
}

export async function patchWatchlistStatus(
  id: number,
  status: WatchStatus,
): Promise<void> {
  await api.patch(`/watchlist/${id}`, { status });
}

export async function removeWatchlistItem(id: number): Promise<void> {
  await api.delete(`/watchlist/${id}`);
}

// ---------- Watched ----------

export async function fetchWatched(userId: number): Promise<WatchedItem[]> {
  const { data } = await api.get<WatchedItem[]>("/watched", {
    params: { userId, _sort: "watchedAt", _order: "desc" },
  });
  return data;
}

export async function createWatchedItem(
  item: Omit<WatchedItem, "id">,
): Promise<WatchedItem> {
  const { data } = await api.post<WatchedItem>("/watched", item);
  return data;
}

export async function removeWatchedItem(id: number): Promise<void> {
  await api.delete(`/watched/${id}`);
}

// ---------- Reviews ----------

export async function fetchUserReviews(userId: number): Promise<Review[]> {
  const { data } = await api.get<Review[]>("/reviews", {
    params: { userId, _sort: "updatedAt", _order: "desc" },
  });
  return data;
}

export async function fetchMovieReviews(movieId: number): Promise<Review[]> {
  const { data } = await api.get<Review[]>("/reviews", {
    params: { movieId, _sort: "updatedAt", _order: "desc" },
  });
  return data;
}

export async function createReview(
  review: Omit<Review, "id">,
): Promise<Review> {
  const { data } = await api.post<Review>("/reviews", review);
  return data;
}

export async function patchReview(
  id: number,
  changes: Pick<Review, "rating" | "comment" | "updatedAt">,
): Promise<void> {
  await api.patch(`/reviews/${id}`, changes);
}

export async function removeReview(id: number): Promise<void> {
  await api.delete(`/reviews/${id}`);
}
