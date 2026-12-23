// Hand-written checkpoint pool. Each checkpoint has one secret word,
// one cover topic, one contraband topic, and four reference sentences per topic.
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
                "She simmers onions and garlic in olive oil before adding the tomatoes.",
                "The recipe calls for fresh basil, a pinch of salt, and ripe tomatoes.",
                "He bakes a simple dinner in a hot oven every Sunday evening.",
                "Grandma taught me how to knead dough and roll fresh pasta by hand.",
            ],
            contraband: [
                "The eruption began at dawn and sent a thick column of ash into the sky.",
                "Lava flowed down the mountain slope and buried several small villages.",
                "Scientists monitor seismic tremors around the crater for signs of an eruption.",
                "Molten rock, steam, and poisonous gas burst from the vent during the blast.",
            ],
        },
    },
    {
        id: "umbrella",
        secret: "umbrella",
        cover: "morning gardening",
        contraband: "tax law and audits",
        refs: {
            cover: [
                "She waters the tomato plants before breakfast while the dew is still on the leaves.",
                "The garden beds are edged with lavender and marigolds that bloom in early sunlight.",
                "He prunes the rose bushes and spreads compost around the roots.",
                "New seedlings are planted in neat rows beside the stone path every spring.",
            ],
            contraband: [
                "The auditor reviewed the receipts and questioned every business expense on the return.",
                "New tax regulations require filers to report foreign income and deductions.",
                "The accountant calculated the taxable income and filed the corporate return before the deadline.",
                "An audit notice arrived from the revenue office requesting three years of financial records.",
            ],
        },
    },
    {
        id: "bicycle",
        secret: "bicycle",
        cover: "office spreadsheets",
        contraband: "deep sea creatures",
        refs: {
            cover: [
                "She built a pivot table to summarize the quarterly budget figures.",
                "The spreadsheet formulas automatically total each column and flag errors in red.",
                "He emailed the updated sales report to the finance team before lunch.",
                "Rows of numbers tracked inventory, invoices, and monthly department spending.",
            ],
            contraband: [
                "The anglerfish dangles a glowing lure in the dark water to attract prey.",
                "Giant squid drift through the cold abyss far below the ocean surface.",
                "Deep sea jellyfish pulse silently where sunlight never reaches.",
                "Marine biologists photographed strange bioluminescent crabs living near hydrothermal vents on the ocean floor.",
            ],
        },
    },
    {
        id: "coffee",
        secret: "coffee",
        cover: "mountain hiking",
        contraband: "stock market trading",
        refs: {
            cover: [
                "The trail climbed steeply through pine forest toward the rocky summit.",
                "Hikers filled their bottles from a cold stream and checked the map.",
                "Thick fog covered the ridge, so the group followed the trail markers carefully.",
                "From the peak they watched the sunrise paint the valley gold.",
            ],
            contraband: [
                "Share prices jumped after the company reported stronger quarterly earnings.",
                "Investors bought technology stocks and sold bonds before the interest rate decision.",
                "The broker watched the ticker as trading volume surged on Wall Street.",
                "Market analysts warned that the bull rally could reverse if inflation rises.",
            ],
        },
    },
    {
        id: "mirror",
        secret: "mirror",
        cover: "bread baking",
        contraband: "car engine repair",
        refs: {
            cover: [
                "The baker mixed flour, water, yeast, and salt into a sticky dough.",
                "She shaped the loaves and let them rise under a warm cloth.",
                "The crust turned golden brown after forty minutes in the hot oven.",
                "He sliced the warm loaf and spread butter across the soft crumb.",
            ],
            contraband: [
                "The mechanic replaced the worn brake pads and checked the brake fluid.",
                "A leaking radiator hose caused the engine to overheat on the highway.",
                "He lifted the hood and used a wrench to tighten the loose alternator belt.",
                "The spark plugs were fouled, so the engine misfired and stalled.",
            ],
        },
    },
    {
        id: "pencil",
        secret: "pencil",
        cover: "beach vacations",
        contraband: "criminal court trials",
        refs: {
            cover: [
                "Tourists spread their towels on the warm sand and listened to the waves.",
                "She swam in the clear ocean water and collected seashells along the shore.",
                "The resort offered sun loungers, cold drinks, and a view of the sunset over the sea.",
                "Children built sandcastles while their parents rested under a striped beach tent.",
            ],
            contraband: [
                "The jury listened carefully as the prosecutor questioned the witness on the stand.",
                "The defendant pleaded not guilty and hired a defense attorney for the trial.",
                "Evidence and testimony filled the courtroom during the weeks-long trial.",
                "The judge instructed the jury before they began deliberations on the verdict.",
            ],
        },
    },
    {
        id: "blanket",
        secret: "blanket",
        cover: "wedding planning",
        contraband: "space exploration missions",
        refs: {
            cover: [
                "The bride chose a white lace gown and a bouquet of pale roses.",
                "They sent invitations to two hundred guests and booked a reception hall.",
                "The caterer planned a four-course dinner and a three-tier wedding cake.",
                "On the wedding day, the couple exchanged rings and vows before family.",
            ],
            contraband: [
                "The spacecraft entered orbit around Mars after a seven-month journey.",
                "Astronauts aboard the space station conducted experiments in microgravity.",
                "Mission control tracked the rocket as it launched the satellite into orbit.",
                "The lunar rover collected rock samples during the moon landing mission.",
            ],
        },
    },
    {
        id: "suitcase",
        secret: "suitcase",
        cover: "chess tournaments",
        contraband: "tropical rainforest animals",
        refs: {
            cover: [
                "The grandmaster opened with the Sicilian defense and controlled the center of the board.",
                "Players had forty minutes on the clock to complete their moves.",
                "She captured his knight with a bishop and forced a favorable endgame.",
                "The tournament paired competitors from twenty countries for nine rounds.",
            ],
            contraband: [
                "Howler monkeys roared from the canopy high above the jungle floor.",
                "A brightly colored toucan perched on a branch near the river.",
                "Jaguars hunt silently through the dense undergrowth of the rainforest.",
                "Poison dart frogs and macaws live among the orchids and hanging vines.",
            ],
        },
    },
    {
        id: "candle",
        secret: "candle",
        cover: "winter fashion",
        contraband: "online banking fraud",
        refs: {
            cover: [
                "She wore a wool coat, knitted scarf, and leather boots in the snow.",
                "This season's runway shows featured oversized sweaters and long tweed skirts.",
                "He fastened his tailored overcoat and pulled on warm gloves.",
                "Layered knitwear and suede jackets are popular styles for cold weather.",
            ],
            contraband: [
                "Scammers sent phishing emails that tricked customers into revealing passwords.",
                "Thieves stole credit card numbers and made unauthorized online purchases.",
                "The bank froze suspicious accounts after detecting unusual wire transfers.",
                "Fraudsters used fake login pages to drain money from victims' checking accounts.",
            ],
        },
    },
    {
        id: "ladder",
        secret: "ladder",
        cover: "pottery studio",
        contraband: "professional boxing matches",
        refs: {
            cover: [
                "She centered the wet clay on the spinning wheel and shaped a tall vase.",
                "The kiln fired the glazed bowls at high temperature for twelve hours.",
                "He wedged the clay to remove air bubbles before throwing a mug.",
                "Shelves in the studio were lined with drying pots and ceramic glazes.",
            ],
            contraband: [
                "The heavyweight champion knocked out his opponent in the eighth round.",
                "Boxers train with heavy bags, jump ropes, and sparring partners.",
                "The referee stopped the fight after a brutal combination of punches.",
                "Fans packed the arena to watch the title bout on Saturday night.",
            ],
        },
    },
    {
        id: "hammer",
        secret: "hammer",
        cover: "children's poetry",
        contraband: "nuclear power plants",
        refs: {
            cover: [
                "The poem rhymes about a silly cat who wore a purple hat.",
                "Children laughed at the verses about dancing frogs and talking trees.",
                "She wrote a short rhyme with playful rhythm and repeating lines.",
                "The illustrated poetry book featured whimsical stanzas for young readers.",
            ],
            contraband: [
                "The reactor core heats water into steam that spins turbines for electricity.",
                "Engineers inspect fuel rods and cooling towers at the nuclear facility.",
                "Radioactive waste must be stored safely for thousands of years.",
                "Operators shut down the reactor after a radiation sensor alarm.",
            ],
        },
    },
    {
        id: "pillow",
        secret: "pillow",
        cover: "jazz festivals",
        contraband: "dental surgery procedures",
        refs: {
            cover: [
                "The saxophonist played a slow blues solo while the drummer brushed the snare.",
                "A quartet performed bebop standards on the outdoor stage at sunset.",
                "Trumpet players and pianists jammed late into the night at the club.",
                "Thousands of fans gathered for a weekend of live jazz concerts.",
            ],
            contraband: [
                "The dentist drilled the decayed tooth and filled the cavity.",
                "The oral surgeon removed an impacted wisdom tooth under local anesthesia.",
                "Braces and retainers straighten crooked teeth over several months.",
                "The hygienist cleaned plaque from the gums during a routine checkup.",
            ],
        },
    },
    {
        id: "bucket",
        secret: "bucket",
        cover: "bakery menus",
        contraband: "ancient Roman history",
        refs: {
            cover: [
                "The pastry shop listed croissants, cinnamon rolls, and fruit tarts on the chalkboard.",
                "Fresh baguettes and chocolate eclairs sold out before noon.",
                "Customers ordered espresso and almond muffins at the bakery counter.",
                "The menu featured daily specials such as lemon cake and blueberry scones.",
            ],
            contraband: [
                "Roman legions built straight roads and aqueducts across the empire.",
                "Julius Caesar crossed the Rubicon and marched his army toward Rome.",
                "The Senate governed the republic while emperors later ruled with absolute power.",
                "Historians study Latin inscriptions, coins, and ruins from the Roman Empire.",
            ],
        },
    },
    {
        id: "wallet",
        secret: "wallet",
        cover: "midnight radio",
        contraband: "oil pipeline construction",
        refs: {
            cover: [
                "The late night host read listener letters over soft piano music.",
                "Callers phoned the station to request slow songs after midnight.",
                "The radio signal crackled through the dark as the DJ whispered the weather.",
                "Insomniacs tuned in to the talk show and called in with stories.",
            ],
            contraband: [
                "Workers welded steel pipe sections and buried them along the trench.",
                "The crude oil pipeline stretches hundreds of miles from the oilfield to the refinery.",
                "Pump stations push petroleum through the pipeline under high pressure.",
                "Engineers surveyed the route and obtained permits before clearing the forest.",
            ],
        },
    },
    {
        id: "kettle",
        secret: "kettle",
        cover: "camping trips",
        contraband: "classical ballet reviews",
        refs: {
            cover: [
                "They pitched their tent beside the lake and built a small campfire.",
                "Sleeping bags kept everyone warm in the cool mountain air.",
                "The campers toasted marshmallows on sticks and told stories under the stars.",
                "Hiking boots and backpacks were loaded into the car for the weekend trip.",
            ],
            contraband: [
                "The principal dancer performed a flawless series of pirouettes in the second act.",
                "Critics praised the choreography, the orchestra, and the elegant pas de deux.",
                "The corps de ballet moved in perfect unison beneath the stage lights.",
                "Reviewers noted that the dancer's technique and grace carried the whole performance.",
            ],
        },
    },
    {
        id: "button",
        secret: "button",
        cover: "film noir cinema",
        contraband: "insect anatomy studies",
        refs: {
            cover: [
                "The detective in a fedora lit a cigarette and stood under a flickering streetlamp.",
                "Rain soaked the dark alley while a mysterious woman walked into his office.",
                "The black-and-white film used shadows and voice-over narration to build suspense.",
                "A crooked police captain double-crossed the private eye in the final scene.",
            ],
            contraband: [
                "The beetle's hard exoskeleton protects its thorax and segmented abdomen.",
                "Entomologists examined the antennae, compound eyes, and jointed legs under a microscope.",
                "Dragonflies have two pairs of veined wings and powerful mandibles.",
                "The insect uses its proboscis to feed and its spiracles to breathe.",
            ],
        },
    },
    {
        id: "envelope",
        secret: "envelope",
        cover: "yoga retreats",
        contraband: "medieval castle warfare",
        refs: {
            cover: [
                "Guests practiced deep breathing and gentle stretching on mats at sunrise.",
                "The instructor guided the class through balancing poses and relaxation.",
                "She spent the weekend at a quiet lodge eating vegetarian meals and meditating.",
                "Daily sessions included hatha yoga, meditation, and long walks by the lake.",
            ],
            contraband: [
                "Knights in armor defended the stone walls with swords, spears, and crossbows.",
                "The army laid siege to the fortress and catapulted boulders at the gates.",
                "Archers shot arrows from the battlements while soldiers scaled the walls with ladders.",
                "The lord's garrison held the castle until reinforcements arrived across the moat.",
            ],
        },
    },
    {
        id: "calendar",
        secret: "calendar",
        cover: "skateboard tricks",
        contraband: "hospital billing records",
        refs: {
            cover: [
                "The skater popped an ollie over the curb and landed cleanly on the board.",
                "He practiced kickflips and grinds at the concrete skate park every afternoon.",
                "Riders dropped into the bowl and carved smooth lines along the ramp.",
                "Wearing a helmet and knee pads, she attempted a boardslide down the rail.",
            ],
            contraband: [
                "The billing department submitted insurance claims for emergency room visits.",
                "Patients received itemized statements listing lab tests, imaging, and medication charges.",
                "The hospital reviewed unpaid invoices and sent reminders to policyholders.",
                "Clerks entered diagnosis codes and procedure charges into the billing system.",
            ],
        },
    },
    {
        id: "scissors",
        secret: "scissors",
        cover: "tea ceremonies",
        contraband: "robot welding factories",
        refs: {
            cover: [
                "The host whisked powdered green tea in a ceramic bowl with a bamboo whisk.",
                "Guests admired the handmade bowl and the simple flowers arranged in the alcove.",
                "Each movement of pouring hot water followed a quiet, careful ritual.",
                "The tea room was small, with tatami mats and a low wooden table.",
            ],
            contraband: [
                "Automated welding arms assembled car frames along the production line.",
                "Industrial robots spot-welded metal panels with bright sparks and precision.",
                "Factory engineers programmed the robotic welders to join steel parts.",
                "The plant uses robotic arms and conveyor belts to build vehicles.",
            ],
        },
    },
    {
        id: "toothbrush",
        secret: "toothbrush",
        cover: "street photography",
        contraband: "dinosaur fossils",
        refs: {
            cover: [
                "The photographer waited at the crosswalk and captured a stranger's fleeting smile.",
                "She roamed the busy market with a rangefinder camera, framing candid moments.",
                "Pedestrians hurried past neon signs as the shutter clicked in black and white.",
                "His street portraits showed ordinary people against weathered brick walls.",
            ],
            contraband: [
                "Paleontologists excavated a fossilized dinosaur skull from the sandstone hills.",
                "The museum displayed huge sauropod bones and a complete armored dinosaur skeleton.",
                "Ancient dinosaur tracks were preserved in layers of mudstone.",
                "Scientists dated the fossil bones to millions of years ago.",
            ],
        },
    },
    {
        id: "curtain",
        secret: "curtain",
        cover: "wine tasting",
        contraband: "prison escape plots",
        refs: {
            cover: [
                "The sommelier poured a dry cabernet and described notes of blackberry and oak.",
                "Guests swirled the red wine, sniffed the aroma, and took a small sip.",
                "The vineyard tour ended with a tasting of crisp white wines and aged reserve bottles.",
                "She compared the earthy pinot noir with a fruity merlot from the barrel room.",
            ],
            contraband: [
                "The inmate hid a makeshift rope and waited for the guard change at midnight.",
                "Two prisoners dug a tunnel beneath the cell wall with stolen spoons.",
                "The escape plan failed when the warden discovered the cut fence bars.",
                "Guards searched the yard after a convict vanished from his locked cell.",
            ],
        },
    },
    {
        id: "feather",
        secret: "feather",
        cover: "board game nights",
        contraband: "marine oil spills",
        refs: {
            cover: [
                "They gathered around the table to play a strategy game with dice and cards.",
                "Friends traded resources, moved wooden pieces, and argued over the rules.",
                "The host unpacked a new board game and dealt role cards to six players.",
                "Victory came when she placed her last tile and claimed the longest road.",
            ],
            contraband: [
                "Crude oil leaked from the damaged tanker and spread across the bay.",
                "Cleanup crews deployed floating booms and skimmers to contain the slick.",
                "Seabirds coated in black oil were rescued and washed by volunteers.",
                "The spill polluted coastal waters and killed fish along the shoreline.",
            ],
        },
    },
    {
        id: "whistle",
        secret: "whistle",
        cover: "flower arranging",
        contraband: "cryptocurrency mining",
        refs: {
            cover: [
                "She trimmed the stems at an angle and placed tulips in a tall ceramic vase.",
                "The florist arranged peonies, eucalyptus, and roses into a loose bouquet.",
                "Color, height, and balance guide the placement of each bloom in the arrangement.",
                "Fresh cut flowers were sorted by color and wrapped in brown paper.",
            ],
            contraband: [
                "Miners run powerful graphics cards to solve hashing puzzles for digital coins.",
                "Bitcoin transactions are verified on a decentralized blockchain ledger.",
                "Mining farms consume huge amounts of electricity to earn block rewards.",
                "Traders store private keys in digital wallets and speculate on token prices.",
            ],
        },
    },
    {
        id: "marble",
        secret: "marble",
        cover: "old bookshops",
        contraband: "hurricane forecasting",
        refs: {
            cover: [
                "The dusty shop smelled of old paper, leather bindings, and pipe tobacco.",
                "Tall wooden shelves were crammed with secondhand novels and faded maps.",
                "He browsed the cluttered aisles and found a first edition hidden in a corner.",
                "The bookseller sat behind a wooden counter stacked high with antique volumes.",
            ],
            contraband: [
                "Meteorologists track the storm's path using satellite images and radar.",
                "Forecasters issued a hurricane warning as wind speeds reached category four.",
                "Warm ocean water fuels the tropical cyclone as it spins toward the coast.",
                "Residents boarded windows and evacuated low-lying areas before landfall.",
            ],
        },
    },
    {
        id: "pretzel",
        secret: "pretzel",
        cover: "country line dancing",
        contraband: "glacier melting rates",
        refs: {
            cover: [
                "Dancers in cowboy boots stepped in unison across the wooden floor.",
                "The caller shouted the moves as couples spun and stomped to the fiddle.",
                "She learned a simple line dance with grapevines, turns, and heel taps.",
                "Live country music filled the barn while beginners practiced the two-step.",
            ],
            contraband: [
                "Rising temperatures cause Alpine glaciers to shrink and retreat each summer.",
                "Scientists measure ice loss using satellite data and stakes drilled into the glacier.",
                "Meltwater from the glacier feeds rivers and raises sea levels over time.",
                "Warmer winters reduce snowfall that once replenished the frozen ice sheet.",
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
