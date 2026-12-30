# Moodreel regression checklist

The app is a static HTML/CSS/JavaScript project with no build step. Run it from this directory with `python -m http.server 8000` and open `http://localhost:8000`.

## First visit and preferences
- [ ] Open the app with an empty browser profile; the preference form appears.
- [ ] Saving without a name, a liked genre, or a language shows validation feedback.
- [ ] Save a name, at least one liked genre, one language, and an optional avoided genre.
- [ ] Reload the page; the saved profile is restored.
- [ ] Choose **Edit my taste** and verify the saved values are prefilled.
- [ ] Use demo mode with the API key left blank; no network API key is required.

## Discovery
- [ ] Each mood opens a results view.
- [ ] Switching between Movies and Shows changes the result type.
- [ ] Choosing a language returns only titles in that language in demo mode.
- [ ] Select Shows and the short-runtime option; only episodes at or below two hours should be returned in demo and live modes.
- [ ] Avoided genres do not appear in the results.
- [ ] Selecting **Don’t suggest this again** removes the title from the current grid and subsequent recommendations.
- [ ] Switch moods quickly while a live request is pending; an older response must not replace the newer view.
- [ ] Configure multiple languages and simulate one language request failing; results from the successful languages should still render.

## Details dialog
- [ ] Open a result and verify the dialog displays title, year/rating, overview, streaming availability, and reviews where available.
- [ ] Close the dialog while a request is pending; the late response must not reopen or repopulate it.
- [ ] Open a second title before the first title finishes loading; only the second title's details should appear.
- [ ] Missing reviews or streaming providers should show the empty-state message rather than crash.

## Live API failure handling
- [ ] Try an invalid TMDB key and verify the app explains how to correct it.
- [ ] Simulate an offline connection and verify a readable error is shown.
- [ ] Verify a slow request times out with a useful message.
- [ ] Verify rate limiting (HTTP 429) is explained without exposing raw stack traces.

## Accessibility and responsive layout
- [ ] Navigate buttons and inputs using Tab and Shift+Tab.
- [ ] Use a screen reader to confirm the name and API-key inputs have meaningful accessible names.
- [ ] Confirm focus indicators remain visible.
- [ ] Use the app at a narrow mobile viewport; preference chips and result cards should wrap without horizontal scrolling.
- [ ] Poster images have meaningful alternative text.
- [ ] A result without a poster displays a readable placeholder instead of an empty image area.
- [ ] A poster URL that fails to load is replaced by the same accessible placeholder.
