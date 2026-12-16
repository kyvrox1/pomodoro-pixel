/// <reference types="astro/client" />

interface Window {
  POMODORO_STATE: {
    initialized: boolean;
    profile: any;
    settings: any;
    stats: any;
    badges: any[];
    currentMode: string;
    timeLeft: number;
    totalTime: number;
    isRunning: boolean;
    sessionCount: number;
    timerInterval: number | null;
    animationFrame: number | null;
    currentBackground: any;
    backgrounds: any[];
    language: 'pl' | 'en';
    isPixelMode: boolean;
    isHolidayMode: boolean;
    holidayAuto: boolean;
    presets: any[];
    customTimerSettings: any;
    lastTickTime: number;
    reducedMotion: boolean;
  };
  pomodoroApp: {
    state: any;
    storage: any;
    audioEngine: any;
  };
}

declare module 'idb-keyval' {
  export function get<T>(key: string): Promise<T | undefined>;
  export function set(key: string, value: any): Promise<void>;
  export function del(key: string): Promise<void>;
  export function keys(): Promise<string[]>;
  export function clear(): Promise<void>;
}