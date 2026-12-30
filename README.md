# Moodreel

Movie and show picks based on your taste and tonight's mood. Plain HTML, CSS and JavaScript, no build step.

## Recommendation behavior

Recommendations combine TMDB rating with a small boost for genres the viewer likes, then use vote count as a tie-breaker. Results are deduplicated, previously hidden titles are filtered, and the ordering is deterministic. The short-runtime option applies to movie runtime or individual TV episode runtime.

## Demo mode
Double-click index.html and leave the API key empty. It uses a small built-in list with placeholder ratings, and no posters or reviews.

## Run with live data
1. Get a free API key at https://www.themoviedb.org/settings/api
2. Run `python -m http.server` in this folder and open http://localhost:8000
3. Paste the key on the sign-up screen.

## Publish
Push to GitHub, then enable Settings > Pages > Deploy from a branch > main.

Preferences are stored in the visitor's browser. The TMDB key stays in memory for the current session and is not saved to browser storage. Never commit your key.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Automated tests

The offline recommendation dataset and deterministic ranking helper have regression tests that run with Node.js 20 and use only built-in modules:

```bash
node --test tests/*.test.mjs
```

GitHub Actions runs the same command on pushes to `main` and pull requests. These tests cover demo-mode filtering, recommendation scoring, duplicate removal, hidden-title filtering, result limits, and detail payload shape; they do not replace browser testing of the full interface or live TMDB requests.
