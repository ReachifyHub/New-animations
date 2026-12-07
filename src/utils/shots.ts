export type ActId = 'all' | 'hook' | 'trial' | 'twist';

export interface ShotEntry {
  index: number;
  id: string;
  title: string;
  act: Exclude<ActId, 'all'>;
  startFrame: number;
  endFrame: number;
  light: string;
  camera: string;
  narration: string;
  sfxCue: string;
}

export const FPS = 30;
export const TOTAL_FRAMES = 1719;
export const TOTAL_DURATION_SEC = 57.29;

export const ACT_LABELS: Record<ActId, string> = {
  all: 'All 18 Shots',
  hook: 'Act I: Exhumation',
  trial: 'Act II: The Trial',
  twist: 'Act III: Twist & Fate',
};

export const SHOTS: ShotEntry[] = [
  {
    index: 1, id: 'hook_grave', title: 'Midnight Exhumation', act: 'hook',
    startFrame: 0, endFrame: 108, light: 'Moonlit Indigo',
    camera: 'Sarcophagus ECU pull-back',
    narration: 'Imagine being so hated that someone digs up your corpse…',
    sfxCue: 'Shovel digs & stone lid scrape',
  },
  {
    index: 2, id: 'hook_trial', title: 'The Empty Accused Throne', act: 'hook',
    startFrame: 109, endFrame: 169, light: 'Basilica Torchlight',
    camera: 'Flash whip to throne + gavel slam',
    narration: '…just to put you on trial.',
    sfxCue: 'Flash whoosh & courtroom slam',
  },
  {
    index: 3, id: 'rome_897', title: 'Rome, 897 AD', act: 'hook',
    startFrame: 170, endFrame: 299, light: 'Roman Golden Hour',
    camera: 'Tiber-to-Lateran curved crane glide',
    narration: 'In the year 897, something unbelievable happened in Rome.',
    sfxCue: 'Bronze cathedral bells',
  },
  {
    index: 4, id: 'formosus_dead', title: 'Nine Months in the Crypt', act: 'hook',
    startFrame: 300, endFrame: 412, light: 'Cold Crypt Slate',
    camera: 'Lateral tomb sweep + looming shadow',
    narration: 'Pope Formosus had been dead for nine months…',
    sfxCue: 'Autumn crypt wind & stone step',
  },
  {
    index: 5, id: 'stephen_exhume', title: 'Pope Stephen VI Orders It', act: 'hook',
    startFrame: 413, endFrame: 519, light: 'Torch & Moonlight',
    camera: 'Low-angle tilt to pit whip-pan',
    narration: '…when his successor, Pope Stephen the Sixth, ordered his body exhumed.',
    sfxCue: 'Staff stamp & earth rumble',
  },
  {
    index: 6, id: 'not_burial', title: 'Not a Burial Ceremony', act: 'hook',
    startFrame: 520, endFrame: 586, light: 'Moonlit Indigo',
    camera: 'Winch hoist + shocked priest tilt',
    narration: "But this wasn't a burial ceremony.",
    sfxCue: 'Rope pulley creak & gasp pop',
  },
  {
    index: 7, id: 'dress_corpse', title: 'Full Papal Vestments', act: 'trial',
    startFrame: 587, endFrame: 732, light: 'Basilica Torchlight',
    camera: 'Ante-room push-in',
    narration: 'They dressed the decomposing corpse in full papal clothing, placed it on a throne…',
    sfxCue: 'Buzzing flies, robe snaps & thump',
  },
  {
    index: 8, id: 'dragged_courtroom', title: 'Dragged Into Court', act: 'trial',
    startFrame: 733, endFrame: 795, light: 'Basilica Torchlight',
    camera: 'Low marble tracking glide',
    narration: '…and dragged it into a courtroom.',
    sfxCue: 'Wood-on-marble scrape & door boom',
  },
  {
    index: 9, id: 'questioning', title: 'Prosecuting a Dead Man', act: 'trial',
    startFrame: 796, endFrame: 960, light: 'Basilica Torchlight',
    camera: 'Over-shoulder judge to corpse rack',
    narration: 'Then the new pope began questioning him. A dead man was officially being prosecuted.',
    sfxCue: 'Wax seal stamp & courtroom echo',
  },
  {
    index: 10, id: 'deacon_defense', title: 'The Reluctant Deacon', act: 'trial',
    startFrame: 961, endFrame: 1101, light: 'Basilica Torchlight',
    camera: 'Focus rack from corpse to nervous deacon',
    narration: "Since Formosus couldn't defend himself, a deacon was appointed to answer the accusations.",
    sfxCue: 'Nervous shuffle & sweat drip',
  },
  {
    index: 11, id: 'verdict_guilty', title: 'Verdict: Guilty', act: 'trial',
    startFrame: 1102, endFrame: 1164, light: 'Verdict Crimson',
    camera: 'Tight push-in + 4.5° Dutch roll',
    narration: 'The verdict? Guilty.',
    sfxCue: 'Timpani roll & thunderous gavel slam',
  },
  {
    index: 12, id: 'punish_strip', title: 'Stripped of Office', act: 'trial',
    startFrame: 1165, endFrame: 1225, light: 'Basilica Torchlight',
    camera: 'Orbit around stripped throne',
    narration: 'They stripped away his papal clothing…',
    sfxCue: 'Cloth rip & tumbling tiara ring',
  },
  {
    index: 13, id: 'punish_rings', title: 'Three Papal Rings', act: 'trial',
    startFrame: 1226, endFrame: 1297, light: 'Verdict Crimson',
    camera: 'Macro velvet cushion insert',
    narration: '…cut three fingers from his right hand…',
    sfxCue: 'Metallic snip & 3 golden ring clinks',
  },
  {
    index: 14, id: 'punish_tiber', title: 'Cast Into the Tiber', act: 'trial',
    startFrame: 1298, endFrame: 1376, light: 'Roman Dusk',
    camera: 'Bridge parapet tilt-down to splash',
    narration: '…and threw his body into the Tiber River.',
    sfxCue: 'Heave whoosh & Tiber splash',
  },
  {
    index: 15, id: 'twist_sting', title: "Here's the Twist", act: 'twist',
    startFrame: 1377, endFrame: 1419, light: 'Storm Slate',
    camera: 'Sudden Dutch whip push on Stephen',
    narration: "But here's the twist.",
    sfxCue: 'Music stops cold — brass/sub sting',
  },
  {
    index: 16, id: 'twist_crowd', title: 'Rome Outraged', act: 'twist',
    startFrame: 1420, endFrame: 1472, light: 'Storm Slate',
    camera: 'Torchlit piazza mob sweep',
    narration: 'The public was so outraged…',
    sfxCue: 'Angry Roman crowd roar',
  },
  {
    index: 17, id: 'twist_prison', title: 'Imprisoned & Killed', act: 'twist',
    startFrame: 1473, endFrame: 1571, light: 'Dungeon Dark',
    camera: 'Gate slam push as candle snuffs out',
    narration: '…that Stephen himself was eventually imprisoned and killed.',
    sfxCue: 'Iron gate clang & snuffed candle',
  },
  {
    index: 18, id: 'payoff', title: 'Empty Throne Adrift', act: 'twist',
    startFrame: 1572, endFrame: 1718, light: 'Roman Dusk',
    camera: 'Floating throne reveal -> Lateran crane-up',
    narration: 'A dead pope had been punished, and the man who ordered it paid with his own life.',
    sfxCue: 'Flowing Tiber & two solemn bells',
  },
];

export function frameToSeconds(frame: number): number {
  return Math.max(0, frame) / FPS;
}

export function secondsToFrame(seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.min(TOTAL_FRAMES - 1, Math.floor(seconds * FPS));
}

export function findShotAtTime(seconds: number): ShotEntry {
  const frame = secondsToFrame(seconds);
  return SHOTS.find((s) => frame >= s.startFrame && frame <= s.endFrame) ?? SHOTS[SHOTS.length - 1];
}

export function formatTimecode(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${mins}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function filterShots(shots: ShotEntry[], act: ActId, query: string): ShotEntry[] {
  const q = query.trim().toLowerCase();
  return shots.filter((s) => {
    if (act !== 'all' && s.act !== act) return false;
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.narration.toLowerCase().includes(q) ||
      s.light.toLowerCase().includes(q) ||
      s.sfxCue.toLowerCase().includes(q)
    );
  });
}

export function getProgressPercent(currentTime: number, duration: number = TOTAL_DURATION_SEC): number {
  if (!Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) return 0;
  return Math.max(0, Math.min(100, (currentTime / duration) * 100));
}
