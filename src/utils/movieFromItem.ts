import type { Movie } from "@/types/movie";

type ItemLike = {
  movieId: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
};

export function movieFromItem(item: ItemLike): Movie {
  return {
    id: item.movieId,
    title: item.title,
    overview: "",
    poster_path: item.poster_path,
    backdrop_path: null,
    vote_average: item.vote_average,
    release_date: "",
    genre_ids: [],
  };
}
