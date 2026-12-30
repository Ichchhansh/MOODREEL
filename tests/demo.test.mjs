import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../demo.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(source + "\nglobalThis.demoData = demoData;", context);
const demoData = context.demoData;

test("movie discovery filters by type, language, genre and runtime", () => {
  const result = demoData("/discover/movie", {
    with_genres: "35",
    without_genres: "",
    with_original_language: "en",
    "with_runtime.lte": 120
  });
  assert.ok(result.results.length > 0);
  assert.ok(result.results.every(item =>
    item.type === "movie" &&
    item.original_language === "en" &&
    item.genre_ids.includes(35) &&
    item.runtime <= 120
  ));
});

test("excluded genres are removed from demo recommendations", () => {
  const result = demoData("/discover/movie", {
    with_genres: "35|18",
    without_genres: "35",
    with_original_language: "hi"
  });
  assert.ok(result.results.length > 0);
  assert.ok(result.results.every(item => !item.genre_ids.includes(35)));
});

test("TV discovery does not return movie records", () => {
  const result = demoData("/discover/tv", {
    with_genres: "35",
    without_genres: "",
    with_original_language: "hi"
  });
  assert.ok(result.results.length > 0);
  assert.ok(result.results.every(item => item.type === "tv"));
});

test("detail lookup returns safe demo review and provider collections", () => {
  const detail = demoData("/movie/d0", {});
  assert.equal(detail.id, "d0");
  assert.equal(detail.vote_count, "sample");
  assert.deepEqual(Array.from(detail.reviews.results), []);
  assert.deepEqual(Object.keys(detail["watch/providers"].results), []);
});


test("demo discovery tolerates omitted optional filters", () => {
  const result = demoData("/discover/movie");
  assert.ok(result.results.length > 0);
  assert.ok(result.results.every(item => item.type === "movie"));
});

test("unknown demo details return an empty safe payload", () => {
  const detail = demoData("/movie/not-found");
  assert.equal(detail.vote_count, "sample");
  assert.deepEqual(Array.from(detail.reviews.results), []);
});


test("TV short-runtime filter uses episode runtime", () => {
  const result = demoData("/discover/tv", {
    with_genres: "35",
    without_genres: "",
    with_original_language: "en",
    "with_runtime.lte": 30
  });
  assert.ok(result.results.length > 0);
  assert.ok(result.results.every(item => item.runtime <= 30));
});
