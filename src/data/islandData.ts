export type LocationId = 'garden' | 'house' | 'bridge' | 'lake' | 'sunset';

export type ExperienceStage =
  | 'invitation' // Scene 1
  | 'welcome' // Scene 2
  | 'teddy_intro' // Scene 3
  | 'explore' // Scenes 4-8 (with optional activeLocation)
  | 'surprise' // Scene 9
  | 'finale'; // Scene 10

export interface IslandLocation {
  id: LocationId;
  name: string;
  shortLabel: string;
  // Exact Stitch marker coordinates on the Stitch fantasy island
  markerPos: { top: string; left: string };
  // 3D WebGL camera focus & Teddy destination coordinates
  focus3D: { camX: number; camY: number; camZ: number; teddyX: number; teddyY: number; teddyZ: number; yaw: number };
  title: string;
  paragraphs: string[];
}

export const ISLAND_LOCATIONS: IslandLocation[] = [
  {
    id: 'garden',
    name: 'Flower Garden',
    shortLabel: 'Flower Garden',
    markerPos: { top: '66%', left: '24%' },
    focus3D: { camX: -2.2, camY: -0.7, camZ: 6.2, teddyX: -1.8, teddyY: -1.1, teddyZ: 2.1, yaw: 0.35 },
    title: 'A LITTLE REMINDER FOR YOU 🌷',
    paragraphs: [
      'Ma... life-la evlo busy-ah irundhaalum, unakkaga konjam time eduthuko.',
      'Unakku pudicha vishayangal pannu.\nUnakku sandhosham kudukkura chinna chinna moments-ah enjoy pannu.',
      'Nee happy-ah irukkanum-ngradhu dhaan mukkiyam.',
      'Un smile-ah mattum eppavume lose pannidaadha. 🥹',
    ],
  },
  {
    id: 'house',
    name: 'Dream House',
    shortLabel: 'Dream House',
    markerPos: { top: '45%', left: '63%' },
    focus3D: { camX: 1.5, camY: 0.25, camZ: 6.0, teddyX: 1.4, teddyY: -0.55, teddyZ: 2.1, yaw: -0.35 },
    title: 'A PLACE WHERE YOU CAN ALWAYS FEEL SAFE ❤️',
    paragraphs: [
      'Unakku eppovavadhu ellame romba difficult-ah irukku-nu thonuchuna...',
      'Konjam rest eduthuko ma.',
      'Ellathayum ore naal-la solve pannanum-nu avasiyam illa.',
      'Unakku time kuduthuko.\nUnna nee nambikko.',
      'Unakku pudicha life-ah un pace-la vaazhu.',
      'Nee nimmadhiya irukkanum. Adhu dhaan mukkiyam. 💗',
    ],
  },
  {
    id: 'bridge',
    name: 'Rainbow Bridge',
    shortLabel: 'Rainbow Bridge',
    markerPos: { top: '63%', left: '51%' },
    focus3D: { camX: 0.1, camY: -0.55, camZ: 6.0, teddyX: 0.1, teddyY: -0.95, teddyZ: 2.2, yaw: 0.0 },
    title: 'YOUR DREAMS HAVE NO LIMITS.',
    paragraphs: [
      'Nee aasapadra edhuva irundhaalum adha achieve panna try pannu ma.',
      'Un journey vera yaarodaiyum compare pannadha.',
      'Unakku unnodha own speed irukku.',
      'Sinna steps-ah irundhaalum parava illa.',
      'Oru naal nee thirumbi paakkumbodhu, evlo dhooram vandhirukka-nu unakke puriyum.',
      'Believe in yourself, kutty! 🦋',
    ],
  },
  {
    id: 'lake',
    name: 'Peaceful Lake',
    shortLabel: 'Peaceful Lake',
    markerPos: { top: '54%', left: '35%' },
    focus3D: { camX: -1.4, camY: -0.15, camZ: 6.0, teddyX: -1.2, teddyY: -0.75, teddyZ: 2.1, yaw: -0.45 },
    title: 'JUST BREATHE, MA... 🕊️',
    paragraphs: [
      'Ellaa neramum strong-ah irukkanum-nu avasiyam illa.',
      'Sila neram tired-ah irukkalaam.\nSila neram silent-ah irukkalaam.',
      'Adhellam okay ma.',
      'Un manasukku konjam rest kudu.',
      'Unakku thevaiyaana nimmadhi un life-la eppavume irukkanum.',
      'Take care of yourself, my little one. 💗',
    ],
  },
  {
    id: 'sunset',
    name: 'Sunset Viewpoint',
    shortLabel: 'Sunset Viewpoint',
    markerPos: { top: '26%', left: '29%' },
    focus3D: { camX: -1.8, camY: 1.0, camZ: 6.2, teddyX: -1.5, teddyY: 0.15, teddyZ: 2.0, yaw: 0.25 },
    title: 'ONE LAST THING...',
    paragraphs: [
      'Indha world unakku nijamaave irundhirundha...',
      'Unakku pidicha madhiri ovvoru naalum inga vandhu relax pannirukkalaam.',
      'Aana nijathula indha maadhiri oru island illa-naalum...',
      'Un life-la ippadiyaana chinna chinna happiness moments niraiya irukkanum-nu aasapadren.',
      'Unakku sandhosham kudukkura vishayangal eppavume un kooda irukkanum.',
      'En thangha poovey... ❤️',
    ],
  },
];

export const SCENE1_INVITATION = {
  heading: 'Neetra maaa... 🥹',
  line1: 'Inniku unakkaga oru chinna world create pannirukken.',
  line2: 'Oru world where you can just be happy...',
  cta: 'ENTER YOUR LITTLE WORLD 🌷',
};

export const SCENE2_WELCOME = {
  heading: 'WELCOME TO YOUR LITTLE WORLD, MA! 💗',
  body: 'Indha world-la unakku pudicha madhiri suthalaam, enjoy pannalaam, relax pannalaam.',
  hint: 'Explore the island and discover your little surprises.',
};

export const SCENE3_TEDDY_INTRO = {
  lines: [
    'Hiii maaa! 🧸',
    'Naan dhaan un little teddy!',
    'En kooda indha island-ah explore panna variya?',
  ],
  cta: "LET'S EXPLORE! ❤️",
};

export const SCENE9_SURPRISE = {
  lines: [
    'Ma... indha world-la irukkura ellame unakkaga dhaan.',
    'Indha kutty teddy-um ippo un friend aayiduchu. 🥹',
    'Whenever you feel low, imagine this little teddy sitting beside you.',
  ],
  cta: 'KEEP MY TEDDY FOREVER 🧸',
};

export const SCENE10_FINALE = {
  heading: 'MY LITTLE WORLD FOR MY LITTLE ONE',
  paragraphs: [
    'Neetra ma...',
    'Unakku indha ulagathula ellame perfect-ah irukkanum-nu naan expect pannala.',
    'Aana un life-la sandhosham adhigama irukkanum.',
    'Unakku pudicha vishayangal nadakkanum.\nUn dreams nijamaaganum.\nUn manasu nimmadhiya irukkanum.',
    'Nee eppovume unna nee-ah love pannanum.',
    'Indha kutty island maadhiri un real life-um azhagana moments-ala nirainjirukkanum.',
    'And remember...',
    'Indha island-la oru teddy unakkaaga wait pannittu irukkum.',
    'Love you ma...\nEn kutty chellam...\nEn thangha poovey. 🫂💗',
  ],
  badge: 'DAY 11 – COMPLETED 🌷',
};
