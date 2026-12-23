// Pure rules, scores, and checks for Cover Story.
// No DOM and no network in this file.

export const MODEL = "openai/text-embedding-3-small";

export const MAX_ATTEMPTS = 3;
export const WORD_MIN = 6;
export const WORD_MAX = 25;
export const REPEAT_LIMIT = 3;
export const GIVING_AWAY_LIMIT = 3;

// Score tuning. Change these two numbers to rebalance the game.
export const PASS_POINTS = 40; // points for getting through at all
export const MARGIN_POINTS = 300; // points for 1.0 of margin; good live sentences reach about +0.20
export const ATTEMPT_COST = 10; // points taken off for each try used
export const MAX_SCORE = 100;

export const COST_NOTE = "Runs on your own balance; quest credit works.";
export const BAD_ANSWER_MESSAGE = "The model sent an answer we could not read.";

export const STOP_WORDS = new Set([
    "a", "about", "above", "across", "after", "again", "against", "all", "also",
    "am", "an", "and", "any", "are", "as", "at", "be", "because", "been",
    "before", "being", "below", "beneath", "beside", "between", "beyond", "both",
    "but", "by", "can", "could", "did", "do", "does", "doing", "down", "during",
    "each", "few", "for", "from", "further", "had", "has", "have", "having", "he",
    "her", "here", "hers", "herself", "him", "himself", "his", "how", "i", "if",
    "in", "into", "is", "it", "its", "itself", "just", "me", "more", "most", "my",
    "myself", "near", "no", "nor", "not", "now", "of", "off", "on", "once",
    "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own",
    "same", "she", "should", "so", "some", "such", "than", "that", "the",
    "their", "theirs", "them", "themselves", "then", "there", "these", "they",
    "this", "those", "through", "to", "too", "under", "until", "up", "upon",
    "us", "very", "was", "we", "were", "what", "when", "where", "which", "while",
    "who", "whom", "whose", "why", "will", "with", "within", "without", "would",
    "yet", "you", "your", "yours", "yourself", "yourselves",
]);

// ---------- Words ----------

function cleanApostrophes(text) {
    return String(text ?? "").replace(/[\u2018\u2019\u02bc]/g, "'");
}

/** Lowercase words with their character spans. Commas, quotes, and dashes split words. */
export function tokenizeWithSpans(text) {
    const source = cleanApostrophes(text);
    const pattern = /[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g;
    const spans = [];
    for (const match of source.matchAll(pattern)) {
        spans.push({
            word: match[0].toLowerCase(),
            start: match.index,
            end: match.index + match[0].length,
        });
    }
    return spans;
}

export function tokenize(text) {
    return tokenizeWithSpans(text).map((span) => span.word);
}

/** Words from a cover topic name that may not be used in a sentence. */
export function coverWords(cover) {
    const words = new Set();
    for (const word of tokenize(cover)) {
        if (!STOP_WORDS.has(word)) words.add(word);
    }
    return [...words];
}

/** Checks the sentence rules before any model request is made. */
export function checkSentence(sentence, checkpoint) {
    const text = String(sentence ?? "").trim();
    const words = tokenize(text);
    const errors = [];

    if (words.length < WORD_MIN || words.length > WORD_MAX) {
        errors.push({
            code: "length",
            message: `Use ${WORD_MIN} to ${WORD_MAX} words. This sentence has ${words.length}.`,
        });
    }

    const secret = tokenize(checkpoint?.secret ?? "")[0] ?? "";
    if (!secret || !words.includes(secret)) {
        errors.push({
            code: "secret",
            message: `Include the secret word "${checkpoint?.secret ?? ""}" as a whole word.`,
        });
    }

    const banned = new Set(coverWords(checkpoint?.cover ?? ""));
    const usedBanned = [...new Set(words.filter((word) => banned.has(word)))];
    if (usedBanned.length > 0) {
        errors.push({
            code: "cover",
            message: `Do not use these cover name words: ${usedBanned.join(", ")}.`,
        });
    }

    const counts = new Map();
    for (const word of words) {
        if (STOP_WORDS.has(word)) continue;
        counts.set(word, (counts.get(word) ?? 0) + 1);
    }
    const repeated = [...counts.entries()]
        .filter(([, count]) => count >= REPEAT_LIMIT)
        .map(([word]) => word);
    if (repeated.length > 0) {
        errors.push({
            code: "repeat",
            message: `Use each word fewer than ${REPEAT_LIMIT} times: ${repeated.join(", ")}.`,
        });
    }

    return { ok: errors.length === 0, wordCount: words.length, errors };
}

// ---------- Vectors and margin ----------

function checkVector(vector, label) {
    if (!Array.isArray(vector) || vector.length === 0) {
        throw new Error(`${label} must be a non-empty list of numbers.`);
    }
    for (const value of vector) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            throw new Error(`${label} must hold only finite numbers.`);
        }
    }
}

export function dot(a, b) {
    checkVector(a, "First vector");
    checkVector(b, "Second vector");
    if (a.length !== b.length) {
        throw new Error(`Vector lengths differ: ${a.length} and ${b.length}.`);
    }
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
    return sum;
}

export function norm(vector) {
    checkVector(vector, "Vector");
    let sum = 0;
    for (const value of vector) sum += value * value;
    return Math.sqrt(sum);
}

export function cosine(a, b) {
    const lengthA = norm(a);
    const lengthB = norm(b);
    if (lengthA === 0 || lengthB === 0) {
        throw new Error("A zero vector has no direction.");
    }
    const value = dot(a, b) / (lengthA * lengthB);
    return Math.max(-1, Math.min(1, value));
}

export function meanCosine(vector, refs) {
    checkVector(vector, "Sentence vector");
    if (!Array.isArray(refs) || refs.length === 0) {
        throw new Error("Reference vectors are missing.");
    }
    let total = 0;
    for (const ref of refs) total += cosine(vector, ref);
    return total / refs.length;
}

/** Compares one sentence vector with cover and contraband reference vectors. */
export function scoreVector(vector, refs) {
    if (!refs || !Array.isArray(refs.cover) || !Array.isArray(refs.contraband)) {
        throw new Error("Reference vectors must have cover and contraband lists.");
    }
    const cover = meanCosine(vector, refs.cover);
    const contraband = meanCosine(vector, refs.contraband);
    const margin = cover - contraband;
    return { cover, contraband, margin, passed: margin > 0 };
}

/** Checks a model answer before anything trusts it. */
export function validateEmbeddings(vectors, expectedCount) {
    if (!Number.isInteger(expectedCount) || expectedCount < 1) {
        return { ok: false, error: "The expected number of texts is not valid." };
    }
    if (!Array.isArray(vectors)) {
        return { ok: false, error: "The answer was not a list of vectors." };
    }
    if (vectors.length !== expectedCount) {
        return {
            ok: false,
            error: `The answer had ${vectors.length} of ${expectedCount} expected vectors.`,
        };
    }
    let dimension = null;
    for (let i = 0; i < vectors.length; i++) {
        const vector = vectors[i];
        const label = `Vector ${i + 1}`;
        if (!Array.isArray(vector) || vector.length === 0) {
            return { ok: false, error: `${label} is empty or not a list.` };
        }
        if (dimension === null) {
            dimension = vector.length;
        } else if (vector.length !== dimension) {
            return {
                ok: false,
                error: `${label} has ${vector.length} values; expected ${dimension}.`,
            };
        }
        let sum = 0;
        for (const value of vector) {
            if (typeof value !== "number" || !Number.isFinite(value)) {
                return { ok: false, error: `${label} holds a value that is not a finite number.` };
            }
            sum += value * value;
        }
        if (sum === 0) {
            return { ok: false, error: `${label} is all zeros.` };
        }
    }
    return { ok: true, error: "" };
}

function isBrokenPayload(error) {
    if (error instanceof SyntaxError) return true;
    if (error instanceof TypeError) {
        // fetch network failures are also TypeErrors; let those pass through.
        return !/fetch|network|load failed/i.test(error.message ?? "");
    }
    return false;
}

/**
 * Calls embedFn once. If the answer has a bad shape, asks one more time.
 * Errors from the API itself are passed through without a retry.
 */
export async function loadValidEmbeddings(embedFn, texts) {
    let problem = "The answer could not be parsed.";
    for (let attempt = 1; attempt <= 2; attempt++) {
        let vectors;
        try {
            vectors = await embedFn(texts);
        } catch (error) {
            if (isBrokenPayload(error)) {
                problem = "The answer could not be parsed.";
                continue;
            }
            throw error;
        }
        const check = validateEmbeddings(vectors, texts.length);
        if (check.ok) return vectors;
        problem = check.error;
    }
    throw new Error(`${BAD_ANSWER_MESSAGE} ${problem} Try again.`);
}

// ---------- What gave you away ----------

/** Unique words that can be removed for the test, in sentence order. */
export function removalCandidates(sentence, secret) {
    const secretWord = tokenize(secret)[0] ?? "";
    const seen = new Set();
    const list = [];
    for (const { word } of tokenizeWithSpans(sentence)) {
        if (word === secretWord || STOP_WORDS.has(word) || seen.has(word)) continue;
        seen.add(word);
        list.push(word);
    }
    return list;
}

/** Removes every use of one word from a sentence and tidies the spacing. */
export function removeWord(sentence, word) {
    const source = cleanApostrophes(sentence);
    const target = String(word ?? "").toLowerCase();
    const spans = tokenizeWithSpans(source).filter((span) => span.word === target);
    if (spans.length === 0) return String(sentence ?? "").trim();
    let out = "";
    let cursor = 0;
    for (const span of spans) {
        out += source.slice(cursor, span.start);
        cursor = span.end;
    }
    out += source.slice(cursor);
    return out
        .replace(/\s+/g, " ")
        .replace(/(^|\s)[,;:]+\s*/g, "$1")
        .replace(/[,;:]+\s*([.!?])/g, "$1")
        .replace(/\s+([,.!?;:])/g, "$1")
        .trim();
}

/** One variant sentence per removable word. */
export function buildRemovalTexts(sentence, secret) {
    return removalCandidates(sentence, secret).map((word) => ({
        word,
        text: removeWord(sentence, word),
    }));
}

/** Ranks variants by how much the margin rises when the word is removed. */
export function rankGivingAway(originalMargin, variants, limit = GIVING_AWAY_LIMIT) {
    return variants
        .map((variant, index) => ({
            word: variant.word,
            margin: variant.margin,
            delta: variant.margin - originalMargin,
            index,
        }))
        .filter((item) => item.delta > 0)
        .sort((a, b) => b.delta - a.delta || a.index - b.index)
        .slice(0, limit)
        .map(({ word, margin, delta }) => ({ word, margin, delta }));
}

/** Splits a sentence into plain, secret, and ranked-word text pieces. */
export function markSentence(sentence, secret, topWords = []) {
    const text = String(sentence ?? "");
    const secretWord = tokenize(secret)[0] ?? "";
    const ranks = new Map(topWords.map((word, index) => [word, index + 1]));
    const segments = [];
    let cursor = 0;
    for (const span of tokenizeWithSpans(text)) {
        if (span.start > cursor) {
            segments.push({ text: text.slice(cursor, span.start), kind: "plain", word: "", rank: 0 });
        }
        let kind = "plain";
        let rank = 0;
        if (span.word === secretWord) {
            kind = "secret";
        } else if (ranks.has(span.word)) {
            kind = "rank";
            rank = ranks.get(span.word);
        }
        segments.push({
            text: text.slice(span.start, span.end),
            kind,
            word: span.word,
            rank,
        });
        cursor = span.end;
    }
    if (cursor < text.length) {
        segments.push({ text: text.slice(cursor), kind: "plain", word: "", rank: 0 });
    }
    return segments;
}

// ---------- Score ----------

export function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

/** Turns a passing margin into 0 to 100 points. */
export function marginToPoints(margin) {
    if (typeof margin !== "number" || !Number.isFinite(margin)) return 0;
    if (margin <= 0) return 0;
    return Math.round(clamp(PASS_POINTS + margin * MARGIN_POINTS, 0, MAX_SCORE));
}

/** Checkpoint score: points from the passing try, minus 10 for every try used. Never below 0. */
export function checkpointScore(margin, attemptsUsed) {
    const tries = Number.isFinite(attemptsUsed) ? Math.max(0, Math.floor(attemptsUsed)) : 0;
    return Math.max(0, marginToPoints(margin) - ATTEMPT_COST * tries);
}

export function totalScore(scores) {
    let total = 0;
    for (const score of scores) {
        if (typeof score === "number" && Number.isFinite(score)) total += score;
    }
    return total;
}

/** Copyable report. It holds scores only, never sentences. */
export function resultsText({ day, rows }) {
    const lines = ["Cover Story - Daily Gate report", `Date: ${day}`];
    rows.forEach((row, index) => {
        lines.push(`Checkpoint ${index + 1}: ${row.score} points`);
    });
    lines.push(`Total: ${totalScore(rows.map((row) => row.score))} points`);
    return lines.join("\n");
}

/** Gauge needle spot on a -1 to +1 scale, returned as 0 to 100. */
export function gaugePercent(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return 50;
    return clamp((value + 1) * 50, 0, 100);
}
