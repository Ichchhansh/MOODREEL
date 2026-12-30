const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w342";
const REGION = "IN"; // country used for "where to watch"
const app = document.getElementById("app");
const dialog = document.getElementById("detail");
const editBtn = document.getElementById("edit");

// genre ids: [movie, tv]
const GENRES = { Action:[28,10759], Comedy:[35,35], Drama:[18,18], Crime:[80,80], Mystery:[9648,9648],
  "Sci-fi":[878,10765], Animation:[16,16], Family:[10751,10751], Romance:[10749,null], Thriller:[53,null], Horror:[27,null] };
const MOODS = { "I want to laugh":["Comedy"], "Keep me on edge":["Thriller","Crime","Mystery"],
  "Make me feel something":["Drama","Romance"], "Bend my mind":["Sci-fi","Mystery"],
  "Big and loud":["Action"], "Something cosy":["Family","Animation"], "Scare me":["Horror"] };
const LANGS = { English:"en", Hindi:"hi", Tamil:"ta", Telugu:"te", Korean:"ko", Japanese:"ja", Spanish:"es" };

let user = null;
let resultsRequestId = 0;
let detailRequestId = 0;
let activeSearchController = null;
try {
  const stored = JSON.parse(localStorage.getItem("moodreel"));
  if (stored && typeof stored === "object" && !Array.isArray(stored)) {
    // Migrate older profiles by removing any previously persisted API key.
    if (typeof stored.key === "string") {
      const { key, ...safePreferences } = stored;
      localStorage.setItem("moodreel", JSON.stringify(safePreferences));
    }
    user = {
      name: typeof stored.name === "string" ? stored.name : "",
      key: typeof stored.key === "string" ? stored.key : "",
      likes: Array.isArray(stored.likes) ? stored.likes.filter(x => typeof x === "string" && GENRES[x]) : [],
      avoid: Array.isArray(stored.avoid) ? stored.avoid.filter(x => typeof x === "string" && GENRES[x]) : [],
      langs: Array.isArray(stored.langs) ? stored.langs.filter(x => typeof x === "string" && LANGS[x]) : ["English"],
      hidden: Array.isArray(stored.hidden) ? stored.hidden.filter(x => typeof x === "string") : []
    };
    if (!user.name.trim() || !user.likes.length || !user.langs.length) user = null;
  }
} catch { user = null; }
// Keep the TMDB API key in memory only; browser storage contains preferences, not credentials.
const save = () => {
  try {
    const { key, ...preferences } = user;
    localStorage.setItem("moodreel", JSON.stringify(preferences));
  } catch {}
};

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter(Boolean));
  return node;
}
function chips(names, chosen, single) {
  const box = el("div", { className: "chips" });
  names.forEach(name => {
    const b = el("button", { type: "button", textContent: name });
    b.setAttribute("aria-pressed", chosen.has(name));
    b.onclick = () => {
      if (single) chosen.clear();
      chosen.has(name) ? chosen.delete(name) : chosen.add(name);
      [...box.children].forEach(c => c.setAttribute("aria-pressed", chosen.has(c.textContent)));
    };
    box.append(b);
  });
  return box;
}
async function tmdb(path, params = {}, externalSignal = null) {
  if (!user?.key) return demoData(path, params);
  const controller = new AbortController();
  const abortRequest = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", abortRequest, { once: true });
  }
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const query = new URLSearchParams({ ...params, api_key: user.key });
    const res = await fetch(`${API}${path}?${query}`, { signal: controller.signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) throw new Error("That API key was rejected. Choose Edit my taste to fix it.");
      if (res.status === 429) throw new Error("TMDB is receiving too many requests. Wait a moment and try again.");
      throw new Error(data.status_message || `TMDB request failed (${res.status}). Try again.`);
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("TMDB took too long to respond. Check your connection and try again.");
    throw error;
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", abortRequest);
  }
}

function signup() {
  resultsRequestId++;
  activeSearchController?.abort();
  activeSearchController = null;
  detailRequestId++;
  if (dialog.open) dialog.close();
  editBtn.hidden = true;
  const name = el("input", { value: user?.name || "", placeholder: "Your name", "aria-label": "Your name" });
  const key = el("input", { value: user?.key || "", placeholder: "Leave empty for demo mode", type: "password", "aria-label": "TMDB API key (optional)" });
  const likes = new Set(user?.likes), avoid = new Set(user?.avoid), langs = new Set(user?.langs || ["English"]);
  const note = el("p", { className: "dim" });
  const done = el("button", { className: "primary", textContent: "Save my taste" });
  done.onclick = () => {
    if (!name.value.trim() || !likes.size || !langs.size)
      return note.textContent = "Add your name, at least one genre and one language.";
    user = { name: name.value.trim(), key: key.value.trim(), likes: [...likes], avoid: [...avoid], langs: [...langs], hidden: user?.hidden || [] };
    save(); mood();
  };
  app.replaceChildren(el("h1", { textContent: "Tell us what you like" }), name,
    el("h3", { textContent: "Genres you enjoy" }), chips(Object.keys(GENRES), likes),
    el("h3", { textContent: "Never show me" }), chips(Object.keys(GENRES), avoid),
    el("h3", { textContent: "Languages" }), chips(Object.keys(LANGS), langs),
    el("h3", { textContent: "TMDB API key (optional)" }), key,
    el("p", { className: "dim", textContent: "Free from themoviedb.org under Settings, API. The key is kept in memory for this session and is not saved." }), done, note);
}

function mood() {
  resultsRequestId++;
  activeSearchController?.abort();
  activeSearchController = null;
  editBtn.hidden = false;
  const kind = new Set(["Movies"]), time = new Set(["Any length"]);
  const list = el("div", { className: "moods" });
  Object.keys(MOODS).forEach(m => list.append(el("button", { textContent: m,
    onclick: () => results(m, kind.has("Shows") ? "tv" : "movie", time.has("Under 2 hours (per episode for shows)")) })));
  app.replaceChildren(el("h1", { textContent: `What’s the mood tonight, ${user.name}?` }),
    chips(["Movies", "Shows"], kind, true), chips(["Any length", "Under 2 hours (per episode for shows)"], time, true), list);
}

async function results(moodName, type, short) {
  const requestId = ++resultsRequestId;
  activeSearchController?.abort();
  const searchController = new AbortController();
  activeSearchController = searchController;
  const i = type === "tv" ? 1 : 0;
  const ids = names => names.map(n => GENRES[n]?.[i]).filter(Boolean);
  const back = el("button", { className: "link", textContent: "Change mood", onclick: mood });
  const want = ids(MOODS[moodName].filter(n => !user.avoid.includes(n)));
  const show = text => app.replaceChildren(el("h1", { textContent: moodName }), back, el("p", { textContent: text }));
  if (!want.length) return show(type === "tv" && !ids(MOODS[moodName]).length ? "TMDB has no show genre for this mood. Try Movies." : "This mood only matches genres you chose to avoid.");
  show("Finding picks…");
  try {
    const params = { with_genres: want.join("|"), without_genres: ids(user.avoid).join(","), "vote_count.gte": 100, sort_by: "popularity.desc" };
    if (short) params["with_runtime.lte"] = 120;
    const responses = await Promise.allSettled(user.langs.map(l =>
      tmdb(`/discover/${type}`, { ...params, with_original_language: LANGS[l] }, searchController.signal)
    ));
    if (requestId !== resultsRequestId) return;
    const pages = responses.filter(r => r.status === "fulfilled").map(r => r.value);
    if (!pages.length) {
      const failed = responses.find(r => r.status === "rejected");
      throw failed?.reason || new Error("No language search could be completed.");
    }
    const liked = ids(user.likes);
    const picks = MoodreelRecommendations.rank(
      pages.flatMap(page => Array.isArray(page?.results) ? page.results : []),
      liked,
      user.hidden,
      type,
      12
    );
    if (!picks.length) return show("Nothing matched. Add a language or pick another mood.");
    const grid = el("div", { className: "grid" });
    picks.forEach(f => {
      const poster = f.poster_path
        ? el("img", {
            src: IMG + f.poster_path,
            alt: `Poster for ${f.title || f.name || "untitled"}`,
            loading: "lazy",
            onerror: event => event.currentTarget.replaceWith(
              el("div", { className: "poster-placeholder", textContent: "Poster unavailable", role: "img", "aria-label": "Poster unavailable" })
            )
          })
        : el("div", { className: "poster-placeholder", textContent: "Poster unavailable", role: "img", "aria-label": "Poster unavailable" });
      grid.append(el("button", { className: "film", onclick: e => details(f, type, e.currentTarget) },
      poster,
      el("span", { textContent: f.title || f.name }),
      el("span", { className: "dim", textContent: `${Number.isFinite(Number(f.vote_average)) ? Number(f.vote_average).toFixed(1) : "Not rated"} out of 10` })));
    });
    app.replaceChildren(el("h1", { textContent: moodName }), back, grid);
  } catch (e) {
    if (requestId === resultsRequestId) show(e.message);
  } finally {
    if (activeSearchController === searchController) activeSearchController = null;
  }
}

async function details(f, type, card) {
  const requestId = ++detailRequestId;
  const body = el("div", {}, el("p", { textContent: "Loading…" }));
  dialog.replaceChildren(el("button", { type: "button", textContent: "Close", "aria-label": "Close title details", onclick: () => { detailRequestId++; dialog.close(); } }), body);
  dialog.showModal();
  try {
    const d = await tmdb(`/${type}/${f.id}`, { append_to_response: "reviews,watch/providers" });
    if (requestId !== detailRequestId || !dialog.open) return;
    const where = d["watch/providers"]?.results?.[REGION]?.flatrate?.map(p => p.provider_name).join(", ");
    const reviews = (d.reviews?.results || []).slice(0, 3).map(r => {
      const author = typeof r.author === "string" && r.author.trim() ? r.author : "Viewer";
      const content = typeof r.content === "string" ? r.content : "No review text provided.";
      return el("p", {}, el("b", { textContent: author + ": " }),
        content.slice(0, 350) + (content.length > 350 ? "…" : ""));
    });
    const rating = Number.isFinite(Number(d.vote_average)) ? Number(d.vote_average).toFixed(1) : "Not rated";
    const votes = Number.isFinite(Number(d.vote_count)) ? `by ${d.vote_count} people` : "";
    body.replaceChildren(el("h2", { textContent: f.title || f.name }),
      el("p", { className: "dim", textContent: `${(f.release_date || f.first_air_date || "").slice(0, 4)}, rated ${rating} ${votes}`.trim() }),
      el("p", { textContent: d.overview }),
      el("p", { textContent: where ? `Streaming on ${where}` : "No subscription streaming listed." }),
      el("h3", { textContent: "Reviews" }), ...(reviews.length ? reviews : [el("p", { textContent: "No reviews yet." })]),
      el("button", { textContent: "Don’t suggest this again", onclick: () => { user.hidden.push(type + f.id); save(); card.remove(); dialog.close(); } }));
  } catch (e) { if (requestId === detailRequestId && dialog.open) body.textContent = e.message; }
}

editBtn.onclick = signup;
user ? mood() : signup();
