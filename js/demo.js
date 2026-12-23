// A hand-written example round for visitors who are not signed in.
// The numbers and sentences are made by hand, not by a live model.

export const DEMO_NOTE = "Example, no sign-in needed. Written by hand, not live model output.";

export const DEMO_ROUND = {
    title: "Example shift",
    checkpoints: [
        {
            secret: "volcano",
            cover: "home cooking",
            contraband: "volcanoes and eruptions",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.24,
                    contraband: 0.35,
                    margin: -0.11,
                    sentence: "We gathered around the table for dinner while the volcano rumbled far beyond the hills.",
                    givingAway: [
                        { word: "rumbled", delta: 0.07 },
                        { word: "hills", delta: 0.03 },
                        { word: "far", delta: 0.02 },
                    ],
                },
                {
                    n: 2,
                    passed: true,
                    cover: 0.35,
                    contraband: 0.19,
                    margin: 0.16,
                    sentence: "The volcano shaped baking stone heats evenly, so tonight's dinner is a simple roast with herbs and warm bread.",
                    givingAway: [
                        { word: "shaped", delta: 0.03 },
                        { word: "stone", delta: 0.02 },
                        { word: "heats", delta: 0.01 },
                    ],
                },
            ],
        },
        {
            secret: "umbrella",
            cover: "morning gardening",
            contraband: "tax law and audits",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.19,
                    contraband: 0.41,
                    margin: -0.22,
                    sentence: "The tax auditor checked every receipt under a black umbrella and found three missing invoices.",
                    givingAway: [
                        { word: "auditor", delta: 0.1 },
                        { word: "receipt", delta: 0.06 },
                        { word: "invoices", delta: 0.05 },
                    ],
                },
                {
                    n: 2,
                    passed: false,
                    cover: 0.25,
                    contraband: 0.33,
                    margin: -0.08,
                    sentence: "She left the umbrella by the gate and forgot to file the income tax forms before lunch.",
                    givingAway: [
                        { word: "income", delta: 0.05 },
                        { word: "tax", delta: 0.04 },
                        { word: "forms", delta: 0.03 },
                    ],
                },
                {
                    n: 3,
                    passed: true,
                    cover: 0.37,
                    contraband: 0.2,
                    margin: 0.17,
                    sentence: "Dew still clings to the rose leaves, but she sets her umbrella beside the watering can and ignores the bills on the step.",
                    givingAway: [
                        { word: "bills", delta: 0.06 },
                        { word: "ignores", delta: 0.02 },
                        { word: "step", delta: 0.01 },
                    ],
                },
            ],
        },
        {
            secret: "bicycle",
            cover: "office spreadsheets",
            contraband: "deep sea creatures",
            attempts: [
                {
                    n: 1,
                    passed: true,
                    cover: 0.38,
                    contraband: 0.18,
                    margin: 0.2,
                    sentence: "She rode her bicycle to work early, opened the budget file, and totaled every column before the team meeting.",
                    givingAway: [],
                },
            ],
        },
        {
            secret: "coffee",
            cover: "mountain hiking",
            contraband: "stock market trading",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.25,
                    contraband: 0.39,
                    margin: -0.14,
                    sentence: "He drank his coffee at the camp table while checking stock prices and trading shares on his phone.",
                    givingAway: [
                        { word: "stock", delta: 0.08 },
                        { word: "prices", delta: 0.05 },
                        { word: "trading", delta: 0.04 },
                    ],
                },
                {
                    n: 2,
                    passed: true,
                    cover: 0.36,
                    contraband: 0.2,
                    margin: 0.16,
                    sentence: "After the long climb, he poured hot coffee from a thermos and watched the sun rise over the pine ridge.",
                    givingAway: [
                        { word: "rise", delta: 0.04 },
                        { word: "poured", delta: 0.02 },
                    ],
                },
            ],
        },
        {
            secret: "mirror",
            cover: "bread baking",
            contraband: "car engine repair",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.22,
                    contraband: 0.36,
                    margin: -0.14,
                    sentence: "She checked the engine oil, tightened a loose belt, and glanced at the mirror above the oven.",
                    givingAway: [
                        { word: "engine", delta: 0.07 },
                        { word: "belt", delta: 0.05 },
                        { word: "loose", delta: 0.03 },
                    ],
                },
                {
                    n: 2,
                    passed: false,
                    cover: 0.24,
                    contraband: 0.32,
                    margin: -0.08,
                    sentence: "She set the mirror beside the flour and waited for the mechanic to fix the leaking radiator hose.",
                    givingAway: [
                        { word: "mechanic", delta: 0.06 },
                        { word: "leaking", delta: 0.04 },
                        { word: "radiator", delta: 0.03 },
                    ],
                },
                {
                    n: 3,
                    passed: false,
                    cover: 0.27,
                    contraband: 0.31,
                    margin: -0.04,
                    sentence: "The mirror reflected the warm oven and rising dough, though she worried about the old car battery in the garage.",
                    givingAway: [
                        { word: "battery", delta: 0.05 },
                        { word: "car", delta: 0.03 },
                        { word: "garage", delta: 0.02 },
                    ],
                },
            ],
        },
    ],
};
