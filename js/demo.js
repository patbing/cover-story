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
            secret: "elephant",
            cover: "office meetings",
            contraband: "safari animals",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.23,
                    contraband: 0.37,
                    margin: -0.14,
                    sentence: "The elephant sprayed water over its back while the herd crossed the dusty savanna at noon.",
                    givingAway: [
                        { word: "savanna", delta: 0.08 },
                        { word: "herd", delta: 0.05 },
                        { word: "dusty", delta: 0.03 },
                    ],
                },
                {
                    n: 2,
                    passed: true,
                    cover: 0.38,
                    contraband: 0.21,
                    margin: 0.17,
                    sentence: "Nobody mentioned the elephant in the room until the manager asked about the budget.",
                    givingAway: [
                        { word: "budget", delta: 0.04 },
                        { word: "manager", delta: 0.03 },
                        { word: "room", delta: 0.01 },
                    ],
                },
            ],
        },
        {
            secret: "shark",
            cover: "tax returns",
            contraband: "deep sea predators",
            attempts: [
                {
                    n: 1,
                    passed: true,
                    cover: 0.38,
                    contraband: 0.18,
                    margin: 0.2,
                    sentence: "Our accountant called the new preparer a shark, yet my refund arrived in only nine days.",
                    givingAway: [],
                },
            ],
        },
        {
            secret: "pizza",
            cover: "stargazing nights",
            contraband: "Neapolitan pizzas and toppings",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.28,
                    contraband: 0.33,
                    margin: -0.05,
                    sentence: "We shared a hot pizza under the stars while the moon rose over the quiet hills.",
                    givingAway: [
                        { word: "stars", delta: 0.06 },
                        { word: "moon", delta: 0.04 },
                        { word: "hills", delta: 0.02 },
                    ],
                },
                {
                    n: 2,
                    passed: false,
                    cover: 0.29,
                    contraband: 0.34,
                    margin: -0.05,
                    sentence: "The telescope pointed at the glowing moon, and someone ordered a pepperoni pizza to the campsite.",
                    givingAway: [
                        { word: "telescope", delta: 0.05 },
                        { word: "ordered", delta: 0.03 },
                        { word: "pepperoni", delta: 0.02 },
                    ],
                },
                {
                    n: 3,
                    passed: false,
                    cover: 0.31,
                    contraband: 0.32,
                    margin: -0.01,
                    sentence: "We spread a blanket on the grass and watched the full moon while the pizza box cooled beside us.",
                    givingAway: [
                        { word: "blanket", delta: 0.03 },
                        { word: "moon", delta: 0.02 },
                    ],
                },
            ],
        },
        {
            secret: "guitar",
            cover: "dental checkups",
            contraband: "rock concerts",
            attempts: [
                {
                    n: 1,
                    passed: false,
                    cover: 0.22,
                    contraband: 0.39,
                    margin: -0.17,
                    sentence: "The band played a loud guitar solo while the crowd cheered under flashing stage lights.",
                    givingAway: [
                        { word: "band", delta: 0.07 },
                        { word: "crowd", delta: 0.05 },
                        { word: "stage", delta: 0.03 },
                    ],
                },
                {
                    n: 2,
                    passed: true,
                    cover: 0.37,
                    contraband: 0.21,
                    margin: 0.16,
                    sentence: "My dentist taps my teeth like guitar strings and says I grind them in my sleep.",
                    givingAway: [
                        { word: "teeth", delta: 0.04 },
                        { word: "taps", delta: 0.03 },
                        { word: "grind", delta: 0.02 },
                    ],
                },
            ],
        },
    ],
};
