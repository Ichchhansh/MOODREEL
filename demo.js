// Sample data for demo mode. Ratings are approximate placeholders, not live scores.
const DEMO = `movie|The Grand Budapest Hotel|en|35,18|100|8.0|A hotel concierge and his lobby boy get caught up in a stolen painting.
movie|3 Idiots|hi|35,18|170|8.0|Friends at an engineering college question how success is measured.
movie|Hera Pheri|hi|35|156|7.8|Three broke men stumble into a ransom scheme.
movie|Se7en|en|80,9648,53|127|8.4|Two detectives track a killer who follows the seven deadly sins.
movie|Andhadhun|hi|53,80,9648|139|7.9|A pianist who pretends to be blind witnesses a crime.
movie|La La Land|en|10749,18,35|128|7.9|A musician and an actress fall in love while chasing their careers.
movie|The Lunchbox|hi|18,10749|104|7.5|A misdelivered lunch starts an exchange of letters.
movie|Inception|en|878,28,9648|148|8.4|A thief enters dreams to plant an idea.
movie|Arrival|en|878,18,9648|116|7.6|A linguist tries to communicate with alien visitors.
movie|Mad Max: Fury Road|en|28,12|120|7.6|A chase across a desert wasteland.
movie|Sholay|hi|28,12|204|7.8|Two outlaws are hired to capture a feared bandit.
movie|Paddington 2|en|10751,35|103|7.5|A kind bear tries to clear his name.
movie|Spirited Away|ja|16,10751,14|125|8.5|A girl works in a bathhouse for spirits to save her parents.
movie|Taare Zameen Par|hi|10751,18|162|8.0|A teacher helps a struggling boy find his strength.
movie|Get Out|en|27,53|104|7.6|A weekend meeting a partner's family turns sinister.
movie|Tumbbad|hi|27,14|104|7.6|A man hunts a cursed treasure.
tv|Brooklyn Nine-Nine|en|35,80|22|8.2|Detectives solve cases and annoy their captain.
tv|Panchayat|hi|35,18|35|8.3|A graduate takes a job as a village office secretary.
tv|Sherlock|en|80,18,9648|90|8.5|A modern take on the London detective.
tv|Dark|de|10765,9648,18|55|8.4|A missing child exposes a town's time-bending secrets.
tv|Avatar: The Last Airbender|en|16,10759,10751|25|8.7|A young hero must master four elements to end a war.`
  .split("\n").map((line, id) => {
    const [type, title, original_language, genres, runtime, rating, overview] = line.split("|");
    return { id: "d" + id, type, title, original_language, genre_ids: genres.split(",").map(Number), runtime: +runtime, vote_average: +rating, overview };
  });

function demoData(path, params = {}) {
  const [, first, second] = String(path || "").split("/");
  if (first !== "discover") {
    const match = DEMO.find(f => f.id === second);
    return { ...(match || {}), vote_count: "sample", reviews: { results: [] }, "watch/providers": { results: {} } };
  }
  const want = String(params.with_genres || "").split("|").filter(Boolean).map(Number);
  const avoid = String(params.without_genres || "").split(",").filter(Boolean).map(Number);
  return { results: DEMO.filter(f => f.type === second
    && (!params.with_original_language || f.original_language === params.with_original_language)
    && (!want.length || f.genre_ids.some(g => want.includes(g)))
    && !f.genre_ids.some(g => avoid.includes(g))
    && !(params["with_runtime.lte"] && f.runtime > Number(params["with_runtime.lte"]))) };
}
