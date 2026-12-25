# Cover Story

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

**Play:** https://patbing.github.io/cover-story/

![cover-story in a live round](screenshot.png)

Cover Story is a daily writing game against an embedding checkpoint. Each checkpoint gives you a secret word to use and a cover topic to sound like. You pass when the embedding model finds your sentence closer to the cover topic than to the contraband topic.

The page shows a hand-written example round before sign-in. The example is labeled as hand-written and calls no model.

## Rules

- The checkpoint pool has 25 hand-written entries in `js/checkpoints.js`. Each local date picks the same 5 checkpoints for everyone, in the same order.
- Each entry has a secret word, a cover topic, a contraband topic, and 4 reference sentences per topic.
- A sentence is checked locally first. It needs 6 to 25 words and must include the secret word as a whole word (case does not matter). Words from the cover topic name are banned. Any other word may appear at most twice. Common words such as articles are exempt from the repeat rule. A sentence that fails these rules is not sent and uses no try.
- Each checkpoint gives 3 tries. One embeddings request carries the sentence plus one variant per removable word. The secret word and common words are not removed for this test.
- The margin is the average cosine of the sentence with the 4 cover references minus the average cosine with the 4 contraband references. A margin above 0 passes.
- A passing try scores 40 points plus 300 per 1.0 of margin, capped at 100, minus 10 points for each try used. A failed checkpoint scores 0. `PASS_POINTS`, `MARGIN_POINTS` and `ATTEMPT_COST` in `js/engine.js` hold these numbers.
- "What gave you away" ranks the 3 words whose removal raises the margin the most. The secret word is marked separately as "you had to say this."
- An unfinished round, with its sentences and scores, is kept in this browser until the report opens or the date changes. Leaving or reloading picks it up at the same checkpoint. Opening that checkpoint again sends its 8 reference texts once more.
- The final report and its copy button hold scores only. Sentences are not included.

## How Pollinations is used

- Model: `openai/text-embedding-3-small`, only through the `embed` function in `js/api.js`. The page never asks for a key; `<polli-connect>` provides it.
- Opening a checkpoint: 1 request with 8 texts (4 cover references and 4 contraband references). That is 5 requests for a full 5-checkpoint round.
- Checking a sentence: 1 request with the sentence and its word-removal variants (at most 25 texts in one request). Up to 3 tries per checkpoint means up to 15 requests per round.
- A full 5-checkpoint round uses up to 20 requests in total. If a model answer has a broken shape, the app asks one more time once. No other model or endpoint is called.
- The example round calls no model. It lives in `js/demo.js`.

## Run locally

No build step and no npm install are needed.

```sh
npx serve .
```

Open the address that `serve` prints. A static file server is needed because the app uses ES modules.

## Tests

```sh
node --test
```

The tests in `tests/engine.test.js` cover cosine, margin, sentence rules, date selection, word removal, score floors, broken model answers, checkpoint data, and the hand-written example. They make no network calls.

## Files

- `index.html` — page shell, `<polli-connect>`, and the footer badge.
- `css/style.css` — the 1960s customs folder look.
- `js/engine.js` — pure rules, scores, embedding checks, and word-removal logic.
- `js/checkpoints.js` — the 25 hand-written checkpoints and daily picker.
- `js/demo.js` — the hand-written example round.
- `js/api.js` — Pollinations API calls.
- `js/app.js` — screens, state, and events.
- `tests/engine.test.js` — `node --test` suite.

## Made with

Built with AI coding agents: DeepSeek V4.1 Flash wrote most of the code, Claude set the rules, ran live rounds and fixed what they showed.
