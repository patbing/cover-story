// Hand-written checkpoint pool. Each checkpoint has one secret word,
// one cover topic, one contraband topic, and four reference sentences per topic.
// The secret word is a well-known word that represents the contraband topic,
// and it appears in exactly one of the four contraband references.
// Five checkpoints are chosen from the pool for each local date.

export const REFS_PER_TOPIC = 4;
export const DAILY_COUNT = 5;

export const CHECKPOINTS = [
    {
        id: "volcano",
        secret: "volcano",
        cover: "home cooking",
        contraband: "volcanoes and eruptions",
        refs: {
            cover: [
                "She simmers onions and garlic in olive oil before adding the chopped tomatoes.",
                "The recipe calls for fresh basil, a pinch of salt, and ripe tomatoes.",
                "He bakes a simple dinner in a hot oven every Sunday evening.",
                "Grandma taught me how to knead dough and roll fresh pasta by hand.",
            ],
            contraband: [
                "The volcano erupted at dawn and sent a thick column of ash skyward.",
                "Lava flowed down the mountain slope and buried several small villages.",
                "Scientists monitor seismic tremors around the crater for signs of an eruption.",
                "Molten rock, steam, and poisonous gas burst from the vent during the blast.",
            ],
        },
    },
    {
        id: "shark",
        secret: "shark",
        cover: "tax returns",
        contraband: "deep sea predators",
        refs: {
            cover: [
                "She gathered every receipt and sorted them into labeled folders for the accountant.",
                "The tax preparer highlighted three deductions that could lower the amount owed.",
                "He filed the return online and received a refund two weeks later.",
                "Families rushed to submit their forms before the April deadline arrived.",
            ],
            contraband: [
                "A shark glides through the dark water searching for fish near the reef.",
                "Giant squid drift through the cold abyss far below the ocean surface.",
                "Anglerfish dangle a glowing lure to attract prey in the midnight zone.",
                "Deep sea jellyfish pulse silently where sunlight never reaches the ocean floor.",
            ],
        },
    },
    {
        id: "guitar",
        secret: "guitar",
        cover: "dental checkups",
        contraband: "rock concerts",
        refs: {
            cover: [
                "The dentist checked each tooth and polished the enamel with a tiny mirror.",
                "My hygienist flosses between every molar and reminds me to brush longer.",
                "The clinic scheduled a cleaning appointment and a fluoride treatment for Tuesday.",
                "He wore a paper bib while the chair leaned back under bright lights.",
            ],
            contraband: [
                "The guitar player stepped up to the microphone as the crowd roared.",
                "Stage lights swept over the arena while thousands of fans sang along.",
                "The band opened with a loud drum solo that shook the wooden floor.",
                "Cheers echoed through the stadium after the encore ended at midnight.",
            ],
        },
    },
    {
        id: "elephant",
        secret: "elephant",
        cover: "office meetings",
        contraband: "safari animals",
        refs: {
            cover: [
                "The manager opened the weekly meeting with a review of quarterly sales.",
                "Colleagues gathered around the conference table with laptops and paper cups of coffee.",
                "She shared her screen and walked the team through the new project timeline.",
                "The supervisor took notes while everyone debated the revised budget for an hour.",
            ],
            contraband: [
                "An elephant sprayed water over its back while the herd crossed the dusty plain.",
                "Giraffes stretched their long necks to nibble leaves from the tallest acacia trees.",
                "Zebras grazed beside the watering hole as wildebeest wandered past.",
                "A lion rested in the shade while antelopes kept a careful distance.",
            ],
        },
    },
    {
        id: "piano",
        secret: "piano",
        cover: "sofa showrooms",
        contraband: "jazz clubs",
        refs: {
            cover: [
                "The salesperson pointed out a velvet couch with deep cushions and wide arms.",
                "Shoppers wandered between rows of leather recliners and patterned loveseats.",
                "A navy sectional with a chaise fit perfectly against the showroom wall.",
                "Delivery takes six weeks, and the store offers free fabric swatches.",
            ],
            contraband: [
                "The piano player eased into a slow ballad as the room fell quiet.",
                "A saxophonist traded solos with the drummer during the late set.",
                "Dim lamps glowed above small tables while the quartet played until midnight.",
                "Patrons snapped their fingers on the offbeat and nodded along happily.",
            ],
        },
    },
    {
        id: "pizza",
        secret: "pizza",
        cover: "stargazing nights",
        contraband: "Neapolitan pizzas and toppings",
        refs: {
            cover: [
                "We spread a blanket on the grass and traced the Big Dipper overhead.",
                "A telescope pointed at Saturn revealed its bright rings and nearby moons.",
                "The campers waited for the meteor shower and counted every bright streak.",
                "Cool night air made the stars twinkle above the quiet pine trees.",
            ],
            contraband: [
                "A pizza blistered in the wood-fired oven and came out with charred edges.",
                "Fresh mozzarella, basil leaves, and tomato sauce topped the round dough.",
                "The baker stretched the dough by hand before adding pepperoni and olives.",
                "Neapolitan pies cook quickly at intense heat and arrive at the table piping hot.",
            ],
        },
    },
    {
        id: "tornado",
        secret: "tornado",
        cover: "laundry day",
        contraband: "severe storms",
        refs: {
            cover: [
                "She sorted the whites from the colors and poured lavender detergent into the machine.",
                "Clean towels flapped on the clothesline while the dryer tumbled socks indoors.",
                "He folded warm shirts and stacked them neatly on the ironing board.",
                "A missing sock turned up inside the duvet cover after the wash finished.",
            ],
            contraband: [
                "A tornado touched down in the empty field and lifted dust into the air.",
                "Dark clouds rolled across the valley and dropped heavy rain on the roofs.",
                "Thunder boomed overhead while lightning lit the sky every few seconds.",
                "Forecasters warned residents to stay indoors as the wind intensified.",
            ],
        },
    },
    {
        id: "cactus",
        secret: "cactus",
        cover: "salsa dancing",
        contraband: "desert plants",
        refs: {
            cover: [
                "The instructor demonstrated a quick turn and counted the beat out loud.",
                "Partners stepped forward and back in time with the bright brass music.",
                "She spun under her partner's arm and finished with a wide smile.",
                "Beginners practiced the basic footwork in rows across the wooden floor.",
            ],
            contraband: [
                "A tall cactus stood beside the trail and cast a narrow shadow on the sand.",
                "Desert wildflowers bloom briefly after rain and paint the hills yellow.",
                "Agave rosettes store water in thick leaves to survive the dry summer.",
                "Joshua trees stretch their spiky branches toward the bright desert sun.",
            ],
        },
    },
    {
        id: "snowman",
        secret: "snowman",
        cover: "summer picnics",
        contraband: "winter frost and snowmen",
        refs: {
            cover: [
                "They carried a wicker basket to the shady park and spread a checkered blanket.",
                "Cold lemonade and ripe watermelon slices tasted perfect under the warm sun.",
                "Ants marched toward a crumb of cornbread while the children played tag.",
                "A gentle breeze ruffled the paper napkins beside the plates of sandwiches.",
            ],
            contraband: [
                "Frost coated every windowpane and turned the garden grass silver before sunrise.",
                "The children rolled three snowballs and dressed a snowman with a red scarf.",
                "Icicles hung from the eaves while fresh snow blanketed the quiet street.",
                "Warm mittens and wool hats kept everyone cozy during the cold morning walk.",
            ],
        },
    },
    {
        id: "robot",
        secret: "robot",
        cover: "balcony gardening",
        contraband: "factory assembly lines",
        refs: {
            cover: [
                "She watered the basil and mint in clay pots before leaving for work.",
                "Tomato vines climbed the railing and leaned toward the afternoon sun.",
                "Fresh soil filled the window boxes beside a row of flowering herbs.",
                "A small watering can sat next to the trowel on the sunny ledge.",
            ],
            contraband: [
                "A robot arm welded door panels along the humming assembly line.",
                "Conveyor belts carried boxed parts from one station to the next.",
                "Workers in safety vests checked the finished engines before shipment.",
                "Sparks flew as metal frames moved steadily down the factory floor.",
            ],
        },
    },
    {
        id: "rocket",
        secret: "rocket",
        cover: "rush hour rides",
        contraband: "space launches",
        refs: {
            cover: [
                "Passengers packed the subway car and held tightly to the overhead strap.",
                "The crowded platform filled quickly when the morning train finally arrived.",
                "Commuters checked their watches and sighed as the signal lights turned red.",
                "She squeezed through the closing doors just before the bus pulled away.",
            ],
            contraband: [
                "The rocket lifted off the pad with a roar and climbed into the clouds.",
                "Mission control counted down the final seconds before ignition began.",
                "Boosters separated high above the Earth as the spacecraft gathered speed.",
                "Astronauts floated through the space station and waved at the camera.",
            ],
        },
    },
    {
        id: "treasure",
        secret: "treasure",
        cover: "garage sales",
        contraband: "buried gold and ancient maps",
        refs: {
            cover: [
                "Neighbors set folding tables across the driveway and priced old lamps and mugs.",
                "A cardboard box of paperback novels sold for two dollars before noon.",
                "Shoppers haggled over a scratched wooden chair and a dusty blender.",
                "Bright sticky notes marked every item in the crowded garage.",
            ],
            contraband: [
                "Generations of stories say a chest of gold lies buried beneath the old oak.",
                "A faded map marked the island cove with a crooked red cross.",
                "The farmer uncovered a handful of gold coins while plowing the lower field.",
                "The old parchment map showed a winding route to a hidden treasure.",
            ],
        },
    },
    {
        id: "dinosaur",
        secret: "dinosaur",
        cover: "computer help desks",
        contraband: "prehistoric bones and amber",
        refs: {
            cover: [
                "The support agent asked me to restart the laptop and check the cables.",
                "A friendly technician reset my password and cleared the browser cache.",
                "The printer jammed again, so I opened a ticket with the help desk.",
                "He walked me through the update while the frozen screen flickered.",
            ],
            contraband: [
                "A dinosaur skeleton towered over the museum hall as students sketched its ribs.",
                "Paleontologists brushed dust from fossil bones embedded in reddish sandstone.",
                "A polished amber stone held a tiny insect trapped inside for millions of years.",
                "Fossilized footprints in the mudstone record how a heavy creature walked.",
            ],
        },
    },
    {
        id: "crown",
        secret: "crown",
        cover: "tree pruning",
        contraband: "palace jewels and golden thrones",
        refs: {
            cover: [
                "The gardener trimmed dead branches from the oak with a pair of shears.",
                "He sawed a low limb to let more sunlight reach the garden below.",
                "Thick gloves protected her hands while she cleared twigs from the walkway.",
                "Fresh cuts on the maple oozed sap before the crew moved to the hedge.",
            ],
            contraband: [
                "A jeweled crown rested on a velvet cushion inside the glass case.",
                "Golden thrones stood at the far end of the marble hall.",
                "Attendants in bright uniforms opened the heavy doors for visiting guests.",
                "Rubies and emeralds sparkled on the palace walls beside framed portraits.",
            ],
        },
    },
    {
        id: "drum",
        secret: "drum",
        cover: "bathroom plumbing repairs",
        contraband: "marching bands and parades",
        refs: {
            cover: [
                "The plumber tightened the leaking pipe beneath the sink with a wrench.",
                "A steady drip from the faucet kept everyone awake until the washer was replaced.",
                "He snaked the clogged drain and rinsed the tub with hot water.",
                "Fresh sealant around the shower tiles stopped the damp spot on the ceiling.",
            ],
            contraband: [
                "The drum major raised a silver baton and the band stepped off together.",
                "Trumpets blared while colorful floats rolled slowly down the main street.",
                "Twirlers tossed shiny batons beneath bright balloons along the parade route.",
                "Spectators waved small flags as the marching band played a cheerful tune.",
            ],
        },
    },
    {
        id: "kangaroo",
        secret: "kangaroo",
        cover: "school backpack shopping",
        contraband: "Australian outback wildlife",
        refs: {
            cover: [
                "The purple backpack had padded straps and three zippered pockets for notebooks.",
                "She compared a polka-dot lunch bag with a plain blue one on the shelf.",
                "The store aisle overflowed with pencil cases, water bottles, and binders.",
                "A sturdy canvas bag with a side pocket for a water bottle cost twenty dollars.",
            ],
            contraband: [
                "A kangaroo hopped across the red dirt and paused beneath a gum tree.",
                "Koalas dozed in the forks of eucalyptus branches while the afternoon grew hot.",
                "Wombats emerged at dusk to forage for roots and grasses near their burrows.",
                "A flock of pink cockatoos wheeled over the dry creek bed at sunset.",
            ],
        },
    },
    {
        id: "penguin",
        secret: "penguin",
        cover: "fancy restaurant service",
        contraband: "Antarctic penguins and seals",
        refs: {
            cover: [
                "The waiter pulled out her chair and draped a linen napkin across her lap.",
                "A silver cloche lifted to reveal steaming scallops on a swirl of pea puree.",
                "The host seated the guests beside the tall window overlooking the harbor lights.",
                "Dessert arrived on a painted plate with a tiny candle and gold dust.",
            ],
            contraband: [
                "A penguin waddled across the ice and slid on its belly into the sea.",
                "Weddell seals hauled themselves onto the ice to rest in the pale sun.",
                "Snow petrels nested on the rocky cliffs above the frozen bay.",
                "Leopard seals patrolled the edge of the ice while krill swirled below.",
            ],
        },
    },
    {
        id: "spider",
        secret: "spider",
        cover: "porch decorations",
        contraband: "garden spiders and cobwebs",
        refs: {
            cover: [
                "We hung a paper wreath of autumn leaves on the front door.",
                "Small pumpkins lined the steps beside a pot of orange chrysanthemums.",
                "A string of warm lights twinkled around the railing after dusk.",
                "The wooden bench held three plump cushions and a cozy plaid blanket.",
            ],
            contraband: [
                "A spider spun a careful web between two stems of rosemary.",
                "Morning dew outlined the cobweb like a string of tiny glass beads.",
                "Ladybugs climbed the rose leaves while aphids hid beneath the buds.",
                "A large orb weaver waited at the center of its silver web for a fly.",
            ],
        },
    },
    {
        id: "banana",
        secret: "banana",
        cover: "comedy sketches",
        contraband: "tropical fruit markets",
        refs: {
            cover: [
                "The actor wore a fake mustache and tripped over a garden hose on cue.",
                "A silly sketch about a talking teapot had the whole audience giggling.",
                "The comedians swapped hats and improvised a song about grocery lists.",
                "Bright costumes and exaggerated accents made the short skit unforgettable.",
            ],
            contraband: [
                "A ripe banana sat between mangoes and papayas in a woven basket.",
                "Vendors piled bright pineapples into a pyramid beside the open-air stall.",
                "Juicy lychees and starfruit filled crates near the entrance of the market.",
                "Shoppers sampled sweet guava slices while palm trees shaded the busy lane.",
            ],
        },
    },
    {
        id: "iceberg",
        secret: "iceberg",
        cover: "salad bar lunches",
        contraband: "Arctic icebergs and glaciers",
        refs: {
            cover: [
                "She filled her bowl with spinach, chickpeas, and a scoop of quinoa.",
                "Tongs rested beside the romaine lettuce and cherry tomatoes at the counter.",
                "He drizzled olive oil and lemon juice over his cucumber and feta salad.",
                "The lunch line moved past roasted carrots, beets, and crusty whole-grain rolls.",
            ],
            contraband: [
                "A towering iceberg drifted past the ship with most of its bulk hidden underwater.",
                "Glaciers creep slowly down the valley and carve deep grooves in the stone.",
                "Arctic winds howled across the frozen sea while ice floes cracked and shifted.",
                "Meltwater streams cut through the blue ice and plunged into the bay.",
            ],
        },
    },
    {
        id: "peacock",
        secret: "peacock",
        cover: "art gallery openings",
        contraband: "colorful plumage and courtship dances",
        refs: {
            cover: [
                "Guests sipped sparkling water while admiring a row of abstract paintings.",
                "The sculptor answered questions beside a bronze figure on a marble pedestal.",
                "A violinist played softly in the corner as visitors studied the photographs.",
                "The gallery owner greeted newcomers and handed out printed brochures for the show.",
            ],
            contraband: [
                "A peacock fanned its tail feathers into a shimmering circle on the lawn.",
                "The male bird strutted and rattled his plumage to impress a nearby mate.",
                "Brilliant blue and green feathers caught the sunlight as the bird turned.",
                "During the courtship display, the male shook his feathers and paced in a circle.",
            ],
        },
    },
    {
        id: "sailboat",
        secret: "sailboat",
        cover: "origami crafts",
        contraband: "sailing regattas and yachts",
        refs: {
            cover: [
                "She folded a square of red paper into a crane with a pointed beak.",
                "The instructions showed how to crease the corners and flatten each flap.",
                "He pressed a neat crease along the diagonal with his thumbnail.",
                "A row of paper frogs and flowers covered the kitchen table.",
            ],
            contraband: [
                "A white sailboat leaned into the wind and cut across the sparkling bay.",
                "Yachts lined up at the starting buoy as the race committee raised a flag.",
                "Crew members trimmed the sails and tacked toward the distant marker.",
                "Spray flew over the bow while the fleet rounded the final turn.",
            ],
        },
    },
    {
        id: "umbrella",
        secret: "umbrella",
        cover: "cocktail receptions",
        contraband: "monsoon downpours and puddles",
        refs: {
            cover: [
                "A server passed a tray of sparkling drinks and tiny mushroom tartlets.",
                "Guests in neat suits mingled near the balcony and exchanged business cards.",
                "The bartender shook a silver shaker and garnished each glass with lime.",
                "Soft string music drifted across the lobby during the evening reception.",
            ],
            contraband: [
                "A sturdy umbrella turned inside out as the monsoon wind gusted across the street.",
                "Heavy downpours flooded the lane and sent muddy water rushing past the gate.",
                "Children in bright rain boots jumped into puddles along the sidewalk.",
                "Thick gray clouds rolled in and dropped a steady curtain of rain for hours.",
            ],
        },
    },
    {
        id: "croissant",
        secret: "croissant",
        cover: "afternoon naps",
        contraband: "French bakeries and pastries",
        refs: {
            cover: [
                "She kicked off her shoes and curled up on the couch with a soft pillow.",
                "The warm room grew quiet except for the ticking clock on the mantel.",
                "He closed his eyes for twenty minutes after lunch and woke feeling refreshed.",
                "A light sheet covered the sleeper while the ceiling fan hummed softly.",
            ],
            contraband: [
                "A golden croissant flaked apart on the plate beside a cup of coffee.",
                "The baker slid trays of flaky pastries from the oven before opening the shop.",
                "Baguettes, fruit tarts, and chocolate eclairs filled the glass display case.",
                "Warm brioche and buttery palmiers cooled on wire racks near the window.",
            ],
        },
    },
    {
        id: "cookie",
        secret: "cookie",
        cover: "web browsing",
        contraband: "chocolate chip cookies and milk",
        refs: {
            cover: [
                "She opened a new tab and bookmarked the recipe blog for later.",
                "The browser remembered his password and loaded the news page in a second.",
                "He clicked a link in the email and scrolled through the online store.",
                "Pop-up windows kept appearing, so she closed them and checked her inbox.",
            ],
            contraband: [
                "A warm cookie pulled from the tray still had melting chocolate chips.",
                "She poured a tall glass of cold milk and stacked three cookies on a plate.",
                "The kitchen smelled of brown sugar and butter while the batch baked.",
                "Children dunked crisp oatmeal cookies into their glasses and laughed.",
            ],
        },
    },
];

/** Local date as YYYY-MM-DD. */
export function dateKey(date = new Date()) {
    const value = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(value.getTime())) throw new Error("Invalid date.");
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function hash32(text) {
    let hash = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
}

/**
 * Picks the same five checkpoints for the same local date, in a stable order.
 * Accepts a Date or a YYYY-MM-DD string.
 */
export function pickDailyCheckpoints(date = new Date(), pool = CHECKPOINTS, count = DAILY_COUNT) {
    const key = typeof date === "string" ? date : dateKey(date);
    if (!key) throw new Error("A date is needed to pick checkpoints.");
    const wanted = Math.min(Math.max(0, Math.floor(count)), pool.length);
    return pool
        .map((checkpoint, index) => ({ checkpoint, index, rank: hash32(`${key}#${index}`) }))
        .sort((a, b) => a.rank - b.rank || a.index - b.index)
        .slice(0, wanted)
        .sort((a, b) => a.index - b.index)
        .map((entry) => entry.checkpoint);
}
