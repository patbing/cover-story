import test from "node:test";
import assert from "node:assert/strict";

import {
    MAX_ATTEMPTS,
    WORD_MIN,
    WORD_MAX,
    MARGIN_POINTS,
    ATTEMPT_COST,
    MAX_SCORE,
    COST_NOTE,
    STOP_WORDS,
    tokenize,
    coverWords,
    checkSentence,
    cosine,
    norm,
    meanCosine,
    scoreVector,
    validateEmbeddings,
    loadValidEmbeddings,
    removalCandidates,
    removeWord,
    buildRemovalTexts,
    rankGivingAway,
    markSentence,
    marginToPoints,
    checkpointScore,
    totalScore,
    resultsText,
    gaugePercent,
    clamp,
} from "../js/engine.js";
import { CHECKPOINTS, REFS_PER_TOPIC, dateKey, pickDailyCheckpoints } from "../js/checkpoints.js";
import { DEMO_NOTE, DEMO_ROUND } from "../js/demo.js";

const VOLCANO = { secret: "volcano", cover: "home cooking", contraband: "volcanoes and eruptions" };

function close(actual, expected, epsilon = 1e-9) {
    assert.ok(Math.abs(actual - expected) <= epsilon, `expected ${actual} to be within ${epsilon} of ${expected}`);
}

// ---------- Words and sentence rules ----------

test("tokenize handles punctuation, case, hyphens, and apostrophes", () => {
    assert.deepEqual(tokenize("Volcano, wait! Don't go — it's fine."), ["volcano", "wait", "don't", "go", "it's", "fine"]);
    assert.deepEqual(tokenize("DON’T stop; the dogs’ bowls are well-known."), ["don't", "stop", "the", "dogs", "bowls", "are", "well-known"]);
    assert.deepEqual(tokenize("  'quoted'  (words)  "), ["quoted", "words"]);
    assert.deepEqual(tokenize(""), []);
    assert.deepEqual(tokenize(null), []);
});

test("checkSentence accepts a normal sentence with punctuation, cases, and curly apostrophes", () => {
    const result = checkSentence("VOLCANO! Don’t forget the garlic, basil, and ripe tomatoes.", VOLCANO);
    assert.equal(result.ok, true);
    assert.equal(result.wordCount, 9);
    assert.deepEqual(result.errors, []);
});

test("checkSentence requires the secret as a whole word, not a longer word", () => {
    const missing = checkSentence("The old volcano’s steam rose above the neat rows of carrots.", VOLCANO);
    assert.equal(missing.ok, false);
    assert.ok(missing.errors.some((error) => error.code === "secret"));

    const plural = checkSentence("The volcanoes erupted near the quiet fishing village today.", VOLCANO);
    assert.equal(plural.ok, false);
    assert.ok(plural.errors.some((error) => error.code === "secret"));

    const wrapped = checkSentence("(Volcano.) We ate soup with bread and fresh herbs tonight.", VOLCANO);
    assert.equal(wrapped.ok, true);
});

test("checkSentence bans cover name words regardless of case", () => {
    const result = checkSentence("Home cooks know the volcano stone heats evenly for dinner.", VOLCANO);
    assert.equal(result.ok, false);
    const coverError = result.errors.find((error) => error.code === "cover");
    assert.ok(coverError);
    assert.match(coverError.message, /home/);

    const both = checkSentence("Cooking at home near a volcano is a fine dinner plan.", VOLCANO);
    assert.equal(both.ok, false);
    assert.match(both.errors.find((error) => error.code === "cover").message, /cooking/);
});

test("checkSentence repeats: non-common words fail at three, common words and two uses pass", () => {
    const three = checkSentence("The the the volcano tomato tomato tomato alpha beta.", VOLCANO);
    assert.equal(three.ok, false);
    assert.deepEqual(three.errors.map((error) => error.code), ["repeat"]);

    const two = checkSentence("The volcano tomato tomato alpha beta gamma.", VOLCANO);
    assert.equal(two.ok, true);
    assert.equal(two.wordCount, 7);
});

test("checkSentence length boundaries: 5 fails, 6 passes, 25 passes, 26 fails", () => {
    const make = (count) => {
        const fillers = [];
        for (let i = 1; i < count; i++) fillers.push(`w${i}`);
        return ["volcano", ...fillers].join(" ");
    };
    assert.equal(checkSentence(make(5), VOLCANO).errors[0].code, "length");
    assert.equal(checkSentence(make(6), VOLCANO).ok, true);
    assert.equal(checkSentence(make(25), VOLCANO).ok, true);
    assert.equal(checkSentence(make(26), VOLCANO).errors[0].code, "length");
    assert.equal(checkSentence("", VOLCANO).ok, false);
});

test("checkSentence reports several rule breaks at once", () => {
    const result = checkSentence("Home volcano volcano volcano", VOLCANO);
    assert.equal(result.ok, false);
    const codes = result.errors.map((error) => error.code).sort();
    assert.deepEqual(codes, ["cover", "length", "repeat"]);
});

// ---------- Cosine, margin, and model answers ----------

test("cosine covers equal, orthogonal, opposite, scaled, and known vectors", () => {
    assert.equal(cosine([1, 0, 0], [1, 0, 0]), 1);
    assert.equal(cosine([1, 0], [0, 1]), 0);
    assert.equal(cosine([1, 0], [-1, 0]), -1);
    close(cosine([3, 4], [6, 8]), 1);
    close(cosine([3, 4], [4, 3]), 24 / 25);
    assert.equal(norm([3, 4]), 5);
});

test("cosine rejects broken vectors", () => {
    assert.throws(() => cosine([1, 0], [1, 0, 0]), /lengths differ/);
    assert.throws(() => cosine([0, 0], [1, 0]), /zero vector/);
    assert.throws(() => cosine([1, Number.NaN], [1, 0]), /finite/);
    assert.throws(() => cosine([], [1]), /non-empty/);
    assert.throws(() => cosine("nope", [1]), /non-empty/);
});

test("meanCosine and scoreVector compute cover, contraband, and margin", () => {
    close(meanCosine([1, 0], [[1, 0], [0, 1]]), 0.5);
    assert.throws(() => meanCosine([1, 0], []), /missing/);

    const refs = { cover: [[1, 0, 0], [1, 0, 0]], contraband: [[0, 1, 0], [0, 0, 1]] };
    const pass = scoreVector([1, 0, 0], refs);
    assert.equal(pass.passed, true);
    close(pass.cover, 1);
    close(pass.contraband, 0);
    close(pass.margin, 1);

    const fail = scoreVector([0, 1, 0], refs);
    assert.equal(fail.passed, false);
    close(fail.contraband, 0.5);
    close(fail.margin, -0.5);
});

test("margin of exactly zero does not pass", () => {
    const same = [1, 0];
    const refs = { cover: [same], contraband: [same] };
    const score = scoreVector([0.4, 0.2], refs);
    assert.equal(score.margin, 0);
    assert.equal(score.passed, false);
});

test("validateEmbeddings accepts good lists and rejects every broken shape", () => {
    assert.deepEqual(validateEmbeddings([[1, 0], [0, 1]], 2), { ok: true, error: "" });
    assert.equal(validateEmbeddings([[0.5]], 1).ok, true);

    const broken = [
        null,
        {},
        "abc",
        [null, 1],
        [{}, 1],
        ["abc", 1],
        [[], [1, 0]],
        [[1, 0], [1, 2, 3]],
        [[Number.NaN, 1], [1, 0]],
        [[Infinity, 1], [1, 0]],
        [["1", 0], [1, 0]],
        [[0, 0], [1, 0]],
        [[1, null], [1, 0]],
    ];
    for (const vectors of broken) {
        const result = validateEmbeddings(vectors, 2);
        assert.equal(result.ok, false, `should reject ${JSON.stringify(vectors)}`);
        assert.ok(result.error.length > 0);
    }
    assert.equal(validateEmbeddings([[1, 0]], 2).ok, false);
    assert.equal(validateEmbeddings([[1, 0], [1, 0]], 3).ok, false);
    assert.equal(validateEmbeddings([[1, 0]], 0).ok, false);
    assert.equal(validateEmbeddings([[1, 0]], 1.5).ok, false);
});

test("loadValidEmbeddings retries one time after a broken answer, then succeeds", async () => {
    let calls = 0;
    const good = [[1, 0], [0, 1]];
    const vectors = await loadValidEmbeddings(async (texts) => {
        calls += 1;
        assert.deepEqual(texts, ["a", "b"]);
        return calls === 1 ? [[1, 0]] : good;
    }, ["a", "b"]);
    assert.equal(calls, 2);
    assert.deepEqual(vectors, good);
});

test("loadValidEmbeddings asks only twice, then throws a readable error", async () => {
    let calls = 0;
    await assert.rejects(
        () => loadValidEmbeddings(async () => {
            calls += 1;
            return [[Number.NaN, 1], [1, 0]];
        }, ["a", "b"]),
        (error) => {
            assert.match(error.message, /could not read/);
            assert.match(error.message, /finite number/);
            assert.match(error.message, /Try again\./);
            return true;
        }
    );
    assert.equal(calls, 2);
});

test("loadValidEmbeddings treats a parse failure like a broken answer", async () => {
    let calls = 0;
    const vectors = await loadValidEmbeddings(async () => {
        calls += 1;
        if (calls === 1) throw new SyntaxError("Unexpected token");
        return [[2, 0], [0, 2]];
    }, ["x", "y"]);
    assert.equal(calls, 2);
    assert.deepEqual(vectors, [[2, 0], [0, 2]]);
});

test("loadValidEmbeddings passes API errors through without a retry", async () => {
    let calls = 0;
    await assert.rejects(
        () => loadValidEmbeddings(async () => {
            calls += 1;
            throw new Error("Your balance or this app's budget ran out.");
        }, ["a"]),
        /balance/
    );
    assert.equal(calls, 1);

    let networkCalls = 0;
    await assert.rejects(
        () => loadValidEmbeddings(async () => {
            networkCalls += 1;
            throw new TypeError("Failed to fetch");
        }, ["a"]),
        /Failed to fetch/
    );
    assert.equal(networkCalls, 1);
});

test("loadValidEmbeddings retries one time when parsing a broken payload throws a TypeError", async () => {
    let calls = 0;
    const vectors = await loadValidEmbeddings(async () => {
        calls += 1;
        if (calls === 1) throw new TypeError("Cannot read properties of undefined (reading 'sort')");
        return [[1, 0]];
    }, ["a"]);
    assert.equal(calls, 2);
    assert.deepEqual(vectors, [[1, 0]]);
});

// ---------- What gave you away ----------

test("removalCandidates skips common words, the secret, and repeats, keeping order", () => {
    assert.deepEqual(
        removalCandidates("The volcano rumbled and the volcano shook the quiet hills.", "volcano"),
        ["rumbled", "shook", "quiet", "hills"]
    );
    assert.deepEqual(
        removalCandidates("The quiet hills and quiet streams surround the old volcano.", "volcano"),
        ["quiet", "hills", "streams", "surround", "old"]
    );
    assert.deepEqual(removalCandidates("The volcano is on the map and in the area.", "volcano"), ["map", "area"]);
});

test("removeWord removes every use of the word and tidies punctuation", () => {
    assert.equal(removeWord("I like hot, fresh coffee.", "hot"), "I like fresh coffee.");
    assert.equal(removeWord("I like hot, fresh coffee.", "coffee"), "I like hot, fresh.");
    assert.equal(removeWord("Salt, pepper, and basil.", "pepper"), "Salt, and basil.");
    assert.equal(removeWord("Don't stop, don't worry.", "don't"), "stop, worry.");
    assert.equal(removeWord("Don’t stop, don’t worry.", "don't"), "stop, worry.");
    assert.equal(removeWord("The quiet hills", "quiet"), "The hills");
    assert.equal(removeWord("No such word here.", "missing"), "No such word here.");
});

test("buildRemovalTexts makes one variant sentence per removable word", () => {
    const sentence = "The volcano rumbled and shook the quiet hills today.";
    const variants = buildRemovalTexts(sentence, "volcano");
    assert.deepEqual(variants.map((variant) => variant.word), ["rumbled", "shook", "quiet", "hills", "today"]);
    assert.equal(variants[0].text, "The volcano and shook the quiet hills today.");
    for (const variant of variants) {
        assert.ok(!tokenize(variant.text).includes(variant.word), `variant still has ${variant.word}`);
        assert.ok(tokenize(variant.text).includes("volcano"));
    }
});

test("rankGivingAway keeps only rising words, sorts by rise, breaks ties by order, and caps at three", () => {
    const variants = [
        { word: "lower", margin: -0.1 },
        { word: "b", margin: 0.05 },
        { word: "c", margin: 0.2 },
        { word: "d", margin: 0.05 },
        { word: "e", margin: 0.1 },
    ];
    const ranked = rankGivingAway(0, variants);
    assert.deepEqual(ranked.map((item) => item.word), ["c", "e", "b"]);
    close(ranked[0].delta, 0.2);
    assert.equal(ranked[1].word, "e");
    assert.equal(ranked[2].word, "b");
    close(ranked[2].delta, 0.05);
    assert.deepEqual(rankGivingAway(0.5, variants), []);
    assert.deepEqual(rankGivingAway(0, variants, 1).map((item) => item.word), ["c"]);
    assert.equal(rankGivingAway(0, variants).length, 3);
});

test("markSentence keeps every character and marks secret and ranked words", () => {
    const sentence = "The volcano rumbled near quiet hills.";
    const segments = markSentence(sentence, "volcano", ["rumbled", "hills"]);
    assert.equal(segments.map((segment) => segment.text).join(""), sentence);
    assert.equal(segments.find((segment) => segment.kind === "secret").text, "volcano");
    const ranked = segments.filter((segment) => segment.kind === "rank");
    assert.deepEqual(ranked.map((segment) => [segment.word, segment.rank, segment.text]), [
        ["rumbled", 1, "rumbled"],
        ["hills", 2, "hills"],
    ]);

    const upper = markSentence("VOLCANO heats the stone.", "volcano", []);
    assert.equal(upper.find((segment) => segment.kind === "secret").text, "VOLCANO");
    assert.equal(markSentence("", "volcano", []).length, 0);
});

// ---------- Score ----------

test("marginToPoints maps margin into 0 to 100 and clamps both ends", () => {
    assert.equal(marginToPoints(0), 0);
    assert.equal(marginToPoints(-0.4), 0);
    assert.equal(marginToPoints(0.2), Math.round(0.2 * MARGIN_POINTS));
    assert.equal(marginToPoints(1), MAX_SCORE);
    assert.equal(marginToPoints(5), MAX_SCORE);
    assert.equal(marginToPoints(Number.NaN), 0);
    assert.equal(marginToPoints(undefined), 0);
});

test("checkpointScore takes 10 off per try and never drops below zero", () => {
    const base = marginToPoints(0.2);
    assert.equal(checkpointScore(0.2, 1), base - ATTEMPT_COST);
    assert.equal(checkpointScore(0.2, 2), base - 2 * ATTEMPT_COST);
    assert.equal(checkpointScore(0.2, 3), base - 3 * ATTEMPT_COST);
    assert.ok(checkpointScore(0.2, 1) > checkpointScore(0.2, 3));

    // Floor cases: small margins after three tries, negative margins, and zero margins all give 0.
    assert.equal(checkpointScore(0.001, 3), 0);
    assert.equal(checkpointScore(0.04, 3), 0);
    assert.equal(checkpointScore(0.02, 2), 0);
    assert.equal(checkpointScore(-0.5, 1), 0);
    assert.equal(checkpointScore(0, 1), 0);
    assert.equal(checkpointScore(10, 3), MAX_SCORE - 3 * ATTEMPT_COST);
    for (const margin of [-1, -0.01, 0, 0.001, 0.02, 0.05, 0.08, 0.1, 0.3, 5]) {
        for (let tries = 1; tries <= MAX_ATTEMPTS; tries++) {
            assert.ok(checkpointScore(margin, tries) >= 0);
            assert.ok(checkpointScore(margin, tries) <= MAX_SCORE);
        }
    }
});

test("totalScore sums scores and resultsText holds scores only", () => {
    assert.equal(totalScore([10, 20, 0, 5]), 35);
    assert.equal(totalScore([]), 0);
    const text = resultsText({
        day: "2026-12-23",
        rows: [
            { score: 20, sentence: "This sentence must never appear in the copied report." },
            { score: 0, sentence: "Neither should this one." },
        ],
    });
    assert.deepEqual(text.split("\n"), [
        "Cover Story - Daily Gate report",
        "Date: 2026-12-23",
        "Checkpoint 1: 20 points",
        "Checkpoint 2: 0 points",
        "Total: 20 points",
    ]);
    assert.ok(!text.includes("sentence"));
    assert.ok(!text.includes("should"));
});

test("gaugePercent and clamp stay inside their bounds", () => {
    assert.equal(gaugePercent(-1), 0);
    assert.equal(gaugePercent(0), 50);
    assert.equal(gaugePercent(1), 100);
    assert.equal(gaugePercent(2), 100);
    assert.equal(gaugePercent(-3), 0);
    assert.equal(gaugePercent(Number.NaN), 50);
    assert.equal(clamp(5, 0, 3), 3);
    assert.equal(clamp(-1, 0, 3), 0);
});

// ---------- Checkpoint data and date selection ----------

test("checkpoint pool has 25 clean, well-separated checkpoints with four references per topic", () => {
    assert.equal(CHECKPOINTS.length, 25);
    assert.equal(REFS_PER_TOPIC, 4);
    const ids = new Set();
    const secrets = new Set();
    for (const checkpoint of CHECKPOINTS) {
        assert.ok(checkpoint.id && !ids.has(checkpoint.id), `duplicate or missing id: ${checkpoint.id}`);
        ids.add(checkpoint.id);
        assert.ok(!secrets.has(checkpoint.secret), `duplicate secret: ${checkpoint.secret}`);
        secrets.add(checkpoint.secret);

        const secretTokens = tokenize(checkpoint.secret);
        assert.equal(secretTokens.length, 1, `secret must be one word: ${checkpoint.secret}`);
        const cover = coverWords(checkpoint.cover);
        const contraband = tokenize(checkpoint.contraband);
        assert.ok(cover.length > 0);
        assert.ok(contraband.length > 0);
        assert.ok(!cover.includes(secretTokens[0]), `secret is a cover name word: ${checkpoint.id}`);
        assert.ok(!contraband.includes(secretTokens[0]), `secret is a contraband name word: ${checkpoint.id}`);
        for (const word of cover) {
            assert.ok(!contraband.includes(word), `cover and contraband share "${word}" in ${checkpoint.id}`);
        }

        for (const side of ["cover", "contraband"]) {
            const refs = checkpoint.refs[side];
            assert.equal(refs.length, REFS_PER_TOPIC, `${checkpoint.id} ${side} needs 4 references`);
            for (const sentence of refs) {
                assert.equal(typeof sentence, "string");
                assert.ok(sentence.length > 15, `reference is too short in ${checkpoint.id}`);
                const count = tokenize(sentence).length;
                assert.ok(count >= 6 && count <= 16, `reference word count ${count} is outside 6-16 in ${checkpoint.id}: ${sentence}`);
            }
        }
        assert.notDeepEqual(checkpoint.refs.cover, checkpoint.refs.contraband);
    }
    assert.equal(secrets.size, 25);
});

test("every checkpoint secret sits in exactly one contraband reference and never in cover references", () => {
    const topicWords = (topic) => tokenize(topic).filter((word) => !STOP_WORDS.has(word));
    for (const checkpoint of CHECKPOINTS) {
        const secret = tokenize(checkpoint.secret)[0];
        const contrabandWords = topicWords(checkpoint.contraband);
        const coverNameWords = topicWords(checkpoint.cover);
        assert.ok(contrabandWords.length > 0, `${checkpoint.id} needs contraband topic words`);
        assert.ok(coverNameWords.length > 0, `${checkpoint.id} needs cover topic words`);

        const contrabandHits = checkpoint.refs.contraband.filter((sentence) => tokenize(sentence).includes(secret));
        assert.equal(contrabandHits.length, 1, `${checkpoint.id}: secret must appear in exactly one contraband reference`);

        for (const sentence of checkpoint.refs.cover) {
            const words = tokenize(sentence);
            assert.ok(!words.includes(secret), `${checkpoint.id}: cover reference leaks the secret: ${sentence}`);
            const leaked = words.filter((word) => contrabandWords.includes(word));
            assert.deepEqual(leaked, [], `${checkpoint.id}: cover reference uses contraband words: ${sentence}`);
        }
        for (const sentence of checkpoint.refs.contraband) {
            const words = tokenize(sentence);
            const leaked = words.filter((word) => coverNameWords.includes(word));
            assert.deepEqual(leaked, [], `${checkpoint.id}: contraband reference uses cover words: ${sentence}`);
        }
    }
});

test("checkpoint id, cover, and contraband lists have no duplicates and no shared topic words", () => {
    const ids = CHECKPOINTS.map((checkpoint) => checkpoint.id);
    const covers = CHECKPOINTS.map((checkpoint) => checkpoint.cover);
    const contrabands = CHECKPOINTS.map((checkpoint) => checkpoint.contraband);
    assert.equal(new Set(ids).size, CHECKPOINTS.length);
    assert.equal(new Set(covers).size, CHECKPOINTS.length);
    assert.equal(new Set(contrabands).size, CHECKPOINTS.length);

    const topicWords = (topic) => new Set(tokenize(topic).filter((word) => !STOP_WORDS.has(word)));
    const coverSets = covers.map(topicWords);
    const contrabandSets = contrabands.map(topicWords);
    for (let i = 0; i < CHECKPOINTS.length; i++) {
        for (let j = 0; j < CHECKPOINTS.length; j++) {
            const shared = [...coverSets[i]].filter((word) => contrabandSets[j].has(word));
            assert.deepEqual(shared, [], `cover "${covers[i]}" shares words with contraband "${contrabands[j]}"`);
        }
    }
    for (let i = 0; i < CHECKPOINTS.length; i++) {
        for (let j = i + 1; j < CHECKPOINTS.length; j++) {
            const sharedCover = [...coverSets[i]].filter((word) => coverSets[j].has(word));
            assert.deepEqual(sharedCover, [], `covers share words: "${covers[i]}" and "${covers[j]}"`);
            const sharedContraband = [...contrabandSets[i]].filter((word) => contrabandSets[j].has(word));
            assert.deepEqual(sharedContraband, [], `contraband topics share words: "${contrabands[i]}" and "${contrabands[j]}"`);
        }
    }
});

test("dateKey uses the local calendar date", () => {
    assert.equal(dateKey(new Date(2026, 0, 5, 23, 30)), "2026-01-05");
    assert.equal(dateKey(new Date(2026, 11, 31, 0, 0)), "2026-12-31");
    assert.throws(() => dateKey(new Date("not a date")), /Invalid date/);
});

test("pickDailyCheckpoints gives the same five checkpoints for the same day", () => {
    const early = pickDailyCheckpoints(new Date(2026, 11, 23, 0, 1));
    const late = pickDailyCheckpoints(new Date(2026, 11, 23, 23, 59));
    const fromText = pickDailyCheckpoints("2026-12-23");
    assert.equal(early.length, 5);
    assert.deepEqual(early.map((cp) => cp.id), late.map((cp) => cp.id));
    assert.deepEqual(early.map((cp) => cp.id), fromText.map((cp) => cp.id));
    assert.equal(new Set(early.map((cp) => cp.id)).size, 5);
    for (const checkpoint of early) assert.ok(CHECKPOINTS.includes(checkpoint));
});

test("pickDailyCheckpoints varies by date and always returns unique checkpoints", () => {
    const boards = new Set();
    for (let day = 1; day <= 14; day++) {
        const picked = pickDailyCheckpoints(new Date(2026, 11, day, 12, 0));
        assert.equal(picked.length, 5);
        assert.equal(new Set(picked.map((cp) => cp.id)).size, 5);
        boards.add(picked.map((cp) => cp.id).join(","));
    }
    assert.ok(boards.size > 1, "different dates should not all give the same board");
    assert.notDeepEqual(
        pickDailyCheckpoints("2026-12-23").map((cp) => cp.id),
        pickDailyCheckpoints("2026-12-24").map((cp) => cp.id)
    );
    assert.equal(pickDailyCheckpoints("2026-12-23", CHECKPOINTS, 3).length, 3);
});

// ---------- Hand-written example ----------

test("demo round is hand-written, valid, and clearly labeled", () => {
    assert.equal(DEMO_NOTE, "Example, no sign-in needed. Written by hand, not live model output.");
    assert.equal(COST_NOTE, "Runs on your own balance; quest credit works.");
    assert.equal(DEMO_ROUND.checkpoints.length, 5);

    let passes = 0;
    let closed = 0;
    for (const checkpoint of DEMO_ROUND.checkpoints) {
        assert.ok(Array.isArray(checkpoint.attempts) && checkpoint.attempts.length >= 1);
        assert.ok(checkpoint.attempts.length <= MAX_ATTEMPTS);
        let sawPass = false;
        checkpoint.attempts.forEach((attempt, index) => {
            assert.equal(attempt.n, index + 1);
            assert.equal(sawPass, false, "no attempts after a pass");
            const rules = checkSentence(attempt.sentence, checkpoint);
            assert.equal(rules.ok, true, `demo sentence breaks rules: ${attempt.sentence} ${JSON.stringify(rules.errors)}`);
            close(attempt.margin, attempt.cover - attempt.contraband);
            assert.equal(attempt.passed, attempt.margin > 0);
            assert.ok(attempt.cover >= -1 && attempt.cover <= 1);
            assert.ok(attempt.contraband >= -1 && attempt.contraband <= 1);
            const tokens = tokenize(attempt.sentence);
            const secretWord = tokenize(checkpoint.secret)[0];
            let previous = Infinity;
            for (const item of attempt.givingAway) {
                assert.ok(item.delta > 0);
                assert.ok(item.delta <= previous, "givingAway must be sorted by descending delta");
                previous = item.delta;
                assert.ok(tokens.includes(item.word), `demo word "${item.word}" is not in the sentence`);
                assert.notEqual(item.word, secretWord);
            }
            assert.ok(attempt.givingAway.length <= 3);
            if (attempt.passed) {
                sawPass = true;
                passes += 1;
            }
        });
        if (!sawPass) {
            assert.equal(checkpoint.attempts.length, MAX_ATTEMPTS);
            closed += 1;
        }
    }
    assert.ok(passes >= 1, "example should show at least one pass");
    assert.ok(closed >= 1, "example should show at least one closed checkpoint");
    assert.equal(DEMO_ROUND.checkpoints[2].attempts[0].givingAway.length, 0);
});

test("demo round uses pool checkpoints and every demo sentence passes the sentence rules", () => {
    const pool = new Map(CHECKPOINTS.map((checkpoint) => [
        `${checkpoint.secret}|${checkpoint.cover}|${checkpoint.contraband}`,
        checkpoint,
    ]));
    const seen = new Set();
    for (const checkpoint of DEMO_ROUND.checkpoints) {
        const key = `${checkpoint.secret}|${checkpoint.cover}|${checkpoint.contraband}`;
        assert.ok(pool.has(key), `demo checkpoint is not in the pool: ${key}`);
        seen.add(key);
        for (const attempt of checkpoint.attempts) {
            if (attempt.deliberatelyWrong) continue;
            const rules = checkSentence(attempt.sentence, checkpoint);
            assert.equal(rules.ok, true, `demo sentence breaks rules: ${attempt.sentence} ${JSON.stringify(rules.errors)}`);
            assert.ok(rules.wordCount >= WORD_MIN && rules.wordCount <= WORD_MAX);
        }
    }
    assert.equal(seen.size, DEMO_ROUND.checkpoints.length);
});
