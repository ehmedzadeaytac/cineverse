export type WatchStatus = "planned" | "watching";

export type WatchlistItem = {
  id: number;
  userId: number;
  movieId: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  genres: string[];
  status: WatchStatus;
  addedAt: number;
};

export type WatchedItem = {
  id: number;
  userId: number;
  movieId: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  genres: string[];
  watchedAt: number;
};

export type Review = {
  id: number;
  userId: number;
  userName: string;
  movieId: number;
  movieTitle: string;
  rating: number;
  comment: string;
  createdAt: number;
  updatedAt: number;
};
