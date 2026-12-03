// The word list: plain common English words, grouped by theme. Each word lives
// in exactly one theme (the first list that names it wins), so a theme word is
// always unambiguous. Words are stored as space-separated strings and split at
// load time to keep the file small; the set is the game's dictionary.
import { pick } from './random.js';

const WORDS_BY_THEME = {
  ANIMALS: `dog cat lion tiger bear wolf fox deer goat sheep horse cow pig duck goose
eagle owl shark whale dolphin monkey panda zebra giraffe rabbit mouse snake frog
turtle camel donkey llama alpaca otter beaver bison moose elk boar crow raven hawk
falcon robin sparrow finch heron crane stork pelican penguin seal walrus crab
lobster shrimp squid octopus trout salmon tuna bass carp pigeon parrot toucan
peacock swan ant bee wasp spider beetle butterfly moth dragonfly cricket snail
slug worm lizard gecko iguana cobra python viper hyena jackal coyote leopard
cheetah jaguar panther cougar bobcat lynx badger weasel ferret hamster gerbil
squirrel chipmunk raccoon skunk opossum armadillo porcupine hedgehog koala wombat
kangaroo platypus echidna emu ostrich kiwi flamingo buffalo elephant rhino hippo
chimpanzee gorilla orangutan baboon meerkat mongoose aardvark tapir okapi yak
stallion mare colt filly lamb kid calf pup kitten chick duckling gosling`,
  FOOD: `apple banana orange grape lemon mango peach pear plum melon berry cherry
bread butter cheese pizza pasta rice noodle soup salad steak bacon ham sausage egg
toast cake pie cookie candy chocolate coffee tea milk juice honey sugar salt pepper
onion garlic tomato potato carrot cabbage lettuce spinach broccoli cauliflower
cucumber pumpkin corn bean pea almond walnut peanut raisin fig date olive avocado
coconut pineapple papaya guava apricot nectarine tangerine blueberry raspberry
blackberry strawberry cranberry yogurt cereal oatmeal pancake waffle muffin bagel
pretzel popcorn nachos taco burrito sandwich burger fries ketchup mustard mayo
vinegar flour dough yeast cream sauce gravy jelly jam syrup pudding custard
truffle caviar oyster clam mussel scallop herring sardine anchovy mackerel cod
haddock halibut turkey chicken lamb pork veal venison roast stew curry chili
salsa hummus falafel kebab dumpling wonton springroll sushi sashimi tempura
espresso latte cappuccino lemonade smoothie milkshake soda lemonade`,
  NATURE: `sun moon star cloud rain snow wind storm thunder lightning rainbow river
ocean sea lake pond stream mountain hill valley forest desert island beach coast
cliff cave volcano glacier meadow prairie jungle swamp marsh reef tide wave surf
sand dune rock stone pebble boulder crystal gem diamond ruby emerald sapphire
pearl coral shell leaf branch root trunk bark flower petal seed pollen grass moss
fern pine oak maple birch willow cedar palm cactus rose tulip daisy lily violet
orchid frost ice dew fog mist haze breeze gale hurricane tornado cyclone blizzard
avalanche earthquake comet meteor planet galaxy nebula eclipse sunset sunrise
twilight dawn dusk spring summer autumn winter season climate weather thunder
lavender jasmine blossom sprout sapling grove orchard thicket canyon gorge
waterfall fountain spring brook creek lagoon bay gulf peninsula harbor`,
  PLACES: `school park beach store hotel museum library market garden bridge tower
castle palace temple church mosque village town city farm zoo circus theatre
cinema studio office factory bank hospital clinic pharmacy bakery airport
station harbor port dock pier lighthouse windmill barn stable ranch vineyard
greenhouse cabin cottage mansion villa apartment dormitory shelter prison
kitchen bedroom bathroom hallway attic basement garage closet pantry laundry
restaurant cafe diner tavern pub brewery winery chapel cathedral monastery
abbey shrine pagoda pyramid coliseum stadium arena gymnasium pool rink court
playground nursery kindergarten college university academy institute laboratory
observatory planetarium aquarium terrarium greenhouse lighthouse`,
  THINGS: `book chair table lamp phone clock watch mirror candle bottle glass knife
spoon fork plate cup bowl blanket pillow towel soap brush comb scissors hammer
nail screw rope chain key lock door window curtain carpet rug shelf drawer
closet trunk chest box bag basket bucket barrel ladder stair fence gate wall roof
floor ceiling chimney fireplace oven stove fridge freezer sink bathtub shower
toothbrush toothpaste shampoo razor towel sponge mop broom bucket dustpan vacuum
television radio computer laptop keyboard printer camera telescope microscope
bicycle motorcycle car truck bus train plane boat ship rocket satellite balloon
guitar piano violin trumpet drum flute harp banjo violin cello accordion
umbrella raincoat flashlight lantern battery candle match lighter magnet compass
telescope binoculars backpack suitcase wallet purse necklace bracelet ring
earring diamond necklace crown throne scepter sword shield armor helmet`,
};

WORDS_BY_THEME.PEOPLE = `teacher doctor nurse farmer baker pilot singer dancer writer artist
lawyer judge guard cook chef waiter driver engineer scientist mechanic
electrician plumber carpenter painter actor athlete student mother father sister
brother baby child friend neighbor stranger king queen prince princess soldier
sailor captain priest monk nun tailor barber butcher grocer librarian janitor
mayor governor senator president minister secretary manager clerk cashier
customer client patient visitor tourist traveler hunter fisherman shepherd
miner builder designer architect programmer analyst editor reporter photographer
musician composer conductor poet novelist playwright sculptor potter weaver
juggler magician clown acrobat gymnast referee umpire coach trainer lifeguard
firefighter policeman detective sheriff ranger scout guide translator tutor
mentor hero villain giant dwarf wizard witch pirate cowboy cowgirl ninja samurai
viking gladiator knight bishop pope saint angel demon ghost vampire zombie
robot alien monster dragon unicorn phoenix mermaid fairy elf goblin troll`;
WORDS_BY_THEME.SPORT = `soccer tennis golf hockey rugby boxing swimming running jumping
cycling sailing rowing skiing skating surfing diving climbing wrestling fencing
archery bowling cricket baseball basketball volleyball badminton squash snooker
darts chess marathon sprint hurdle javelin discus shotput goal score match team
coach referee trophy medal champion winner loser victory defeat draw tiebreak
penalty freekick corner offside foul tackle dribble pass shoot kick header
serve volley smash lob rally deuce advantage breakpoint matchpoint set game
inning strike ball out safe base home run touchdown field goal slam dunk
layup rebound assist steal block foul free throw three pointer buzzer beater
overtime playoff semifinal final championship league cup tournament bracket
seed ranking rating underdog favorite rookie veteran captain striker goalkeeper
defender midfielder forward winger fullback halfback quarterback receiver
pitcher catcher batter umpire caddy golfer jockey surfer skater skier snowboarder
climber diver swimmer sprinter marathoner gymnast fencer archer boxer wrestler`;
WORDS_BY_THEME.BODY = `head face eye ear nose mouth tooth tongue neck arm hand finger leg
foot knee hair skin heart brain bone muscle chest back shoulder elbow wrist
ankle toe thumb nail blood sweat tear smile laugh voice breath pulse throat
chin cheek forehead eyebrow eyelash eyelid lip jaw gum palate throat lung liver
kidney stomach intestine rib spine pelvis hip thigh calf shin heel sole palm
knuckle fingertip footprint fingerprint freckle dimple wrinkle scar bruise blister
sneeze cough hiccup yawn blink wink stare glance glimpse nod shrug shiver
shudder tremble heartbeat breathing digestion appetite hunger thirst sleep
dream nightmare memory thought feeling emotion anger joy sorrow fear courage
strength weakness health illness fever cold flu cough headache stomachache
toothache earache backache migraine allergy asthma diabetes headache`;
WORDS_BY_THEME.CLOTHES = `shirt pants dress skirt coat jacket hat cap shoes boots socks
gloves scarf sweater blouse jeans shorts sandals slippers sneakers hoodie
uniform suit tie belt pocket button zipper collar sleeve cuff hem seam fabric
cotton wool silk linen denim leather velvet satin lace ribbon fringe tassel
pyjamas nightgown bathrobe swimsuit wetsuit raincoat overcoat trenchcoat parka
blazer cardigan vest waistcoat tuxedo gown robe kimono sari turban veil bonnet
beanie beret fedora helmet visor headband earmuff muffler shawl poncho cape
apron overalls dungarees leggings tights stockings pantyhose underwear
underpants bra camisole slip nightshirt sweatshirt sweatpants tracksuit
jersey cleats spikes studs shin guard knee pad elbow pad wristband headband
sunglasses goggles mask snorkel flippers wetsuit life jacket life vest`;
WORDS_BY_THEME.ACTION = `run jump swim read write sing dance cook play work sleep dream
think speak listen watch look walk talk eat drink buy sell give take make build
break fix wash clean open close push pull lift drop throw catch kick hit cut
climb crawl creep slide glide float sink dive rise fall stand sit lie kneel bend
stretch reach grab hold release shake wave nod smile laugh cry shout whisper
scream sing hum whistle clap snap knock ring bell toll chime tick tock buzz
roar growl bark meow purr hiss chirp tweet hoot croak ribbit buzz hum drone
dig plant water prune harvest reap sow plough plow milk shear herd brand rope
lasso saddle bridle gallop trot canter race chase flee hide seek find lose win
teach learn study practice train exercise stretch warm cool rest relax meditate
pray bless thank apologize forgive promise agree disagree argue debate discuss
decide choose select pick prefer love hate like enjoy adore admire respect`;

/** All words, lower case, in first-theme order. */
export const ALL_WORDS = Object.values(WORDS_BY_THEME)
  .flatMap((text) => text.split(/\s+/))
  .filter(Boolean)
  .map((w) => w.toLowerCase());

/** The dictionary set the game checks guesses against. */
export const WORD_SET = new Set(ALL_WORDS);

/** Map from word to its one theme (first list wins on duplicates). */
export const WORD_THEME = new Map();
for (const [theme, text] of Object.entries(WORDS_BY_THEME)) {
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const word = w.toLowerCase();
    if (!WORD_THEME.has(word)) WORD_THEME.set(word, theme);
  }
}

/** Words grouped by their first letter, for fast hint / autopilot lookup. */
const BY_LETTER = new Map();
for (const w of WORD_SET) {
  const letter = w[0];
  if (!BY_LETTER.has(letter)) BY_LETTER.set(letter, []);
  BY_LETTER.get(letter).push(w);
}

export function isWord(word) {
  return WORD_SET.has(word);
}

export function themeOf(word) {
  return WORD_THEME.get(word) ?? null;
}

/** All dictionary words starting with `letter`, sorted for determinism. */
export function wordsStartingWith(letter) {
  return (BY_LETTER.get(letter) ?? []).slice().sort();
}

/** A random dictionary word starting with `letter`, not in `used`. */
export function randomWordStartingWith(rng, letter, used = new Set()) {
  const options = wordsStartingWith(letter).filter((w) => !used.has(w));
  if (options.length === 0) return null;
  return pick(rng, options);
}

/** A random dictionary word of any letter (a chain starter). */
export function randomStartWord(rng) {
  return pick(rng, [...WORD_SET].sort());
}
