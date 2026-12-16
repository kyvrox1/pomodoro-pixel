/**
 * Storage abstraction layer - works with localStorage + IndexedDB (idb-keyval)
 * Handles all data persistence for the app
 */

import { get, set, del, keys, clear } from 'idb-keyval';

// ============================================
// TYPES
// ============================================

export type TimerMode = 'work' | 'break' | 'longbreak' | 'custom';

export interface TimerPreset {
  id: string;
  name: string;
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
}

export interface CustomTimerSettings {
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
  soundVariant: SoundVariant;
  timerVariant: TimerVariant;
}

export type SoundVariant = 'mechanical' | 'digital' | 'nature' | 'holiday' | 'soft';
export type TimerVariant = 'pomodoro' | 'shortbreak' | 'longbreak' | 'flow' | 'custom';

export interface SessionStats {
  totalPomodoros: number;
  totalWorkMinutes: number;
  totalBreakMinutes: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  dailyHistory: Record<string, number>; // date -> pomodoros count
  sessions: SessionRecord[];
}

export interface SessionRecord {
  id: string;
  date: string;
  mode: TimerMode;
  durationMinutes: number;
  completed: boolean;
  timestamp: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: BadgeCondition;
  earnedAt: number | null;
  isCustom: boolean;
}

export interface BadgeCondition {
  type: 'count' | 'streak' | 'timeOfDay' | 'mode' | 'custom';
  target: number;
  mode?: TimerMode;
  timeRange?: { start: number; end: number }; // hours 0-23
  customCheck?: (stats: SessionStats, profile: Profile) => boolean;
}

export interface Profile {
  id: string;
  nickname: string;
  avatarSeed: string;
  createdAt: number;
  recoveryCode: RecoveryCode;
  settings: UserSettings;
  stats: SessionStats;
  badges: Badge[];
  customBadges: Badge[];
}

export interface RecoveryCode {
  hex: string;
  mnemonic: string;
}

export interface UserSettings {
  language: 'pl' | 'en';
  theme: 'normal' | 'pixel';
  holidayMode: 'off' | 'auto' | 'on';
  backgroundId: string;
  musicEnabled: boolean;
  musicVariant: MusicVariant;
  musicVolume: number;
  timerSettings: CustomTimerSettings;
  notificationsEnabled: boolean;
  reducedMotion: boolean;
  autoSave: boolean;
}

export type MusicVariant = 'lofi' | 'ambient' | 'holiday' | 'none';

export interface AppData {
  version: number;
  profile: Profile | null;
  hasSeenWelcome: boolean;
}

// ============================================
// DEFAULT VALUES
// ============================================

const DEFAULT_PRESETS: TimerPreset[] = [
  {
    id: 'pomodoro',
    name: 'Pomodoro Classic',
    workMinutes: 25,
    breakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
  },
  {
    id: 'short',
    name: 'Quick Focus',
    workMinutes: 15,
    breakMinutes: 3,
    longBreakMinutes: 10,
    sessionsBeforeLongBreak: 3,
  },
  {
    id: 'long',
    name: 'Deep Work',
    workMinutes: 50,
    breakMinutes: 10,
    longBreakMinutes: 20,
    sessionsBeforeLongBreak: 2,
  },
  {
    id: 'ultradian',
    name: 'Ultradian Rhythm',
    workMinutes: 90,
    breakMinutes: 20,
    longBreakMinutes: 30,
    sessionsBeforeLongBreak: 1,
  },
  {
    id: 'flow',
    name: 'Flow Mode (Count Up)',
    workMinutes: 0,
    breakMinutes: 0,
    longBreakMinutes: 0,
    sessionsBeforeLongBreak: 0,
  },
];

const DEFAULT_TIMER_SETTINGS: CustomTimerSettings = {
  workMinutes: 25,
  breakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartWork: false,
  soundEnabled: true,
  soundVariant: 'soft',
  timerVariant: 'pomodoro',
};

const DEFAULT_SETTINGS: UserSettings = {
  language: 'pl',
  theme: 'normal',
  holidayMode: 'auto',
  backgroundId: 'gradient-1',
  musicEnabled: true,
  musicVariant: 'lofi',
  musicVolume: 0.3,
  timerSettings: DEFAULT_TIMER_SETTINGS,
  notificationsEnabled: true,
  reducedMotion: false,
  autoSave: true,
};

const DEFAULT_STATS: SessionStats = {
  totalPomodoros: 0,
  totalWorkMinutes: 0,
  totalBreakMinutes: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  dailyHistory: {},
  sessions: [],
};

const DEFAULT_BADGES: Badge[] = [
  {
    id: 'first-pomodoro',
    name: { pl: 'Pierwszy Pomodoro', en: 'First Pomodoro' },
    description: { pl: 'Ukończ pierwszy pomodoro', en: 'Complete your first pomodoro' },
    icon: '🎯',
    condition: { type: 'count', target: 1 },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'ten-pomodoros',
    name: { pl: 'Dziesiątka', en: 'Ten Count' },
    description: { pl: 'Ukończ 10 pomodorów', en: 'Complete 10 pomodoros' },
    icon: '🔟',
    condition: { type: 'count', target: 10 },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'fifty-pomodoros',
    name: { pl: 'Półsetka', en: 'Fifty Strong' },
    description: { pl: 'Ukończ 50 pomodorów', en: 'Complete 50 pomodoros' },
    icon: '💪',
    condition: { type: 'count', target: 50 },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'hundred-pomodoros',
    name: { pl: 'Staść', en: 'Century Club' },
    description: { pl: 'Ukończ 100 pomodorów', en: 'Complete 100 pomodoros' },
    icon: '💯',
    condition: { type: 'count', target: 100 },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'week-streak',
    name: { pl: 'Tydzień z rzędu', en: 'Week Streak' },
    description: { pl: 'Pracuj 7 dni z rzędu', en: 'Work 7 days in a row' },
    icon: '📅',
    condition: { type: 'streak', target: 7 },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'month-streak',
    name: { pl: 'Miesiąc z rzędu', en: 'Month Streak' },
    description: { pl: 'Pracuj 30 dni z rzędu', en: 'Work 30 days in a row' },
    icon: '🗓️',
    condition: { type: 'streak', target: 30 },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'night-owl',
    name: { pl: 'Nocny Mark', en: 'Night Owl' },
    description: { pl: 'Ukończ pomodoro po północy', en: 'Complete a pomodoro after midnight' },
    icon: '🦉',
    condition: { type: 'timeOfDay', target: 1, timeRange: { start: 0, end: 5 } },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'early-bird',
    name: { pl: 'Wczesny Ptaszek', en: 'Early Bird' },
    description: { pl: 'Ukończ pomodoro przed 6 rano', en: 'Complete a pomodoro before 6 AM' },
    icon: '🐦',
    condition: { type: 'timeOfDay', target: 1, timeRange: { start: 4, end: 6 } },
    earnedAt: null,
    isCustom: false,
  },
  {
    id: 'marathon',
    name: { pl: 'Maratończyk', en: 'Marathoner' },
    description: { pl: 'Ukończ 4 pomodory z rzędu bez przerwy', en: 'Complete 4 pomodoros in a row without long break' },
    icon: '🏃',
    condition: { type: 'custom', target: 4, customCheck: (stats) => {
      let consecutive = 0;
      for (let i = stats.sessions.length - 1; i >= 0; i--) {
        if (stats.sessions[i].mode === 'work' && stats.sessions[i].completed) {
          consecutive++;
          if (consecutive >= 4) return true;
        } else if (stats.sessions[i].mode === 'longbreak') {
          break;
        }
      }
      return false;
    }},
    earnedAt: null,
    isCustom: false,
  },
];

// ============================================
// STORAGE KEYS
// ============================================

const STORAGE_KEY = 'pomodoro-pixel-data';
const STORAGE_VERSION = 1;

// ============================================
// HELPER FUNCTIONS
// ============================================

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateAvatarSeed(): string {
  const adjectives = ['happy', 'calm', 'focused', 'bright', 'swift', 'cozy', 'zen', 'sharp'];
  const nouns = ['cat', 'fox', 'owl', 'bear', 'rabbit', 'deer', 'panda', 'koala'];
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]}-${nouns[Math.floor(Math.random() * nouns.length)]}-${Math.floor(Math.random() * 1000)}`;
}

function generateRecoveryCode(): RecoveryCode {
  // Generate 32 bytes (256 bits) of entropy
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  const hex = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');

  // Generate BIP-39 style mnemonic (12 words from 2048 wordlist)
  // Using a simplified wordlist for demo
  const wordlist = [
    'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
    'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
    'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
    'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
    'advice', 'aerobic', 'affair', 'afford', 'afraid', 'again', 'age', 'agent',
    'agree', 'ahead', 'aim', 'air', 'airport', 'aisle', 'alarm', 'album',
    'alcohol', 'alert', 'alien', 'all', 'alley', 'allow', 'almost', 'alone',
    'alpha', 'already', 'also', 'alter', 'always', 'amateur', 'amazing', 'among',
    'amount', 'amuse', 'analyst', 'anchor', 'ancient', 'anger', 'angle', 'angry',
    'animal', 'ankle', 'announce', 'annual', 'another', 'answer', 'antenna', 'antique',
    'anxiety', 'any', 'apart', 'apology', 'appear', 'apple', 'approve', 'april',
    'arch', 'arctic', 'area', 'arena', 'argue', 'arm', 'armed', 'armor',
    'army', 'around', 'arrange', 'arrest', 'arrive', 'arrow', 'art', 'artefact',
    'artist', 'artwork', 'ask', 'aspect', 'assault', 'asset', 'assist', 'assume',
    'asthma', 'athlete', 'atom', 'attack', 'attend', 'attitude', 'attract', 'auction',
    'audit', 'august', 'aunt', 'author', 'auto', 'autumn', 'average', 'avocado',
    'avoid', 'awake', 'aware', 'away', 'awesome', 'awful', 'awkward', 'axis',
    'baby', 'bachelor', 'bacon', 'badge', 'bag', 'balance', 'balcony', 'ball',
    'bamboo', 'banana', 'banner', 'bar', 'barely', 'bargain', 'barrel', 'base',
    'basic', 'basket', 'battle', 'beach', 'bean', 'beauty', 'because', 'become',
    'beef', 'before', 'begin', 'behave', 'behind', 'believe', 'below', 'belt',
    'bench', 'benefit', 'best', 'betray', 'better', 'between', 'beyond', 'bicycle',
    'bid', 'bike', 'bind', 'biology', 'bird', 'birth', 'bitter', 'black',
    'blade', 'blame', 'blanket', 'blast', 'bleak', 'bless', 'blind', 'blood',
    'blossom', 'blouse', 'blue', 'blur', 'blush', 'board', 'boat', 'body',
    'boil', 'bomb', 'bone', 'bonus', 'book', 'boost', 'border', 'boring',
    'borrow', 'boss', 'bottom', 'bounce', 'box', 'boy', 'bracket', 'brain',
    'brand', 'brass', 'brave', 'bread', 'breeze', 'brick', 'bridge', 'brief',
    'bright', 'bring', 'brisk', 'broccoli', 'broken', 'bronze', 'broom', 'brother',
    'brown', 'brush', 'bubble', 'buddy', 'budget', 'buffalo', 'build', 'bulb',
    'bulk', 'bullet', 'bundle', 'bunker', 'burden', 'burger', 'burst', 'bus',
    'business', 'busy', 'butter', 'buyer', 'buzz', 'cabbage', 'cabin', 'cable',
    'cactus', 'cage', 'cake', 'call', 'calm', 'camera', 'camp', 'can',
    'canal', 'cancel', 'candy', 'cannon', 'canoe', 'canvas', 'canyon', 'capable',
    'capital', 'captain', 'car', 'carbon', 'card', 'cargo', 'carpet', 'carry',
    'cart', 'case', 'cash', 'casino', 'castle', 'casual', 'cat', 'catalog',
    'catch', 'category', 'cattle', 'caught', 'cause', 'caution', 'cave', 'ceiling',
    'celery', 'cement', 'census', 'century', 'cereal', 'certain', 'chair', 'chalk',
    'champion', 'change', 'chaos', 'chapter', 'charge', 'chase', 'chat', 'cheap',
    'check', 'cheese', 'chef', 'cherry', 'chest', 'chicken', 'chief', 'child',
    'chimney', 'choice', 'choose', 'chronic', 'chuckle', 'chunk', 'churn', 'cigar',
    'cinnamon', 'circle', 'citizen', 'city', 'civil', 'claim', 'clap', 'clarify',
    'claw', 'clay', 'clean', 'clerk', 'clever', 'click', 'client', 'cliff',
    'climb', 'clinic', 'clip', 'clock', 'clog', 'close', 'cloth', 'cloud',
    'clown', 'club', 'clump', 'cluster', 'clutch', 'coach', 'coast', 'coconut',
    'code', 'coffee', 'coil', 'coin', 'collect', 'color', 'column', 'combine',
    'come', 'comfort', 'comic', 'common', 'company', 'concert', 'conduct', 'confirm',
    'congress', 'connect', 'consider', 'control', 'convince', 'cook', 'cool', 'copper',
    'copy', 'coral', 'core', 'corn', 'correct', 'cost', 'cotton', 'couch',
    'country', 'couple', 'course', 'cousin', 'cover', 'coyote', 'crack', 'cradle',
    'craft', 'cram', 'crane', 'crash', 'crater', 'crawl', 'crazy', 'cream',
    'credit', 'creek', 'crew', 'cricket', 'crime', 'crisp', 'critic', 'crop',
    'cross', 'crouch', 'crowd', 'crucial', 'cruel', 'cruise', 'crumble', 'crunch',
    'crush', 'cry', 'crystal', 'cube', 'culture', 'cup', 'cupboard', 'curious',
    'current', 'curtain', 'curve', 'cushion', 'custom', 'cute', 'cycle', 'dad',
    'damage', 'damp', 'dance', 'danger', 'daring', 'dash', 'daughter', 'dawn',
    'day', 'deal', 'debate', 'debris', 'decade', 'december', 'decide', 'decline',
    'decorate', 'decrease', 'deer', 'defense', 'define', 'defy', 'degree', 'delay',
    'deliver', 'demand', 'demise', 'denial', 'dentist', 'deny', 'depart', 'depend',
    'deposit', 'depth', 'deputy', 'derive', 'describe', 'desert', 'design', 'desk',
    'despair', 'destroy', 'detail', 'detect', 'develop', 'device', 'devote', 'diagram',
    'dial', 'diamond', 'diary', 'dice', 'diesel', 'diet', 'differ', 'digital',
    'dignity', 'dilemma', 'dinner', 'dinosaur', 'direct', 'dirt', 'disagree', 'discover',
    'disease', 'dish', 'dismiss', 'disorder', 'display', 'distance', 'divert', 'divide',
    'divorce', 'dizzy', 'doctor', 'document', 'dog', 'doll', 'dolphin', 'domain',
    'donate', 'donkey', 'donor', 'door', 'dose', 'double', 'dove', 'draft',
    'dragon', 'drama', 'drastic', 'draw', 'dream', 'dress', 'drift', 'drill',
    'drink', 'drip', 'drive', 'drop', 'drum', 'dry', 'duck', 'dumb',
    'dune', 'during', 'dust', 'dutch', 'duty', 'dwarf', 'dynamic', 'eager',
    'eagle', 'early', 'earn', 'earth', 'easily', 'east', 'easy', 'echo',
    'ecology', 'economy', 'edge', 'edit', 'educate', 'effort', 'egg', 'eight',
    'either', 'elbow', 'elder', 'electric', 'elegant', 'element', 'elephant', 'elevator',
    'elite', 'else', 'embark', 'embody', 'embrace', 'emerge', 'emotion', 'employ',
    'empower', 'empty', 'enable', 'enact', 'end', 'endless', 'endorse', 'enemy',
    'energy', 'enforce', 'engage', 'engine', 'enhance', 'enjoy', 'enlist', 'enough',
    'enrich', 'enroll', 'ensure', 'enter', 'entire', 'entry', 'envelope', 'episode',
    'equal', 'equip', 'era', 'erase', 'erode', 'erosion', 'error', 'erupt',
    'escape', 'essay', 'essence', 'estate', 'eternal', 'ethics', 'evidence', 'evil',
    'evoke', 'evolve', 'exact', 'example', 'excess', 'exchange', 'excite', 'exclude',
    'excuse', 'execute', 'exercise', 'exhaust', 'exhibit', 'exile', 'exist', 'exit',
    'exotic', 'expand', 'expect', 'expire', 'explain', 'expose', 'express', 'extend',
    'extra', 'eye', 'eyebrow', 'fabric', 'face', 'faculty', 'fade', 'faint',
    'faith', 'fall', 'false', 'fame', 'family', 'famous', 'fan', 'fancy',
    'fantasy', 'farm', 'fashion', 'fat', 'fatal', 'father', 'fatigue', 'fault',
    'favorite', 'fear', 'feature', 'february', 'federal', 'fee', 'feed', 'feel',
    'female', 'fence', 'festival', 'fetch', 'fever', 'few', 'fiber', 'fiction',
    'field', 'figure', 'file', 'film', 'filter', 'final', 'find', 'fine',
    'finger', 'finish', 'fire', 'firm', 'first', 'fiscal', 'fish', 'fit',
    'fitness', 'fix', 'flag', 'flame', 'flash', 'flat', 'flavor', 'flee',
    'flight', 'flip', 'float', 'flock', 'floor', 'flower', 'fluid', 'flush',
    'fly', 'foam', 'focus', 'fog', 'foil', 'fold', 'follow', 'food',
    'foot', 'force', 'forest', 'forget', 'fork', 'fortune', 'forum', 'forward',
    'fossil', 'foster', 'found', 'fox', 'fragile', 'frame', 'frequent', 'fresh',
    'friend', 'fringe', 'frog', 'front', 'frost', 'frown', 'frozen', 'fruit',
    'fuel', 'fun', 'funny', 'furnace', 'fury', 'future', 'gadget', 'gain',
    'galaxy', 'gallery', 'game', 'gap', 'garage', 'garbage', 'garden', 'garlic',
    'gas', 'gasp', 'gate', 'gather', 'gauge', 'gaze', 'general', 'genius',
    'genre', 'gentle', 'genuine', 'gesture', 'ghost', 'giant', 'gift', 'giggle',
    'ginger', 'giraffe', 'girl', 'give', 'glad', 'glance', 'glare', 'glass',
    'glide', 'glimpse', 'globe', 'gloom', 'glory', 'glove', 'glow', 'glue',
    'goat', 'goddess', 'gold', 'good', 'goose', 'gorilla', 'gospel', 'gossip',
    'govern', 'gown', 'grab', 'grace', 'grain', 'grant', 'grape', 'grass',
    'gravity', 'great', 'green', 'grid', 'grief', 'grit', 'grocery', 'group',
    'grow', 'grunt', 'guard', 'guess', 'guide', 'guilt', 'guitar', 'gun',
    'gym', 'habit', 'hair', 'half', 'hammer', 'hamster', 'hand', 'happy',
    'harbor', 'hard', 'harsh', 'harvest', 'hat', 'have', 'hawk', 'hazard',
    'head', 'health', 'heart', 'heavy', 'hedgehog', 'height', 'hello', 'helmet',
    'help', 'hen', 'hero', 'hidden', 'high', 'hill', 'hint', 'hip',
    'hire', 'history', 'hobby', 'hockey', 'hold', 'hole', 'holiday', 'hollow',
    'home', 'honey', 'hood', 'hope', 'horn', 'horror', 'horse', 'hospital',
    'host', 'hotel', 'hour', 'hover', 'hub', 'huge', 'human', 'humble',
    'humor', 'hundred', 'hungry', 'hunt', 'hurdle', 'hurry', 'hurt', 'husband',
    'hybrid', 'ice', 'icon', 'idea', 'identify', 'idle', 'ignore', 'ill',
    'illegal', 'illness', 'image', 'imitate', 'immense', 'immune', 'impact', 'impose',
    'improve', 'impulse', 'inch', 'include', 'income', 'increase', 'index', 'indicate',
    'indoor', 'industry', 'infant', 'inflict', 'inform', 'inhale', 'inherit', 'initial',
    'inject', 'injury', 'inmate', 'inner', 'innocent', 'input', 'inquiry', 'insane',
    'insect', 'inside', 'inspire', 'install', 'intact', 'interest', 'into', 'invest',
    'invite', 'involve', 'iron', 'island', 'isolate', 'issue', 'item', 'ivory',
    'jacket', 'jaguar', 'jar', 'jazz', 'jealous', 'jeans', 'jelly', 'jewel',
    'job', 'join', 'joke', 'journey', 'joy', 'judge', 'juice', 'jump',
    'jungle', 'junior', 'junk', 'just', 'kangaroo', 'keen', 'keep', 'ketchup',
    'key', 'kick', 'kid', 'kidney', 'kind', 'kingdom', 'kiss', 'kit',
    'kitchen', 'kite', 'kitten', 'kiwi', 'knee', 'knife', 'knock', 'know',
    'lab', 'label', 'labor', 'ladder', 'lady', 'lake', 'lamp', 'language',
    'laptop', 'large', 'later', 'latin', 'laugh', 'laundry', 'lava', 'law',
    'lawn', 'lawsuit', 'layer', 'lazy', 'leader', 'leaf', 'learn', 'leave',
    'lecture', 'left', 'leg', 'legal', 'legend', 'leisure', 'lemon', 'lend',
    'length', 'lens', 'leopard', 'lesson', 'letter', 'level', 'liar', 'liberty',
    'library', 'license', 'life', 'lift', 'light', 'like', 'limb', 'limit',
    'link', 'lion', 'liquid', 'list', 'little', 'live', 'lizard', 'load',
    'loan', 'lobster', 'local', 'lock', 'logic', 'lonely', 'long', 'loop',
    'lottery', 'loud', 'lounge', 'love', 'loyal', 'lucky', 'luggage', 'lumber',
    'lunar', 'lunch', 'luxury', 'lyrics', 'machine', 'mad', 'magic', 'magnet',
    'maid', 'mail', 'main', 'major', 'make', 'mammal', 'man', 'manage',
    'mandate', 'mango', 'mansion', 'manual', 'maple', 'marathon', 'margin', 'marine',
    'market', 'marriage', 'mask', 'mass', 'master', 'match', 'material', 'math',
    'matrix', 'matter', 'maximum', 'maze', 'meadow', 'mean', 'measure', 'meat',
    'mechanic', 'medal', 'media', 'melody', 'melt', 'member', 'memory', 'mention',
    'menu', 'mercy', 'merge', 'merit', 'merry', 'mesh', 'message', 'metal',
    'method', 'middle', 'midnight', 'milk', 'million', 'mimic', 'mind', 'minimum',
    'minor', 'minute', 'miracle', 'mirror', 'misery', 'miss', 'mistake', 'mix',
    'mixed', 'mixture', 'mobile', 'model', 'modify', 'mom', 'moment', 'monitor',
    'monkey', 'monster', 'month', 'moon', 'moral', 'more', 'morning', 'mosquito',
    'mother', 'motion', 'motor', 'mountain', 'mouse', 'move', 'movie', 'much',
    'muffin', 'mule', 'multiply', 'muscle', 'museum', 'mushroom', 'music', 'must',
    'mutual', 'myself', 'mystery', 'myth', 'naive', 'name', 'napkin', 'narrow',
    'nasty', 'nation', 'nature', 'near', 'neck', 'need', 'negative', 'neglect',
    'neither', 'nephew', 'nerve', 'nest', 'net', 'network', 'neutral', 'never',
    'news', 'next', 'nice', 'night', 'noble', 'noise', 'nominee', 'noodle',
    'normal', 'north', 'nose', 'notable', 'note', 'nothing', 'notice', 'novel',
    'now', 'nuclear', 'number', 'nurse', 'nut', 'oak', 'obey', 'object',
    'oblige', 'obscure', 'observe', 'obtain', 'obvious', 'occur', 'ocean', 'october',
    'odor', 'off', 'offer', 'office', 'often', 'oil', 'okay', 'old',
    'olive', 'olympic', 'omit', 'once', 'one', 'onion', 'online', 'only',
    'open', 'opera', 'opinion', 'oppose', 'option', 'orange', 'orbit', 'orchard',
    'order', 'ordinary', 'organ', 'orient', 'original', 'orphan', 'ostrich', 'other',
    'outdoor', 'outer', 'output', 'outside', 'oval', 'oven', 'over', 'own',
    'owner', 'oxygen', 'oyster', 'ozone', 'pact', 'paddle', 'page', 'pair',
    'palace', 'palm', 'panda', 'panel', 'panic', 'panther', 'paper', 'parade',
    'parent', 'park', 'parrot', 'party', 'pass', 'patch', 'path', 'patient',
    'patrol', 'pattern', 'pause', 'pave', 'payment', 'peace', 'peanut', 'pear',
    'peasant', 'pelican', 'pen', 'penalty', 'pencil', 'people', 'pepper', 'perfect',
    'permit', 'person', 'pet', 'phone', 'photo', 'phrase', 'physical', 'piano',
    'picnic', 'picture', 'piece', 'pig', 'pigeon', 'pill', 'pilot', 'pink',
    'pioneer', 'pipe', 'pistol', 'pitch', 'pizza', 'place', 'planet', 'plastic',
    'plate', 'play', 'please', 'pledge', 'pluck', 'plug', 'plunge', 'poem',
    'poet', 'point', 'polar', 'pole', 'police', 'pond', 'pony', 'pool',
    'popular', 'portion', 'position', 'possible', 'post', 'potato', 'pottery', 'poverty',
    'powder', 'power', 'practice', 'praise', 'predict', 'prefer', 'prepare', 'present',
    'pretty', 'prevent', 'price', 'pride', 'primary', 'print', 'priority', 'prison',
    'private', 'prize', 'problem', 'process', 'produce', 'profit', 'program', 'project',
    'promote', 'proof', 'property', 'prosper', 'protect', 'proud', 'provide', 'public',
    'pudding', 'pull', 'pulp', 'pulse', 'pumpkin', 'punch', 'pupil', 'puppy',
    'purchase', 'purity', 'purpose', 'purse', 'push', 'put', 'puzzle', 'pyramid',
    'quality', 'quantum', 'quarter', 'question', 'quick', 'quit', 'quiz', 'quote',
    'rabbit', 'raccoon', 'race', 'rack', 'radar', 'radio', 'rail', 'rain',
    'raise', 'rally', 'ramp', 'ranch', 'random', 'range', 'rapid', 'rare',
    'rate', 'rather', 'raven', 'raw', 'reach', 'react', 'read', 'real',
    'realize', 'reason', 'rebel', 'rebuild', 'recall', 'receive', 'recipe', 'record',
    'recycle', 'reduce', 'reflect', 'reform', 'refuse', 'region', 'regret', 'regular',
    'reject', 'relax', 'release', 'relief', 'rely', 'remain', 'remember', 'remind',
    'remove', 'render', 'renew', 'rent', 'reopen', 'repair', 'repeat', 'replace',
    'report', 'require', 'rescue', 'resemble', 'resist', 'resource', 'response', 'result',
    'retire', 'retreat', 'return', 'reunion', 'reveal', 'review', 'reward', 'rhythm',
    'rib', 'ribbon', 'rice', 'rich', 'ride', 'ridge', 'rifle', 'right',
    'rigid', 'ring', 'riot', 'ripple', 'risk', 'ritual', 'rival', 'river',
    'road', 'roast', 'robot', 'robust', 'rocket', 'romance', 'roof', 'rookie',
    'room', 'rose', 'rotate', 'rough', 'round', 'route', 'royal', 'rubber',
    'rude', 'rug', 'rule', 'run', 'runway', 'rural', 'sad', 'saddle',
    'sadness', 'safe', 'sail', 'salad', 'salmon', 'salon', 'salt', 'salute',
    'same', 'sample', 'sand', 'satisfy', 'satoshi', 'sauce', 'sausage', 'save',
    'say', 'scale', 'scan', 'scare', 'scatter', 'scene', 'scheme', 'school',
    'science', 'scissors', 'scorpion', 'scout', 'scrap', 'screen', 'script', 'scrub',
    'sea', 'search', 'season', 'seat', 'second', 'secret', 'section', 'security',
    'seed', 'seek', 'segment', 'select', 'sell', 'seminar', 'senior', 'sense',
    'sentence', 'series', 'service', 'session', 'settle', 'setup', 'seven', 'shadow',
    'shaft', 'shallow', 'share', 'shed', 'shell', 'sheriff', 'shield', 'shift',
    'shine', 'ship', 'shiver', 'shock', 'shoe', 'shoot', 'shop', 'short',
    'shoulder', 'shove', 'shrimp', 'shrug', 'shuffle', 'shy', 'sibling', 'sick',
    'side', 'siege', 'sight', 'sign', 'silent', 'silk', 'silly', 'silver',
    'similar', 'simple', 'since', 'sing', 'siren', 'sister', 'situate', 'six',
    'size', 'skate', 'sketch', 'ski', 'skill', 'skin', 'skirt', 'skull',
    'slab', 'slam', 'sleep', 'slender', 'slice', 'slide', 'slight', 'slim',
    'slogan', 'slot', 'slow', 'slush', 'small', 'smart', 'smile', 'smoke',
    'smooth', 'snack', 'snake', 'snap', 'sniff', 'snow', 'soap', 'soccer',
    'social', 'sock', 'soda', 'soft', 'solar', 'soldier', 'solid', 'solution',
    'solve', 'someone', 'song', 'soon', 'sorry', 'sort', 'soul', 'sound',
    'soup', 'source', 'south', 'space', 'spare', 'spatial', 'spawn', 'speak',
    'special', 'speed', 'spell', 'spend', 'sphere', 'spice', 'spider', 'spike',
    'spin', 'spirit', 'split', 'spoil', 'sponsor', 'spoon', 'sport', 'spot',
    'spray', 'spread', 'spring', 'spy', 'square', 'squeeze', 'squirrel', 'stable',
    'stadium', 'staff', 'stage', 'stairs', 'stamp', 'stand', 'start', 'state',
    'stay', 'steak', 'steel', 'stem', 'step', 'stereo', 'stick', 'still',
    'sting', 'stock', 'stomach', 'stone', 'stool', 'story', 'stove', 'strategy',
    'street', 'strike', 'strong', 'struggle', 'student', 'stuff', 'stumble', 'style',
    'subject', 'submit', 'subway', 'success', 'such', 'sudden', 'suffer', 'sugar',
    'suggest', 'suit', 'summer', 'sun', 'sunny', 'sunset', 'super', 'supply',
    'supreme', 'sure', 'surface', 'surge', 'surprise', 'surround', 'survey', 'suspect',
    'sustain', 'swallow', 'swamp', 'swap', 'swarm', 'swear', 'sweet', 'swift',
    'swim', 'swing', 'switch', 'sword', 'symbol', 'symptom', 'syrup', 'system',
    'table', 'tackle', 'tag', 'tail', 'talent', 'talk', 'tank', 'tape',
    'target', 'task', 'taste', 'tattoo', 'taxi', 'teach', 'team', 'tell',
    'ten', 'tenant', 'tennis', 'tent', 'term', 'test', 'text', 'thank',
    'that', 'theme', 'then', 'theory', 'there', 'they', 'thing', 'this',
    'thought', 'three', 'thrive', 'throw', 'thumb', 'thunder', 'ticket', 'tide',
    'tiger', 'tilt', 'timber', 'time', 'tiny', 'tip', 'tired', 'tissue',
    'title', 'toast', 'tobacco', 'today', 'toddler', 'toe', 'together', 'toilet',
    'token', 'tomato', 'tomorrow', 'tone', 'tongue', 'tonight', 'tool', 'tooth',
    'top', 'topic', 'topple', 'torch', 'tornado', 'tortoise', 'toss', 'total',
    'tourist', 'toward', 'tower', 'town', 'toy', 'track', 'trade', 'traffic',
    'tragic', 'train', 'transfer', 'trap', 'trash', 'travel', 'tray', 'treat',
    'tree', 'trend', 'trial', 'tribe', 'trick', 'trigger', 'trim', 'trip',
    'trophy', 'trouble', 'truck', 'true', 'truly', 'trumpet', 'trust', 'truth',
    'try', 'tube', 'tuition', 'tumble', 'tuna', 'tunnel', 'turkey', 'turn',
    'turtle', 'twelve', 'twenty', 'twice', 'twin', 'twist', 'two', 'type',
    'typical', 'ugly', 'umbrella', 'unable', 'unaware', 'uncle', 'uncover', 'under',
    'undo', 'unfair', 'unfold', 'unhappy', 'uniform', 'unique', 'unit', 'universe',
    'unknown', 'unlock', 'until', 'unusual', 'unveil', 'update', 'upgrade', 'uphold',
    'upon', 'upper', 'upset', 'urban', 'urge', 'usage', 'use', 'used',
    'useful', 'useless', 'usual', 'utility', 'vacant', 'vacuum', 'vague', 'valid',
    'valley', 'valve', 'van', 'vanish', 'vapor', 'various', 'vast', 'vault',
    'vehicle', 'velvet', 'vendor', 'venture', 'venue', 'verb', 'verify', 'version',
    'very', 'vessel', 'veteran', 'viable', 'vibrant', 'vicious', 'victory', 'video',
    'view', 'village', 'vintage', 'violin', 'virtual', 'virus', 'visa', 'visit',
    'visual', 'vital', 'vivid', 'vocal', 'voice', 'void', 'volcano', 'volume',
    'vote', 'voyage', 'wage', 'wagon', 'wait', 'walk', 'wall', 'walnut',
    'want', 'warfare', 'warm', 'warrior', 'wash', 'wasp', 'waste', 'water',
    'wave', 'way', 'wealth', 'weapon', 'wear', 'weasel', 'weather', 'web',
    'wedding', 'weekend', 'weird', 'welcome', 'west', 'wet', 'whale', 'what',
    'wheat', 'wheel', 'when', 'where', 'whip', 'whisper', 'wide', 'width',
    'wife', 'wild', 'will', 'win', 'window', 'wine', 'wing', 'wink',
    'winner', 'winter', 'wire', 'wisdom', 'wise', 'wish', 'witness', 'wolf',
    'woman', 'wonder', 'wood', 'wool', 'word', 'work', 'world', 'worry',
    'worth', 'wrap', 'wreck', 'wrestle', 'wrist', 'write', 'wrong', 'yard',
    'year', 'yellow', 'you', 'young', 'youth', 'zebra', 'zero', 'zone', 'zoo'
  ];

  // Use first 128 bits for mnemonic (12 words * 11 bits = 132 bits, close enough)
  const entropyBits = Array.from(array.slice(0, 16))
    .map(byte => byte.toString(2).padStart(8, '0'))
    .join('');

  const words: string[] = [];
  for (let i = 0; i < 12; i++) {
    const index = parseInt(entropyBits.slice(i * 11, (i + 1) * 11), 2) % 2048;
    words.push(wordlist[index]);
  }

  return {
    hex,
    mnemonic: words.join(' ')
  };
}

function createDefaultProfile(): Profile {
  return {
    id: generateId(),
    nickname: '',
    avatarSeed: generateAvatarSeed(),
    createdAt: Date.now(),
    recoveryCode: generateRecoveryCode(),
    settings: DEFAULT_SETTINGS,
    stats: DEFAULT_STATS,
    badges: DEFAULT_BADGES.map(b => ({ ...b, name: typeof b.name === 'object' ? b.name : { pl: b.name as string, en: b.name as string }, description: typeof b.description === 'object' ? b.description : { pl: b.description as string, en: b.description as string } })),
    customBadges: [],
  };
}

// ============================================
// STORAGE CLASS
// ============================================

class Storage {
  private cache: AppData | null = null;
  private listeners: Set<() => void> = new Set();

  async init(): Promise<AppData> {
    if (this.cache) return this.cache;

    try {
      const stored = await get(STORAGE_KEY);
      if (stored && typeof stored === 'object' && 'version' in stored) {
        this.cache = stored as AppData;
        // Migration logic here if version changes
        return this.cache;
      }
    } catch (e) {
      console.warn('Failed to load from IndexedDB, trying localStorage', e);
    }

    // Fallback to localStorage
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        this.cache = JSON.parse(local);
        return this.cache;
      }
    } catch (e) {
      console.warn('Failed to load from localStorage', e);
    }

    // Fresh start
    this.cache = {
      version: STORAGE_VERSION,
      profile: null,
      hasSeenWelcome: false,
    };
    await this.persist();
    return this.cache;
  }

  async persist(): Promise<void> {
    if (!this.cache) return;

    try {
      await set(STORAGE_KEY, this.cache);
    } catch (e) {
      console.warn('Failed to save to IndexedDB, using localStorage', e);
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cache));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }

    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach(l => l());
  }

  getData(): AppData {
    return this.cache!;
  }

  getProfile(): Profile | null {
    return this.cache?.profile ?? null;
  }

  getSettings(): UserSettings {
    return this.cache?.profile?.settings ?? DEFAULT_SETTINGS;
  }

  getStats(): SessionStats {
    return this.cache?.profile?.stats ?? DEFAULT_STATS;
  }

  getBadges(): Badge[] {
    const profile = this.cache?.profile;
    if (!profile) return DEFAULT_BADGES;
    return [...profile.badges, ...profile.customBadges];
  }

  async createProfile(nickname: string): Promise<Profile> {
    const profile = createDefaultProfile();
    profile.nickname = nickname;
    this.cache!.profile = profile;
    await this.persist();
    return profile;
  }

  async updateProfile(updates: Partial<Profile>): Promise<Profile> {
    if (!this.cache?.profile) throw new Error('No profile exists');
    this.cache.profile = { ...this.cache.profile, ...updates };
    await this.persist();
    return this.cache.profile;
  }

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    if (!this.cache?.profile) throw new Error('No profile exists');
    this.cache.profile.settings = { ...this.cache.profile.settings, ...settings };
    await this.persist();
    return this.cache.profile.settings;
  }

  async updateStats(stats: Partial<SessionStats>): Promise<SessionStats> {
    if (!this.cache?.profile) throw new Error('No profile exists');
    this.cache.profile.stats = { ...this.cache.profile.stats, ...stats };
    await this.persist();
    return this.cache.profile.stats;
  }

  async addSession(session: Omit<SessionRecord, 'id' | 'timestamp'>): Promise<SessionRecord> {
    if (!this.cache?.profile) throw new Error('No profile exists');

    const newSession: SessionRecord = {
      ...session,
      id: generateId(),
      timestamp: Date.now(),
    };

    this.cache.profile.stats.sessions.unshift(newSession);
    if (this.cache.profile.stats.sessions.length > 1000) {
      this.cache.profile.stats.sessions = this.cache.profile.stats.sessions.slice(0, 1000);
    }

    // Update daily history
    const dateKey = new Date().toISOString().split('T')[0];
    if (session.mode === 'work' && session.completed) {
      this.cache.profile.stats.dailyHistory[dateKey] =
        (this.cache.profile.stats.dailyHistory[dateKey] || 0) + 1;
      this.cache.profile.stats.totalPomodoros++;
      this.cache.profile.stats.totalWorkMinutes += session.durationMinutes;
    } else if (session.completed) {
      this.cache.profile.stats.totalBreakMinutes += session.durationMinutes;
    }

    await this.checkAndAwardBadges();
    await this.persist();
    return newSession;
  }

  async checkAndAwardBadges(): Promise<Badge[]> {
    if (!this.cache?.profile) return [];

    const newlyEarned: Badge[] = [];
    const now = Date.now();

    for (const badge of this.cache.profile.badges) {
      if (badge.earnedAt) continue;

      const earned = this.evaluateBadgeCondition(badge.condition);
      if (earned) {
        badge.earnedAt = now;
        newlyEarned.push(badge);
      }
    }

    // Check custom badges
    for (const badge of this.cache.profile.customBadges) {
      if (badge.earnedAt) continue;
      if (badge.condition.customCheck?.(this.cache.profile.stats, this.cache.profile)) {
        badge.earnedAt = now;
        newlyEarned.push(badge);
      }
    }

    if (newlyEarned.length > 0) {
      await this.persist();
    }

    return newlyEarned;
  }

  private evaluateBadgeCondition(condition: BadgeCondition): boolean {
    const profile = this.cache!.profile!;
    const stats = profile.stats;

    switch (condition.type) {
      case 'count':
        return stats.totalPomodoros >= condition.target;

      case 'streak':
        return stats.currentStreak >= condition.target;

      case 'timeOfDay':
        const hour = new Date().getHours();
        if (condition.timeRange) {
          return hour >= condition.timeRange.start && hour < condition.timeRange.end;
        }
        return false;

      case 'mode':
        // Check last session
        const lastSession = stats.sessions[0];
        return lastSession?.mode === condition.mode && lastSession.completed;

      case 'custom':
        return condition.customCheck?.(stats, profile) ?? false;

      default:
        return false;
    }
  }

  async addCustomBadge(badge: Omit<Badge, 'id' | 'earnedAt' | 'isCustom'>): Promise<Badge> {
    if (!this.cache?.profile) throw new Error('No profile exists');

    const newBadge: Badge = {
      ...badge,
      id: generateId(),
      earnedAt: null,
      isCustom: true,
      name: typeof badge.name === 'string' ? { pl: badge.name, en: badge.name } : badge.name,
      description: typeof badge.description === 'string' ? { pl: badge.description, en: badge.description } : badge.description,
    };

    this.cache.profile.customBadges.push(newBadge);
    await this.persist();
    return newBadge;
  }

  async deleteCustomBadge(id: string): Promise<void> {
    if (!this.cache?.profile) return;
    this.cache.profile.customBadges = this.cache.profile.customBadges.filter(b => b.id !== id);
    await this.persist();
  }

  async updateStreak(): Promise<number> {
    if (!this.cache?.profile) return 0;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const lastActive = this.cache.profile.stats.lastActiveDate;

    let newStreak = this.cache.profile.stats.currentStreak;

    if (lastActive === today) {
      // Already counted today
    } else if (lastActive === yesterday) {
      newStreak++;
    } else {
      newStreak = 1;
    }

    this.cache.profile.stats.currentStreak = newStreak;
    this.cache.profile.stats.longestStreak = Math.max(newStreak, this.cache.profile.stats.longestStreak);
    this.cache.profile.stats.lastActiveDate = today;

    await this.persist();
    return newStreak;
  }

  // Export/Import
  exportData(): string {
    return JSON.stringify(this.cache, null, 2);
  }

  exportSaveFile(): string {
    if (!this.cache?.profile) throw new Error('No profile to export');
    const saveData = {
      version: STORAGE_VERSION,
      profile: this.cache.profile,
      exportedAt: Date.now(),
    };
    return JSON.stringify(saveData, null, 2);
  }

  async importData(json: string): Promise<void> {
    const data = JSON.parse(json);
    if (data.version !== STORAGE_VERSION) {
      // Handle migration if needed
      console.warn('Version mismatch, attempting import anyway');
    }
    this.cache = data;
    await this.persist();
  }

  async importSaveFile(json: string): Promise<void> {
    const data = JSON.parse(json);
    if (data.profile) {
      this.cache = {
        version: STORAGE_VERSION,
        profile: data.profile,
        hasSeenWelcome: true,
      };
      await this.persist();
    } else {
      throw new Error('Invalid save file format');
    }
  }

  async verifyRecoveryCode(code: string): Promise<boolean> {
    if (!this.cache?.profile) return false;
    const { hex, mnemonic } = this.cache.profile.recoveryCode;
    return code === hex || code === mnemonic;
  }

  async recoverProfile(code: string): Promise<Profile | null> {
    // In a real app, this would decrypt the profile from the code
    // For localStorage-only, the code IS the key to identify the profile
    // Since we only have one profile per browser, we just verify the code matches
    if (await this.verifyRecoveryCode(code)) {
      return this.cache!.profile;
    }
    return null;
  }

  async resetAll(): Promise<void> {
    this.cache = {
      version: STORAGE_VERSION,
      profile: null,
      hasSeenWelcome: false,
    };
    try {
      await clear();
    } catch {}
    localStorage.removeItem(STORAGE_KEY);
    this.notify();
  }

  async setWelcomeSeen(): Promise<void> {
    if (this.cache) {
      this.cache.hasSeenWelcome = true;
      await this.persist();
    }
  }
}

export const storage = new Storage();