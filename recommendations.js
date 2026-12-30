(function attachRecommendations(root) {
  function score(film, likedGenreIds) {
    const parsedRating = Number(film.vote_average);
    const rating = Number.isFinite(parsedRating) ? parsedRating : 0;
    const genres = Array.isArray(film.genre_ids) ? film.genre_ids : [];
    return rating + 1.5 * genres.filter(id => likedGenreIds.includes(id)).length;
  }

  function rank(films, likedGenreIds = [], hiddenIds = [], type = "movie", limit = 12) {
    const unique = new Map();
    for (const film of films || []) {
      if (film && film.id !== undefined && film.id !== null) unique.set(film.id, film);
    }
    const hidden = new Set(hiddenIds);
    return [...unique.values()]
      .filter(film => !hidden.has(type + film.id))
      .sort((a, b) =>
        score(b, likedGenreIds) - score(a, likedGenreIds) ||
        (Number.isFinite(Number(b.vote_count)) ? Number(b.vote_count) : 0) -
        (Number.isFinite(Number(a.vote_count)) ? Number(a.vote_count) : 0)
      )
      .slice(0, Math.max(0, limit));
  }

  root.MoodreelRecommendations = { score, rank };
})(window);
