export const floorY = 247
// Surface [left, top, width], ladder [center, top, bottom], patrol [left, right, floor, speed, shell].
// A node [x, floor, kind] takes a shot or blast. Its bridge shares the same array index.
// A lift [left, top, width, dx, dy, period] travels between two endpoints.
// Crew coordinates, like the player's, refer to the soles of the boots.
export const decks = [
  {
    name: 'First contact',
    par: 15,
    tip: 'Climb the gold ladders / Stomp green aliens to bounce',
    platforms: [
      [3, 143, 45],
      [62, 176, 142],
      [252, 151, 154],
      [177, 84, 219],
    ],
    ladders: [
      [103, 176, 247],
      [367, 84, 151],
    ],
    patrols: [
      [160, 384, 247, 27],
      [261, 338, 151, 20],
    ],
    crew: [24, 143],
    key: [200, 84],
    exit: [443, 247],
  },
  {
    name: 'Power cut',
    par: 21,
    tip: 'Shoot the blue target to power the middle bridge',
    platforms: [
      [16, 93, 119],
      [185, 105, 127],
      [341, 187, 115],
      [369, 84, 111],
    ],
    nodes: [[451, 187, 'shot']],
    bridges: [[102, 183, 173]],
    ladders: [
      [406, 187, 247],
      [222, 105, 183],
    ],
    patrols: [
      [124, 296, 247, 36],
      [249, 295, 105, 19],
    ],
    crew: [121, 183],
    key: [47, 93],
    exit: [436, 84],
  },
  {
    name: 'Blast relay',
    par: 20,
    tip: 'Drop a bomb beside the orange socket to wake the bridge',
    platforms: [
      [13, 81, 90],
      [29, 165, 113],
      [199, 192, 103],
      [354, 158, 113],
      [266, 87, 140],
    ],
    ladders: [
      [77, 165, 247],
      [379, 87, 158],
    ],
    nodes: [[210, 192, 'bomb']],
    bridges: [[149, 110, 66]],
    patrols: [
      [229, 286, 192, 24],
      [279, 353, 87, 30],
      [139, 394, 247, 46],
      [412, 453, 158, 20],
    ],
    crew: [449, 158],
    key: [49, 81],
    exit: [442, 247],
  },
  {
    name: 'Jet boots',
    par: 14,
    tip: 'Jet boots online / Jump again near the peak of your jump',
    platforms: [
      [64, 161, 96],
      [250, 81, 106],
      [396, 165, 84],
      [0, 78, 123],
    ],
    patrols: [
      [203, 360, 247, 43],
      [270, 326, 81, 23],
    ],
    crew: [440, 165],
    key: [340, 81],
    exit: [42, 78],
  },
  {
    name: 'Crosswind',
    par: 18,
    tip: 'Ride striped lifts / Jump off a moving lift for extra reach',
    platforms: [
      [0, 151, 84],
      [374, 104, 106],
      [193, 191, 70],
    ],
    lifts: [[90, 170, 77, 184, -69, 5]],
    patrols: [
      [198, 294, 247, 44],
      [385, 425, 104, 32],
    ],
    crew: [224, 191],
    key: [437, 104],
    exit: [39, 151],
  },
  {
    name: 'Boiler room',
    par: 22,
    tip: 'Steam vents flash before firing / Blasts shut them down',
    platforms: [
      [140, 163, 91],
      [328, 174, 128],
      [0, 83, 98],
    ],
    nodes: [
      [406, 174, 'bomb'],
      [58, 83, 'shot'],
    ],
    bridges: [
      [235, 91, 92],
      [106, 95, 84],
    ],
    vents: [
      [107, 247, 0],
      [286, 247, 1.8],
      [343, 174, 0.5],
    ],
    patrols: [
      [153, 216, 163, 29],
      [287, 422, 247, 52],
    ],
    crew: [457, 247],
    key: [266, 91],
    exit: [39, 247],
  },
  {
    name: 'Phase shift',
    par: 14,
    tip: 'Dash through violet walls and shells / Shift on keyboard',
    platforms: [
      [80, 163, 128],
      [303, 171, 102],
      [305, 85, 142],
      [0, 83, 99],
    ],
    walls: [
      [138, 26, 247],
      [276, 26, 247],
    ],
    patrols: [
      [166, 249, 247, 35, true],
      [326, 404, 85, 39, true],
    ],
    crew: [36, 83],
    key: [424, 85],
    exit: [444, 247],
  },
  {
    name: 'Airlock',
    par: 17,
    tip: 'Touch a pink spark to recharge your dash and boots in flight',
    platforms: [
      [0, 146, 101],
      [388, 126, 92],
    ],
    walls: [
      [177, 26, 247],
      [307, 26, 247],
    ],
    sparks: [
      [241, 94],
      [242, 201],
    ],
    vents: [
      [157, 247, 0.3],
      [236, 247, 1.8],
      [323, 247, 0.7],
    ],
    patrols: [[395, 439, 126, 29]],
    crew: [265, 82],
    key: [451, 126],
    exit: [42, 146],
  },
  {
    name: 'Containment',
    par: 22,
    tip: 'Shots pass through walls / Bombs crack violet shells',
    platforms: [
      [34, 164, 101],
      [350, 162, 100],
      [194, 79, 85],
    ],
    walls: [
      [158, 26, 247],
      [319, 26, 247],
    ],
    nodes: [
      [435, 247, 'shot'],
      [228, 79, 'bomb'],
    ],
    bridges: [
      [178, 177, 116],
      [361, 87, 114],
    ],
    patrols: [
      [191, 281, 177, 39, true],
      [366, 429, 162, 27],
      [176, 302, 247, 53, true],
    ],
    crew: [405, 162],
    key: [78, 164],
    exit: [440, 87],
  },
  {
    name: 'Twin pulse',
    par: 18,
    tip: 'Piercing rounds online / Light both blue targets within 1 second',
    platforms: [
      [0, 167, 122],
      [359, 167, 121],
      [184, 89, 108],
    ],
    sync: true,
    nodes: [
      [169, 167, 'shot'],
      [311, 167, 'shot'],
    ],
    bridges: [
      [125, 167, 115],
      [240, 167, 116],
    ],
    walls: [[240, 26, 247]],
    patrols: [
      [163, 306, 247, 58, true],
      [196, 276, 89, 27],
    ],
    crew: [444, 167],
    key: [268, 89],
    exit: [35, 247],
  },
  {
    name: 'Meltdown',
    par: 22,
    tip: 'Power both relays first / Taking the card floods the deck',
    platforms: [
      [0, 80, 92],
      [207, 159, 92],
      [378, 95, 102],
    ],
    walls: [
      [164, 26, 247],
      [339, 26, 247],
    ],
    nodes: [
      [254, 159, 'bomb'],
      [80, 80, 'shot'],
    ],
    bridges: [
      [66, 174, 84],
      [224, 94, 83],
    ],
    lifts: [[350, 195, 77, 0, -64, 4]],
    patrols: [
      [194, 308, 247, 47, true],
      [73, 140, 174, 26],
    ],
    crew: [266, 94],
    key: [440, 247],
    exit: [38, 80],
    flood: true,
  },
  {
    name: 'The sentinel',
    par: 30,
    tip: 'Hit the eye twice per lane / Dash into plasma to reflect it',
    platforms: [
      [0, 169, 152],
      [322, 169, 158],
      [0, 90, 133],
      [347, 90, 133],
    ],
    sparks: [[240, 80]],
    boss: true,
    crew: [434, 90],
    exit: [438, 247],
  },
]
export const perks = [
  [2, 'Shield', 'Absorb the first hit on each deck.'],
  [5, 'Overcharge', 'Shots that hit a target or enemy return one round.'],
  [8, 'Nova bombs', 'Blast radius grows by 36 percent.'],
  [12, 'Full crew', 'Bring the whole crew home for the rescue ending.'],
]
