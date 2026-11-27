import type { Movie, MoviesResponse } from "@/types/movie";
import { useCallback, useEffect, useState } from "react";

type Fetcher = (page: number) => Promise<MoviesResponse>;

export function usePaginatedMovies(fetcher: Fetcher) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Siyahını 1-ci səhifədən yenidən yükləyir (məzmun görünməyə davam edir)
  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await fetcher(1);
      setMovies(data.results);
      setPage(1);
      setTotalPages(data.total_pages);
    } catch (e: any) {
      setError(e?.message ?? "Error");
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  // Tam yükləmə: əvvəl loading göstərir
  const reload = useCallback(async () => {
    setLoading(true);
    await refresh();
  }, [refresh]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Növbəti səhifəni əlavə edir
  const loadMore = useCallback(async () => {
    if (loading || loadingMore || page >= totalPages) return;

    setLoadingMore(true);

    try {
      const data = await fetcher(page + 1);

      setMovies((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        return [...prev, ...data.results.filter((m) => !ids.has(m.id))];
      });
      setPage(page + 1);
    } catch (e) {
      console.warn("Could not load more movies", e);
    } finally {
      setLoadingMore(false);
    }
  }, [fetcher, loading, loadingMore, page, totalPages]);

  return { movies, loading, loadingMore, error, refresh, reload, loadMore };
}