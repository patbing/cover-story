// Cover Story app: DOM, screens, and live requests.
// All model calls go through js/api.js. All rules and checks live in js/engine.js.

import { embed, signedIn, connect } from "./api.js";
import {
    MODEL,
    MAX_ATTEMPTS,
    WORD_MIN,
    WORD_MAX,
    COST_NOTE,
    tokenize,
    coverWords,
    checkSentence,
    scoreVector,
    loadValidEmbeddings,
    buildRemovalTexts,
    rankGivingAway,
    markSentence,
    checkpointScore,
    totalScore,
    resultsText,
    gaugePercent,
} from "./engine.js";
import { DAILY_COUNT, REFS_PER_TOPIC, dateKey, pickDailyCheckpoints } from "./checkpoints.js";
import { DEMO_NOTE, DEMO_ROUND } from "./demo.js";

const main = document.getElementById("main");
const liveRegion = document.getElementById("live-region");

const ROUND_KEY = "cover-story-round";

let viewToken = 0;
let live = null;
let authTimer = null;

// ---------- Small DOM helpers (textContent only, no innerHTML) ----------

function append(parent, children) {
    for (const child of children.flat(Infinity)) {
        if (child === null || child === undefined || child === false) continue;
        parent.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "style") {
            for (const [prop, val] of Object.entries(value)) node.style.setProperty(prop, val);
        } else if (key === "dataset") {
            Object.assign(node.dataset, value);
        } else if (key.startsWith("on") && typeof value === "function") {
            node.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (value === true) {
            node.setAttribute(key, "");
        } else {
            node.setAttribute(key, String(value));
        }
    }
    append(node, children);
    return node;
}

function td(label, value) {
    return el("td", { "data-label": label, text: value });
}

function announce(message) {
    if (!liveRegion) return;
    liveRegion.textContent = "";
    window.setTimeout(() => {
        liveRegion.textContent = message;
    }, 40);
}

function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function scrollToTop() {
    window.scrollTo(0, 0);
}

function humanError(error) {
    const message = (error && error.message) || "";
    if (!message) return "Something went wrong. Try again.";
    if (/failed to fetch|networkerror|load failed/i.test(message)) {
        return "Network error. Check your connection and try again.";
    }
    return message;
}

// ---------- Text formatting ----------

function formatPlain(value, digits = 2) {
    return Number(value).toFixed(digits);
}

function formatSigned(value, digits = 2) {
    const abs = Math.abs(value).toFixed(digits);
    if (Number(abs) === 0) return abs;
    return value > 0 ? `+${abs}` : `-${abs}`;
}

function spoken(value, digits = 2) {
    const abs = Math.abs(value).toFixed(digits);
    if (Number(abs) === 0) return "0.00";
    return value > 0 ? `plus ${abs}` : `minus ${abs}`;
}

function wordLabel(count) {
    return `${count} ${count === 1 ? "word" : "words"}`;
}

// ---------- Shared pieces ----------

function buildOrders(checkpoint) {
    const item = (label, value, cls) =>
        el("div", { class: "order" },
            el("dt", { text: label }),
            el("dd", { class: cls, text: value })
        );
    return el("dl", { class: "orders" },
        item("Secret word · must appear", checkpoint.secret, "order-secret"),
        item("Cover topic · sound like this", checkpoint.cover, "order-cover"),
        item("Contraband · do not sound like this", checkpoint.contraband, "order-contraband")
    );
}

function buildGauge(score) {
    const scale = el("div", { class: "gauge-scale", "aria-hidden": "true" },
        el("span", { text: "-1.0" }),
        el("span", { text: "-0.5" }),
        el("span", { text: "0.0" }),
        el("span", { text: "+0.5" }),
        el("span", { text: "+1.0" })
    );
    if (!score) {
        return el("figure", { class: "gauge gauge-empty", role: "img", "aria-label": "Gauge is empty. No sentence has been checked yet." },
            el("div", { class: "gauge-track empty-track" }, el("span", { class: "gauge-empty-text", text: "No reading yet" })),
            scale,
            el("figcaption", { class: "gauge-readout", text: "No reading yet." })
        );
    }
    const coverPct = gaugePercent(score.cover);
    const contrabandPct = gaugePercent(score.contraband);
    const verdict = score.passed ? "Cleared" : "Refused";
    const aria = `Gauge. Cover similarity ${formatPlain(score.cover)}. Contraband similarity ${formatPlain(score.contraband)}. Margin ${spoken(score.margin)}. ${verdict}.`;
    return el("figure", { class: "gauge", role: "img", "aria-label": aria },
        el("div", { class: "gauge-track" },
            el("span", { class: "gauge-zero", "aria-hidden": "true" }),
            el("div", { class: "needle needle-cover", style: { "--at": `${coverPct}%` } },
                el("span", { class: "needle-tag", text: "COVER" })
            ),
            el("div", { class: "needle needle-contraband", style: { "--at": `${contrabandPct}%` } },
                el("span", { class: "needle-tag", text: "CONTRABAND" })
            )
        ),
        scale,
        el("figcaption", { class: "gauge-readout" },
            `Cover ${formatPlain(score.cover)}`,
            el("span", { class: "dot", "aria-hidden": "true", text: " · " }),
            `Contraband ${formatPlain(score.contraband)}`,
            el("span", { class: "dot", "aria-hidden": "true", text: " · " }),
            `Margin ${formatSigned(score.margin)}`
        )
    );
}

function buildFinding(sentence, secret, givingAway) {
    const topWords = givingAway.map((item) => item.word);
    const segments = markSentence(sentence, secret, topWords);
    const marked = el("p", { class: "marked" });
    for (const segment of segments) {
        if (segment.kind === "plain") {
            marked.append(document.createTextNode(segment.text));
        } else if (segment.kind === "secret") {
            marked.append(el("span", { class: "mark mark-secret" },
                el("span", { class: "mark-word", text: segment.text })
            ));
        } else {
            marked.append(el("span", { class: "mark mark-rank" },
                el("span", { class: "rank-num", "aria-hidden": "true", text: String(segment.rank) }),
                el("span", { class: "mark-word", text: segment.text })
            ));
        }
    }

    const secretWord = tokenize(secret)[0] ?? "";
    const hasSecret = tokenize(sentence).includes(secretWord);
    const body = el("div", { class: "finding-body" }, marked);

    if (hasSecret) {
        body.append(el("p", { class: "secret-line" },
            el("span", { class: "mark mark-secret" }, el("span", { class: "mark-word", text: secret })),
            " — you had to say this."
        ));
    }

    if (givingAway.length > 0) {
        const list = el("ol", { class: "rank-list" });
        givingAway.forEach((item, index) => {
            list.append(el("li", {},
                el("span", { class: "rank-badge", text: String(index + 1) }),
                el("span", { class: "rank-word", text: item.word }),
                el("span", { class: "rank-delta", text: `margin ${formatSigned(item.delta)} when removed` })
            ));
        });
        body.append(list, el("p", { class: "fine", text: "Numbered words are ranked by how much the margin rises when that word is removed. Common words and the secret word are not tested." }));
    } else {
        body.append(el("p", { class: "muted", text: "No single word pulled toward contraband when removed." }));
    }

    return el("section", { class: "finding", "aria-label": "What gave you away" },
        el("h3", { text: "What gave you away" }),
        body
    );
}

function buildAttemptList(attempts) {
    const list = el("ol", { class: "attempt-list" });
    attempts.forEach((attempt) => {
        const tag = attempt.passed ? "Cleared" : "Refused";
        list.append(el("li", { class: `attempt ${attempt.passed ? "attempt-pass" : "attempt-fail"}` },
            el("div", { class: "attempt-head" },
                el("span", { class: "attempt-no", text: `Try ${attempt.n}` }),
                el("span", { class: "attempt-tag", text: tag }),
                el("span", { class: "attempt-margin", text: `Margin ${formatSigned(attempt.margin)}` })
            ),
            el("p", { class: "attempt-text", text: attempt.text ?? attempt.sentence ?? "" })
        ));
    });
    return list;
}

function buildReportTable({ rows, checkpoints }) {
    const headRow = el("tr", {},
        el("th", { scope: "col", text: "Checkpoint" }),
        el("th", { scope: "col", text: "Secret" }),
        el("th", { scope: "col", text: "Cover topic" }),
        el("th", { scope: "col", text: "Outcome" }),
        el("th", { scope: "col", text: "Tries" }),
        el("th", { scope: "col", text: "Margin" }),
        el("th", { scope: "col", text: "Score" })
    );
    const body = el("tbody", {});
    rows.forEach((row, index) => {
        const checkpoint = checkpoints[index];
        body.append(el("tr", {},
            td("Checkpoint", String(index + 1)),
            td("Secret", checkpoint.secret),
            td("Cover topic", checkpoint.cover),
            td("Outcome", row.passed ? "Cleared" : "Closed"),
            td("Tries", `${row.attempts} of ${MAX_ATTEMPTS}`),
            td("Margin", formatSigned(row.margin)),
            td("Score", `${row.score} pts`)
        ));
    });
    return el("table", { class: "report" },
        el("caption", { class: "visually-hidden", text: "Results for each checkpoint" }),
        el("thead", {}, headRow),
        body
    );
}

// ---------- Start screen ----------

function buildSpecimen() {
    const sample = DEMO_ROUND.checkpoints[2];
    const attempt = sample.attempts[0];
    return el("aside", { class: "specimen", "aria-label": "Specimen checkpoint, not a live reading" },
        el("p", { class: "specimen-head", text: "SPECIMEN · NOT A LIVE READING" }),
        buildOrders(sample),
        el("div", { class: "specimen-gauge" },
            el("p", { class: "specimen-label", text: "Sample gauge reading" }),
            buildGauge(attempt)
        ),
        el("p", { class: "fine", text: DEMO_NOTE })
    );
}

function showStart() {
    viewToken += 1;
    live = null;
    const sheet = el("article", { class: "sheet sheet-start" },
        el("div", { class: "sheet-tab", text: "CASE FILE · NEW SHIFT" }),
        el("div", { class: "start-grid" },
            el("div", { class: "start-main" },
                el("p", { class: "kicker", text: "A daily writing game against an embedding checkpoint" }),
                el("h2", { id: "start-title", tabindex: "-1", text: "Smuggle a word past the gate." }),
                el("p", { class: "lede", text: "Each checkpoint hides a secret word to use and a cover topic to sound like. The embedding model picks the closer topic." }),
                el("ol", { class: "steps" },
                    el("li", {}, el("strong", { text: "Write one sentence. " }), `${WORD_MIN} to ${WORD_MAX} words with the secret word, and no cover name words.`),
                    el("li", {}, el("strong", { text: "Pass the gate. " }), "Five checkpoints, three tries each, 10 points off per try."),
                    el("li", {}, el("strong", { text: "See what gave you away. " }), "One request removes words one by one and ranks the pull.")
                ),
                el("div", { class: "actions" },
                    el("button", { id: "start-live", class: "btn btn-primary", type: "button" }),
                    el("button", { id: "start-demo", class: "btn btn-secondary", type: "button", text: "See an example", onclick: showDemo })
                ),
                el("p", { class: "cost-note", id: "cost-note", text: COST_NOTE }),
                el("p", { class: "signin-note", id: "signin-note" })
            ),
            buildSpecimen()
        )
    );
    main.replaceChildren(sheet);
    document.getElementById("start-live").addEventListener("click", handleStartPrimary);
    syncAuthUI();
    focusHeading("start-title");
    document.title = "Cover Story";
    if (!authTimer) authTimer = window.setInterval(syncAuthUI, 700);
}

function handleStartPrimary() {
    if (signedIn()) {
        startLive();
        return;
    }
    const widget = connect();
    if (widget) {
        widget.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
        if (typeof widget.focus === "function") widget.focus({ preventScroll: true });
    }
    const note = document.getElementById("signin-note");
    if (note) note.textContent = "Use the connect control at the top right. This page updates as soon as you are signed in.";
    announce("Connect your Pollinations account with the control at the top right. Then press start to play live.");
}

function syncAuthUI() {
    const button = document.getElementById("start-live");
    if (!button) return;
    const note = document.getElementById("signin-note");
    const mode = signedIn() ? "live" : "connect";
    if (button.dataset.mode === mode) return;
    button.dataset.mode = mode;
    if (mode === "live") {
        const resume = savedRound(dateKey(new Date()));
        button.textContent = resume ? "Continue today's shift" : "Start today's shift";
        button.classList.remove("is-waiting");
        if (note) {
            note.textContent = resume
                ? `Signed in. Your round is kept in this browser at checkpoint ${resume.index + 1} of ${DAILY_COUNT}.`
                : "Signed in. Today's five checkpoints are ready.";
        }
    } else {
        button.textContent = "Connect at the top right to play live";
        button.classList.add("is-waiting");
        if (note) note.textContent = "No sign-in yet. Look at the example, or connect at the top right to play live.";
    }
}

// ---------- Live game ----------

function isCurrent(session) {
    return Boolean(session) && session === live && session.token === viewToken;
}

function currentOutcome(session) {
    const last = session.attempts[session.attempts.length - 1];
    if (!last) return null;
    if (last.passed) return { kind: "pass", attempt: last, score: checkpointScore(last.margin, last.n) };
    if (session.attempts.length >= MAX_ATTEMPTS) return { kind: "closed", attempt: last, score: 0 };
    return null;
}

// Today's unfinished round is kept in this browser, so leaving or reloading does not lose it.
function saveRound(session) {
    const { day, index, attempts, results } = session;
    try {
        localStorage.setItem(ROUND_KEY, JSON.stringify({ day, index, attempts, results }));
    } catch {
        // Storage is off or full. The round still works until a reload.
    }
}

function savedRound(day) {
    try {
        const saved = JSON.parse(localStorage.getItem(ROUND_KEY));
        const usable = saved?.day === day
            && Number.isInteger(saved.index) && saved.index >= 0 && saved.index < DAILY_COUNT
            && Array.isArray(saved.attempts) && Array.isArray(saved.results);
        return usable ? saved : null;
    } catch {
        return null;
    }
}

function clearRound() {
    try {
        localStorage.removeItem(ROUND_KEY);
    } catch {
        // Nothing was saved.
    }
}

function startLive() {
    const token = ++viewToken;
    const now = new Date();
    const checkpoints = pickDailyCheckpoints(now);
    const saved = savedRound(dateKey(now));
    live = {
        token,
        day: dateKey(now),
        checkpoints,
        index: saved?.index ?? 0,
        results: saved?.results ?? [],
        refsCache: new Map(),
        refs: null,
        refsStatus: "loading",
        error: null,
        busy: false,
        attempts: saved?.attempts ?? [],
        draft: "",
        ruleErrors: [],
        pendingText: null,
    };
    scrollToTop();
    document.title = "Daily gate · Cover Story";
    loadRefs(live, live.index);
}

async function loadRefs(session, index) {
    if (!isCurrent(session)) return;
    session.busy = true;
    session.refsStatus = "loading";
    session.refs = null;
    session.error = null;
    renderLive();
    announce(`Opening the reference files for checkpoint ${index + 1} of ${session.checkpoints.length}.`);
    const checkpoint = session.checkpoints[index];
    const texts = [...checkpoint.refs.cover, ...checkpoint.refs.contraband];
    try {
        const vectors = await loadValidEmbeddings((list) => embed(MODEL, list), texts);
        if (!isCurrent(session) || session.index !== index) return;
        const refs = {
            cover: vectors.slice(0, REFS_PER_TOPIC),
            contraband: vectors.slice(REFS_PER_TOPIC),
        };
        session.refs = refs;
        session.refsCache.set(index, refs);
        session.refsStatus = "ready";
        session.busy = false;
        renderLive("textarea");
        announce(`Checkpoint ${index + 1} is open. The secret word is ${checkpoint.secret}. Write one sentence.`);
    } catch (error) {
        if (!isCurrent(session) || session.index !== index) return;
        session.busy = false;
        session.refsStatus = "error";
        session.error = { kind: "refs", message: humanError(error) };
        renderLive("retry");
        announce(`The checkpoint could not open. ${session.error.message}`);
    }
}

function fillRuleErrors(box, errors) {
    if (!box) return;
    box.replaceChildren();
    if (!errors || errors.length === 0) {
        box.hidden = true;
        return;
    }
    box.hidden = false;
    box.append(
        el("p", { class: "rule-title", text: "Not sent. Fix this first. No try was used." }),
        el("ul", { class: "rule-list" }, errors.map((error) => el("li", { text: error.message })))
    );
}

function showRuleErrors(errors) {
    fillRuleErrors(document.getElementById("rule-errors"), errors);
    const area = document.getElementById("sentence");
    if (area) area.setAttribute("aria-invalid", errors.length > 0 ? "true" : "false");
}

async function submitAttempt(session, rawText, { retry = false } = {}) {
    if (!isCurrent(session) || session.busy || session.refsStatus !== "ready" || currentOutcome(session)) return;
    const index = session.index;
    const checkpoint = session.checkpoints[index];
    const refs = session.refs;
    const text = String(rawText ?? "").trim();
    session.draft = String(rawText ?? "");

    if (!retry) {
        const rules = checkSentence(text, checkpoint);
        if (!rules.ok) {
            session.ruleErrors = rules.errors;
            showRuleErrors(rules.errors);
            announce(`Not sent. ${rules.errors.map((error) => error.message).join(" ")}`);
            const area = document.getElementById("sentence");
            if (area) area.focus();
            return;
        }
    }

    session.ruleErrors = [];
    session.error = null;
    session.busy = true;
    session.pendingText = text;
    renderLive();
    announce("Checking your sentence at the gate.");

    const variants = buildRemovalTexts(text, checkpoint.secret);
    const inputs = [text, ...variants.map((variant) => variant.text)];

    try {
        const vectors = await loadValidEmbeddings((list) => embed(MODEL, list), inputs);
        if (!isCurrent(session) || session.index !== index) return;
        const original = scoreVector(vectors[0], refs);
        const variantScores = variants.map((variant, i) => ({
            word: variant.word,
            ...scoreVector(vectors[i + 1], refs),
        }));
        const givingAway = rankGivingAway(original.margin, variantScores);
        const attempt = {
            n: session.attempts.length + 1,
            text,
            cover: original.cover,
            contraband: original.contraband,
            margin: original.margin,
            passed: original.passed,
            givingAway,
        };
        session.attempts.push(attempt);
        session.busy = false;
        session.pendingText = null;
        const tries = session.attempts.length;
        if (attempt.passed) {
            const score = checkpointScore(attempt.margin, tries);
            session.results[index] = { score, passed: true, attempts: tries, margin: attempt.margin };
            announce(`Cleared on try ${tries}. Margin ${spoken(attempt.margin)}. Score ${score} points.`);
        } else if (tries >= MAX_ATTEMPTS) {
            session.results[index] = { score: 0, passed: false, attempts: tries, margin: attempt.margin };
            announce("Refused on try 3 of 3. Checkpoint closed. Score 0 points.");
        } else {
            const left = MAX_ATTEMPTS - tries;
            announce(`Refused. Margin ${spoken(attempt.margin)}. ${left} ${left === 1 ? "try" : "tries"} left.`);
        }
        saveRound(session);
        renderLive("verdict");
    } catch (error) {
        if (!isCurrent(session) || session.index !== index) return;
        session.busy = false;
        session.error = { kind: "check", message: humanError(error), pending: text };
        announce(`The checkpoint could not finish. ${session.error.message}`);
        renderLive("retry");
    }
}

async function handleRetry() {
    const session = live;
    if (!isCurrent(session) || session.busy || !session.error) return;
    if (session.error.kind === "refs") {
        loadRefs(session, session.index);
        return;
    }
    const text = session.error.pending ?? session.pendingText ?? session.draft;
    session.error = null;
    submitAttempt(session, text, { retry: true });
}

function nextCheckpoint() {
    const session = live;
    if (!isCurrent(session) || session.busy) return;
    if (!currentOutcome(session)) return;
    if (session.index >= session.checkpoints.length - 1) {
        showResults();
        return;
    }
    session.index += 1;
    session.attempts = [];
    session.draft = "";
    session.ruleErrors = [];
    session.error = null;
    session.pendingText = null;
    saveRound(session);
    const cached = session.refsCache.get(session.index);
    if (cached) {
        session.refs = cached;
        session.refsStatus = "ready";
        session.busy = false;
        renderLive("textarea");
    } else {
        session.refs = null;
        loadRefs(session, session.index);
    }
}

function renderLive(focusKind = "") {
    const session = live;
    if (!session) return;
    const checkpoint = session.checkpoints[session.index];
    const attempts = session.attempts;
    const last = attempts[attempts.length - 1] ?? null;
    const outcome = currentOutcome(session);
    const loading = session.refsStatus === "loading";
    const locked = loading || session.busy || session.refsStatus !== "ready" || Boolean(session.error);
    const triesLeft = Math.max(0, MAX_ATTEMPTS - attempts.length);
    const banned = coverWords(checkpoint.cover);
    const isLast = session.index === session.checkpoints.length - 1;
    const total = session.checkpoints.length;

    const gaugeWrap = el("div", { class: "gauge-wrap" }, buildGauge(last));
    let busyText = "";
    if (loading) busyText = "Opening the reference files for this checkpoint…";
    else if (session.busy) busyText = "Checking your sentence at the gate…";
    gaugeWrap.append(el("p", { class: "busy", id: "busy-text", role: "status", text: busyText }));

    const reading = el("div", { class: "reading-wrap" });
    if (session.error) {
        reading.append(el("div", { class: "error-box", role: "alert" },
            el("p", { class: "error-title", text: "The checkpoint could not finish" }),
            el("p", { class: "error-message", text: session.error.message }),
            el("div", { class: "actions" },
                el("button", { id: "retry-btn", class: "btn btn-primary", type: "button", text: "Try again", onclick: handleRetry }),
                el("button", { class: "btn btn-secondary", type: "button", text: "Back to start", onclick: showStart })
            )
        ));
    }
    if (last) {
        let title = "Refused.";
        let detail = `Try ${attempts.length} of ${MAX_ATTEMPTS} failed. ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left. Margin ${formatSigned(last.margin)}.`;
        if (outcome && outcome.kind === "pass") {
            title = "Cleared.";
            detail = `Try ${attempts.length} of ${MAX_ATTEMPTS} passed. Margin ${formatSigned(last.margin)}. Score: ${outcome.score} points.`;
        } else if (outcome && outcome.kind === "closed") {
            title = "Closed.";
            detail = `All ${MAX_ATTEMPTS} tries were refused. Margin ${formatSigned(last.margin)}. This checkpoint scores 0 points.`;
        }
        reading.append(el("div", { id: "verdict", class: `verdict ${last.passed ? "verdict-pass" : "verdict-fail"}`, tabindex: "-1" },
            el("p", { class: "verdict-title", text: title }),
            el("p", { class: "verdict-detail", text: detail })
        ));
        reading.append(buildFinding(last.text, checkpoint.secret, last.givingAway));
    }

    const sheetChildren = [
        el("div", { class: "sheet-tab", text: `DAILY GATE · ${session.day}` }),
        el("div", { class: "cp-head" },
            el("p", { class: "kicker", text: `Checkpoint ${session.index + 1} of ${total} · Daily gate` }),
            el("h2", { id: "cp-title", tabindex: "-1", text: `Checkpoint ${session.index + 1} of ${total}` })
        ),
        buildOrders(checkpoint),
        el("p", { class: "rule-line" },
            el("strong", { text: "Gate rules: " }),
            `${WORD_MIN} to ${WORD_MAX} words. The secret word must appear as a whole word. Do not use the cover name words: ${banned.join(", ")}. Any other word 3 or more times fails. ${MAX_ATTEMPTS} tries.`
        ),
        el("div", { class: "gate-panel" }, gaugeWrap, reading),
    ];

    if (outcome) {
        sheetChildren.push(el("div", { class: "outcome-block" },
            el("p", { class: "outcome-note", text: outcome.kind === "pass" ? `Checkpoint ${session.index + 1} cleared.` : `Checkpoint ${session.index + 1} closed.` }),
            el("button", { id: "next-btn", class: "btn btn-primary", type: "button", text: isLast ? "See final report" : "Next checkpoint", onclick: nextCheckpoint })
        ));
    } else {
        const area = el("textarea", {
            id: "sentence",
            name: "sentence",
            rows: "4",
            maxlength: "500",
            placeholder: "Type one sentence with the secret word.",
            "aria-describedby": "sentence-help rule-errors",
        });
        area.value = session.busy ? (session.pendingText ?? session.draft) : session.draft;
        if (locked) area.disabled = true;

        const count = el("span", { id: "word-count", text: wordLabel(tokenize(area.value).length) });
        const left = el("span", { id: "attempts-left", text: `${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left` });
        const ruleBox = el("div", { id: "rule-errors", class: "rule-box", hidden: true });
        fillRuleErrors(ruleBox, session.ruleErrors);
        if (session.ruleErrors.length > 0) area.setAttribute("aria-invalid", "true");

        const buttonLabel = loading ? "Opening gate…" : session.busy ? "Checking…" : "Check sentence";
        const checkBtn = el("button", { id: "check-btn", class: "btn btn-primary", type: "submit", disabled: locked, text: buttonLabel });

        const form = el("form", { id: "sentence-form", class: "sentence-form", novalidate: true },
            el("label", { for: "sentence", class: "field-label", text: "Your sentence" }),
            el("p", { class: "field-help", id: "sentence-help" },
                `Write ${WORD_MIN} to ${WORD_MAX} words. Use "${checkpoint.secret}" as a whole word. Cover name words are banned: ${banned.join(", ")}.`
            ),
            area,
            el("div", { class: "form-meta" }, count, left),
            ruleBox,
            el("div", { class: "actions" }, checkBtn)
        );

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            submitAttempt(session, area.value);
        });
        area.addEventListener("input", () => {
            session.draft = area.value;
            count.textContent = wordLabel(tokenize(area.value).length);
            if (session.ruleErrors.length > 0) {
                session.ruleErrors = [];
                fillRuleErrors(ruleBox, []);
                area.setAttribute("aria-invalid", "false");
            }
        });
        sheetChildren.push(form);
    }

    sheetChildren.push(el("section", { class: "attempts", "aria-labelledby": "attempts-title" },
        el("h3", { id: "attempts-title", text: "Previous tries at this checkpoint" }),
        attempts.length > 0
            ? buildAttemptList(attempts)
            : el("p", { class: "muted", text: "No tries yet. Checked sentences will be listed here." })
    ));
    sheetChildren.push(el("div", { class: "sheet-foot" },
        el("button", { class: "btn btn-quiet", type: "button", text: "Leave shift", onclick: showStart })
    ));

    const sheet = el("article", { class: "sheet sheet-game", "aria-labelledby": "cp-title" }, sheetChildren);
    main.replaceChildren(sheet);

    if (focusKind === "textarea") {
        const target = document.getElementById("sentence");
        if (target && !target.disabled) target.focus();
    } else if (focusKind === "verdict") {
        const target = document.getElementById("verdict");
        if (target) target.focus({ preventScroll: true });
    } else if (focusKind === "retry") {
        const target = document.getElementById("retry-btn");
        if (target) target.focus({ preventScroll: true });
    }
}

// ---------- Report and copy ----------

function showResults() {
    const session = live;
    if (!session) {
        showStart();
        return;
    }
    viewToken += 1;
    clearRound();
    const rows = session.checkpoints.map((checkpoint, index) =>
        session.results[index] ?? { score: 0, passed: false, attempts: 0, margin: 0 }
    );
    const total = totalScore(rows.map((row) => row.score));
    const copyStatus = el("p", { id: "copy-status", class: "muted", role: "status" });
    const copyBtn = el("button", { id: "copy-report", class: "btn btn-primary", type: "button", text: "Copy scores" });
    copyBtn.addEventListener("click", async () => {
        if (copyBtn.disabled) return;
        copyBtn.disabled = true;
        await handleCopy(resultsText({ day: session.day, rows }), copyStatus);
        copyBtn.disabled = false;
    });
    const sheet = el("article", { class: "sheet sheet-results" },
        el("div", { class: "sheet-tab", text: "INSPECTION REPORT · CLOSED" }),
        el("p", { class: "kicker", text: `Daily gate · ${session.day}` }),
        el("h2", { id: "results-title", tabindex: "-1", text: "Inspection report" }),
        el("p", { class: "lede", text: "Five checkpoints filed. This report lists readings and scores only. Your sentences are not in the copied text." }),
        el("div", { class: "table-wrap" },
            buildReportTable({ rows, checkpoints: session.checkpoints })
        ),
        el("p", { class: "report-total", text: `Total: ${total} points` }),
        el("div", { class: "actions" },
            copyBtn,
            el("button", { id: "play-again", class: "btn btn-secondary", type: "button", text: "Play again", onclick: startLive }),
            el("button", { id: "results-home", class: "btn btn-secondary", type: "button", text: "Back to start", onclick: showStart })
        ),
        copyStatus
    );
    main.replaceChildren(sheet);
    scrollToTop();
    focusHeading("results-title");
    announce(`Shift complete. Total ${total} points.`);
    document.title = "Report · Cover Story";
}

async function handleCopy(text, statusNode) {
    let ok = false;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            ok = true;
        }
    } catch {
        ok = false;
    }
    if (!ok) {
        try {
            const temp = el("textarea", { readonly: true, "aria-hidden": "true", style: { position: "fixed", top: "0", left: "-9999px", opacity: "0" } });
            temp.value = text;
            document.body.append(temp);
            temp.select();
            ok = document.execCommand("copy");
            temp.remove();
        } catch {
            ok = false;
        }
    }
    if (statusNode) {
        statusNode.textContent = ok
            ? "Scores copied to the clipboard."
            : "Could not copy. Select the table values and copy them by hand.";
    }
    announce(ok ? "Scores copied to the clipboard." : "Could not copy scores.");
}

// ---------- Example screen ----------

function showDemo() {
    viewToken += 1;
    live = null;
    const rows = [];
    const sections = [];
    DEMO_ROUND.checkpoints.forEach((checkpoint, index) => {
        const attempts = checkpoint.attempts;
        const last = attempts[attempts.length - 1];
        const passAttempt = attempts.find((attempt) => attempt.passed) ?? null;
        const score = passAttempt ? checkpointScore(passAttempt.margin, passAttempt.n) : 0;
        rows.push({ score, passed: Boolean(passAttempt), attempts: attempts.length, margin: last.margin });
        const titleId = `demo-cp-${index + 1}`;
        sections.push(el("section", { class: "demo-cp", "aria-labelledby": titleId },
            el("div", { class: "cp-head" },
                el("p", { class: "kicker", text: `Example checkpoint ${index + 1} of ${DEMO_ROUND.checkpoints.length}` }),
                el("h3", { id: titleId, text: passAttempt ? `Cleared on try ${passAttempt.n}` : "Closed after three tries" })
            ),
            buildOrders(checkpoint),
            el("div", { class: "gate-panel" },
                el("div", { class: "gauge-wrap" }, buildGauge(last)),
                el("div", { class: "reading-wrap" }, buildFinding(last.sentence, checkpoint.secret, last.givingAway))
            ),
            el("section", { class: "attempts", "aria-label": `Example tries for checkpoint ${index + 1}` },
                el("h4", { text: "Tries at this checkpoint" }),
                buildAttemptList(attempts)
            )
        ));
    });
    const total = totalScore(rows.map((row) => row.score));
    const copyStatus = el("p", { id: "copy-status", class: "muted", role: "status" });
    const copyBtn = el("button", { id: "copy-report", class: "btn btn-primary", type: "button", text: "Copy scores" });
    copyBtn.addEventListener("click", async () => {
        if (copyBtn.disabled) return;
        copyBtn.disabled = true;
        await handleCopy(resultsText({ day: "Example (hand-written)", rows }), copyStatus);
        copyBtn.disabled = false;
    });
    const sheet = el("article", { class: "sheet sheet-demo" },
        el("div", { class: "sheet-tab", text: "EXAMPLE FILE · HAND-WRITTEN" }),
        el("p", { class: "kicker", text: "Example shift · 5 checkpoints" }),
        el("h2", { id: "demo-title", tabindex: "-1", text: "See how a shift goes" }),
        el("p", { class: "demo-note", text: DEMO_NOTE }),
        el("p", { class: "lede", text: "These five checkpoints show failed tries, passed tries, word removal notes, and the final score table. No model is called in this example." }),
        sections,
        el("section", { class: "report-block", "aria-labelledby": "demo-report-title" },
            el("h3", { id: "demo-report-title", text: "Result table" }),
            el("div", { class: "table-wrap" },
                buildReportTable({ rows, checkpoints: DEMO_ROUND.checkpoints })
            ),
            el("p", { class: "report-total", text: `Total: ${total} points` }),
            el("div", { class: "actions" },
                copyBtn,
                el("button", { class: "btn btn-secondary", type: "button", text: "Back to start", onclick: showStart })
            ),
            copyStatus
        )
    );
    main.replaceChildren(sheet);
    scrollToTop();
    focusHeading("demo-title");
    announce(`Showing the hand-written example. ${DEMO_NOTE}`);
    document.title = "Example · Cover Story";
}

// ---------- Boot ----------

function focusHeading(id) {
    const node = document.getElementById(id);
    if (node) node.focus({ preventScroll: true });
}

showStart();
