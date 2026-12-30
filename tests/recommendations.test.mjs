import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../recommendations.js", import.meta.url), "utf8");
const context = vm.createContext({ window: {} });
vm.runInContext(source, context);
const { rank, score } = context.window.MoodreelRecommendations;

test("liked genres add a consistent recommendation boost", () => {
  const liked = { id: 1, vote_average: 7, genre_ids: [35, 18] };
  const other = { id: 2, vote_average: 8, genre_ids: [18] };
  assert.equal(score(liked, [35]), 8.5);
  assert.deepEqual(Array.from(rank([other, liked], [35]), item => item.id), [1, 2]);
});

test("vote count breaks ties after the recommendation score", () => {
  const lowVotes = { id: 1, vote_average: 8, vote_count: 10, genre_ids: [] };
  const highVotes = { id: 2, vote_average: 8, vote_count: 100, genre_ids: [] };
  assert.deepEqual(Array.from(rank([lowVotes, highVotes], []), item => item.id), [2, 1]);
});

test("duplicate IDs collapse to the latest result record", () => {
  const first = { id: 1, title: "Old title", vote_average: 6, genre_ids: [] };
  const latest = { id: 1, title: "Updated title", vote_average: 9, genre_ids: [] };
  const ranked = rank([first, latest], []);
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].title, "Updated title");
});

test("hidden entries are scoped by media type", () => {
  const film = { id: 42, vote_average: 9, genre_ids: [] };
  assert.equal(rank([film], [], ["movie42"], "movie").length, 0);
  assert.equal(rank([film], [], ["movie42"], "tv").length, 1);
});

test("ranking respects the requested result limit", () => {
  const films = Array.from({ length: 20 }, (_, id) => ({
    id, vote_average: id, vote_count: id, genre_ids: []
  }));
  assert.equal(rank(films, [], [], "movie", 5).length, 5);
});


test("malformed ratings and vote counts do not dominate ranking", () => {
  const malformed = { id: 1, vote_average: "not-a-rating", vote_count: "many", genre_ids: [] };
  const valid = { id: 2, vote_average: 5, vote_count: 1, genre_ids: [] };
  assert.equal(score(malformed, []), 0);
  assert.deepEqual(Array.from(rank([malformed, valid], []), item => item.id), [2, 1]);
});


test("equal scores and vote counts preserve incoming order", () => {
  const first = { id: "first", vote_average: 7, vote_count: 20, genre_ids: [] };
  const second = { id: "second", vote_average: 7, vote_count: 20, genre_ids: [] };
  assert.deepEqual(Array.from(rank([first, second], []), item => item.id), ["first", "second"]);
});

test("zero result limit returns an empty list", () => {
  assert.equal(rank([{ id: 1, vote_average: 8, genre_ids: [] }], [], [], "movie", 0).length, 0);
});
