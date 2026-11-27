import {
  createReview,
  createWatchedItem,
  createWatchlistItem,
  fetchUserReviews,
  fetchUserRow,
  fetchWatched,
  fetchWatchlist,
  patchAvatar,
  patchReview,
  patchWatchlistStatus,
  removeReview,
  removeWatchedItem,
  removeWatchlistItem,
} from "@/api/library";
import { useAuth } from "@/context/AuthContext";
import type { Review, WatchedItem, WatchlistItem } from "@/types/library";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type MovieSummary = {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
};

type SaveReviewInput = {
  movieId: number;
  movieTitle: string;
  rating: number;
  comment: string;
  existing?: Review;
};

type LibraryContextValue = {
  watchlist: WatchlistItem[];
  watched: WatchedItem[];
  myReviews: Review[];
  avatar: string | null;
  loading: boolean;
  error: boolean;
  reload: () => Promise<void>;
  isInWatchlist: (movieId: number) => boolean;
  isWatched: (movieId: number) => boolean;
  toggleWatchlist: (movie: MovieSummary, genres: string[]) => Promise<void>;
  cycleStatus: (item: WatchlistItem) => Promise<void>;
  removeFromWatchlist: (item: WatchlistItem) => Promise<void>;
  toggleWatched: (movie: MovieSummary, genres: string[]) => Promise<void>;
  removeFromWatched: (item: WatchedItem) => Promise<void>;
  saveReview: (input: SaveReviewInput) => Promise<Review>;
  deleteReview: (review: Review) => Promise<void>;
  changeAvatar: (avatar: string) => Promise<void>;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watched, setWatched] = useState<WatchedItem[]>([]);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const busy = useRef(new Set<string>());

  const reload = useCallback(async () => {
    if (userId === undefined) return;

    setLoading(true);
    setError(false);

    try {
      const [wl, wd, rv, row] = await Promise.all([
        fetchWatchlist(userId),
        fetchWatched(userId),
        fetchUserReviews(userId),
        fetchUserRow(userId),
      ]);

      setWatchlist(wl);
      setWatched(wd);
      setMyReviews(rv);
      setAvatar(row.avatar ?? null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId === undefined) {
      setWatchlist([]);
      setWatched([]);
      setMyReviews([]);
      setAvatar(null);
      setError(false);
      return;
    }

    reload();
  }, [userId, reload]);

  const isInWatchlist = useCallback(
    (movieId: number) => watchlist.some((item) => item.movieId === movieId),
    [watchlist],
  );

  const isWatched = useCallback(
    (movieId: number) => watched.some((item) => item.movieId === movieId),
    [watched],
  );

  const removeFromWatchlist = useCallback(async (item: WatchlistItem) => {
  
    setWatchlist((prev) => prev.filter((w) => w.id !== item.id));

    try {
      await removeWatchlistItem(item.id);
    } catch (e) {
      setWatchlist((prev) => [item, ...prev]);
      throw e;
    }
  }, []);

  const toggleWatchlist = useCallback(
    async (movie: MovieSummary, genres: string[]) => {
      if (userId === undefined) return;

      const key = `watchlist-${movie.id}`;
      if (busy.current.has(key)) return;
      busy.current.add(key);

      try {
        const existing = watchlist.find((w) => w.movieId === movie.id);

        if (existing) {
          await removeFromWatchlist(existing);
        } else {
          const created = await createWatchlistItem({
            userId,
            movieId: movie.id,
            title: movie.title,
            poster_path: movie.poster_path,
            vote_average: movie.vote_average,
            genres,
            status: "planned",
            addedAt: Date.now(),
          });

          setWatchlist((prev) => [created, ...prev]);
        }
      } finally {
        busy.current.delete(key);
      }
    },
    [userId, watchlist, removeFromWatchlist],
  );

  const cycleStatus = useCallback(async (item: WatchlistItem) => {
    const next = item.status === "planned" ? "watching" : "planned";

    setWatchlist((prev) =>
      prev.map((w) => (w.id === item.id ? { ...w, status: next } : w)),
    );

    try {
      await patchWatchlistStatus(item.id, next);
    } catch (e) {
      setWatchlist((prev) =>
        prev.map((w) => (w.id === item.id ? { ...w, status: item.status } : w)),
      );
      throw e;
    }
  }, []);

  const removeFromWatched = useCallback(async (item: WatchedItem) => {
    setWatched((prev) => prev.filter((w) => w.id !== item.id));

    try {
      await removeWatchedItem(item.id);
    } catch (e) {
      setWatched((prev) => [item, ...prev]);
      throw e;
    }
  }, []);

  const toggleWatched = useCallback(
    async (movie: MovieSummary, genres: string[]) => {
      if (userId === undefined) return;

      const key = `watched-${movie.id}`;
      if (busy.current.has(key)) return;
      busy.current.add(key);

      try {
        const existing = watched.find((w) => w.movieId === movie.id);

        if (existing) {
          await removeFromWatched(existing);
          return;
        }

        const created = await createWatchedItem({
          userId,
          movieId: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          vote_average: movie.vote_average,
          genres,
          watchedAt: Date.now(),
        });

        setWatched((prev) => [created, ...prev]);

        const inList = watchlist.find((w) => w.movieId === movie.id);

        if (inList) {
          try {
            await removeWatchlistItem(inList.id);
            setWatchlist((prev) => prev.filter((w) => w.id !== inList.id));
          } catch {
          }
        }
      } finally {
        busy.current.delete(key);
      }
    },
    [userId, watched, watchlist, removeFromWatched],
  );

  const saveReview = useCallback(
    async (input: SaveReviewInput): Promise<Review> => {
      if (userId === undefined || !user) {
        throw new Error("NO_USER");
      }

      const now = Date.now();

      if (input.existing) {
        const updated: Review = {
          ...input.existing,
          rating: input.rating,
          comment: input.comment,
          updatedAt: now,
        };

        await patchReview(updated.id, {
          rating: updated.rating,
          comment: updated.comment,
          updatedAt: now,
        });

        setMyReviews((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r)),
        );

        return updated;
      }

      const created = await createReview({
        userId,
        userName: user.name,
        movieId: input.movieId,
        movieTitle: input.movieTitle,
        rating: input.rating,
        comment: input.comment,
        createdAt: now,
        updatedAt: now,
      });

      setMyReviews((prev) => [created, ...prev]);
      return created;
    },
    [userId, user],
  );

  const deleteReview = useCallback(async (review: Review) => {
    await removeReview(review.id);
    setMyReviews((prev) => prev.filter((r) => r.id !== review.id));
  }, []);

  const changeAvatar = useCallback(
    async (value: string) => {
      if (userId === undefined) return;

      await patchAvatar(userId, value);
      setAvatar(value);
    },
    [userId],
  );

  const value = useMemo<LibraryContextValue>(
    () => ({
      watchlist,
      watched,
      myReviews,
      avatar,
      loading,
      error,
      reload,
      isInWatchlist,
      isWatched,
      toggleWatchlist,
      cycleStatus,
      removeFromWatchlist,
      toggleWatched,
      removeFromWatched,
      saveReview,
      deleteReview,
      changeAvatar,
    }),
    [
      watchlist,
      watched,
      myReviews,
      avatar,
      loading,
      error,
      reload,
      isInWatchlist,
      isWatched,
      toggleWatchlist,
      cycleStatus,
      removeFromWatchlist,
      toggleWatched,
      removeFromWatched,
      saveReview,
      deleteReview,
      changeAvatar,
    ],
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);

  if (!context) {
    throw new Error("useLibrary must be used inside LibraryProvider");
  }

  return context;
}
