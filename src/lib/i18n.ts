/**
 * Internationalization (i18n) for Polish and English
 */

export type Language = 'pl' | 'en';

export const translations: Record<Language, Record<string, string>> = {
  pl: {
    // App
    appName: 'Pomodoro Pixel',
    appTagline: 'Twój produktywny timer w stylu pikselowym',

    // Timer
    timerWork: 'Praca',
    timerBreak: 'Przerwa',
    timerLongBreak: 'Długa przerwa',
    timerCustom: 'Własny',
    timerFlow: 'Flow (licz w górę)',
    start: 'Start',
    pause: 'Pauza',
    reset: 'Reset',
    skip: 'Pomiń',
    minutes: 'min',
    seconds: 'sek',
    sessionComplete: 'Sesja zakończona!',
    takeABreak: 'Czas na przerwę',
    backToWork: 'Wracaj do pracy',
    longBreakTime: 'Czas na długą przerwę',

    // Settings
    settings: 'Ustawienia',
    general: 'Ogólne',
    timer: 'Timer',
    audio: 'Dźwięk',
    appearance: 'Wygląd',
    data: 'Dane',
    profile: 'Profil',
    language: 'Język',
    theme: 'Motyw',
    themeNormal: 'Normalny',
    themePixel: 'Pikselowy (8-bit)',
    holidayMode: 'Tryb świąteczny',
    holidayOff: 'Wyłączony',
    holidayAuto: 'Automatyczny (grudzień)',
    holidayOn: 'Włączony',
    background: 'Tło',
    musicEnabled: 'Muzyka w tle',
    musicVariant: 'Wariant muzyki',
    musicLofi: 'Lo-fi beats',
    musicAmbient: 'Ambient',
    musicHoliday: 'Świąteczna',
    musicNone: 'Wyłączona',
    musicVolume: 'Głośność muzyki',
    soundEnabled: 'Dźwięki powiadomień',
    soundVariant: 'Wariant dźwięku',
    soundMechanical: 'Mechaniczny',
    soundDigital: 'Cyfrowy',
    soundNature: 'Przyrodniczy',
    soundHoliday: 'Świąteczny',
    soundSoft: 'Miękki',
    notifications: 'Powiadomienia',
    autoStartBreaks: 'Auto-start przerw',
    autoStartWork: 'Auto-start pracy',
    reducedMotion: 'Zredukowane animacje',
    autoSave: 'Automatyczny zapis',

    // Timer Settings
    workDuration: 'Czas pracy (min)',
    breakDuration: 'Czas przerwy (min)',
    longBreakDuration: 'Czas długiej przerwy (min)',
    sessionsBeforeLongBreak: 'Sesje przed długą przerwą',
    timerPresets: 'Presety timerów',
    savePreset: 'Zapisz jako preset',
    presetName: 'Nazwa presetu',
    deletePreset: 'Usuń preset',

    // Profile
    nickname: 'Nazwa użytkownika',
    nicknamePlaceholder: 'Wpisz swoją nazwę...',
    avatar: 'Awatar',
    statistics: 'Statystyki',
    totalPomodoros: 'Wszystkie pomodory',
    totalWorkTime: 'Czas pracy',
    totalBreakTime: 'Czas przerw',
    currentStreak: 'Obecna seria',
    longestStreak: 'Najdłuższa seria',
    badges: 'Odznaki',
    earnedBadges: 'Zdobyte odznaki',
    customBadges: 'Własne odznaki',
    createBadge: 'Utwórz własną odznakę',
    badgeName: 'Nazwa odznaki',
    badgeDescription: 'Opis',
    badgeIcon: 'Ikona (emoji)',
    badgeCondition: 'Warunek zdobycia',
    conditionCount: 'Liczba pomodorów',
    conditionStreak: 'Seria dni',
    conditionTime: 'Porą dnia',
    conditionMode: 'Tryb timera',
    conditionCustom: 'Własny (zaawansowane)',
    targetValue: 'Wartość docelowa',

    // Badges (predefined names/descriptions)
    badgeFirst: 'Pierwszy Pomodoro',
    badgeFirstDesc: 'Ukończ swój pierwszy pomodoro',
    badgeTen: 'Dziesiątka',
    badgeTenDesc: 'Ukończ 10 pomodorów',
    badgeFifty: 'Półsetka',
    badgeFiftyDesc: 'Ukończ 50 pomodorów',
    badgeHundred: 'Staść',
    badgeHundredDesc: 'Ukończ 100 pomodorów',
    badgeWeek: 'Tydzień z rzędu',
    badgeWeekDesc: 'Pracuj 7 dni z rzędu',
    badgeMonth: 'Miesiąc z rzędu',
    badgeMonthDesc: 'Pracuj 30 dni z rzędu',
    badgeNight: 'Nocny Mark',
    badgeNightDesc: 'Ukończ pomodoro po północy',
    badgeEarly: 'Wczesny Ptaszek',
    badgeEarlyDesc: 'Ukończ pomodoro przed 6 rano',
    badgeMarathon: 'Maratończyk',
    badgeMarathonDesc: 'Ukończ 4 pomodory z rzędu bez długiej przerwy',

    // Data
    exportData: 'Eksportuj dane',
    importData: 'Importuj dane',
    exportJson: 'Eksportuj JSON',
    exportSave: 'Eksportuj plik zapisu',
    importJson: 'Importuj JSON',
    importSave: 'Importuj plik zapisu',
    recoveryCode: 'Kod odzyskiwania',
    recoveryCodeHex: 'Kod HEX (64 znaki)',
    recoveryCodeMnemonic: 'Mnemonik (12 słów)',
    copyCode: 'Kopiuj kod',
    saveCode: 'Zapisz kod bezpiecznie!',
    codeWarning: 'Ten kod to jedyny sposób na odzyskanie konta. Jeśli go zgubisz, utracisz dostęp do profilu, odznak i statystyk.',
    verifyCode: 'Weryfikuj kod',
    enterRecoveryCode: 'Wpisz kod odzyskiwania',
    recoverAccount: 'Odzyskaj konto',
    resetAllData: 'Zresetuj wszystkie dane',
    resetConfirm: 'To usunie profil, statystyki, odzniki i ustawienia. Nie da się cofnąć.',

    // Welcome / Onboarding
    welcome: 'Witaj w Pomodoro Pixel!',
    welcomeDesc: 'Prosty, piękny i w pełni darmowy timer Pomodoro z trybem pikselowym, generatywną muzyką i świątecznym klimatem.',
    getStarted: 'Rozpocznij',
    createProfile: 'Utwórz profil',
    skipForNow: 'Pomiń na razie',

    // UI
    close: 'Zamknij',
    save: 'Zapisz',
    cancel: 'Anuluj',
    delete: 'Usuń',
    edit: 'Edytuj',
    done: 'Gotowe',
    loading: 'Ładowanie...',
    error: 'Błąd',
    success: 'Sukces',
    confirm: 'Potwierdź',
    back: 'Wstecz',
    next: 'Dalej',

    // Toasts
    toastProfileCreated: 'Profil utworzony! Kod odzyskiwania wyświetlony powyżej.',
    toastProfileUpdated: 'Profil zaktualizowany.',
    toastSettingsSaved: 'Ustawienia zapisane.',
    toastDataExported: 'Dane wyeksportowane.',
    toastDataImported: 'Dane zaimportowane.',
    toastSaveExported: 'Plik zapisu wyeksportowany.',
    toastSaveImported: 'Plik zapisu zaimportowany.',
    toastBadgeEarned: 'Zdobyłeś nową odznakę: ',
    toastCodeCopied: 'Kod skopiowany do schowka.',
    toastError: 'Wystąpił błąd. Spróbuj ponownie.',
    toastRecoverySuccess: 'Konto odzyskane pomyślnie!',
    toastRecoveryFailed: 'Nieprawidłowy kod odzyskiwania.',
    toastAllDataReset: 'Wszystkie dane zresetowane.',

    // Keyboard shortcuts
    shortcuts: 'Skróty klawiszowe',
    shortcutStartPause: 'Spacja - Start/Pauza',
    shortcutReset: 'R - Reset',
    shortcutSkip: 'S - Pomiń sesję',
    shortcutSettings: ', - Ustawienia',
    shortcutProfile: 'P - Profil',
    shortcutTheme: 'T - Przełącz motyw',
    shortcutMusic: 'M - Muzyka on/off',

    // Time formatting
    timeHours: 'h',
    timeMinutes: 'min',
    timeSeconds: 's',
    justNow: 'przed chwilą',
    minutesAgo: 'min temu',
    hoursAgo: 'h temu',
    daysAgo: 'dni temu',
  },

  en: {
    // App
    appName: 'Pomodoro Pixel',
    appTagline: 'Your productive timer in pixel style',

    // Timer
    timerWork: 'Work',
    timerBreak: 'Break',
    timerLongBreak: 'Long Break',
    timerCustom: 'Custom',
    timerFlow: 'Flow (count up)',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    skip: 'Skip',
    minutes: 'min',
    seconds: 'sec',
    sessionComplete: 'Session Complete!',
    takeABreak: 'Time for a break',
    backToWork: 'Back to work',
    longBreakTime: 'Time for a long break',

    // Settings
    settings: 'Settings',
    general: 'General',
    timer: 'Timer',
    audio: 'Audio',
    appearance: 'Appearance',
    data: 'Data',
    profile: 'Profile',
    language: 'Language',
    theme: 'Theme',
    themeNormal: 'Normal',
    themePixel: 'Pixel (8-bit)',
    holidayMode: 'Holiday Mode',
    holidayOff: 'Off',
    holidayAuto: 'Auto (December)',
    holidayOn: 'On',
    background: 'Background',
    musicEnabled: 'Background Music',
    musicVariant: 'Music Variant',
    musicLofi: 'Lo-fi beats',
    musicAmbient: 'Ambient',
    musicHoliday: 'Holiday',
    musicNone: 'Off',
    musicVolume: 'Music Volume',
    soundEnabled: 'Notification Sounds',
    soundVariant: 'Sound Variant',
    soundMechanical: 'Mechanical',
    soundDigital: 'Digital',
    soundNature: 'Nature',
    soundHoliday: 'Holiday',
    soundSoft: 'Soft',
    notifications: 'Notifications',
    autoStartBreaks: 'Auto-start breaks',
    autoStartWork: 'Auto-start work',
    reducedMotion: 'Reduced motion',
    autoSave: 'Auto-save',

    // Timer Settings
    workDuration: 'Work duration (min)',
    breakDuration: 'Break duration (min)',
    longBreakDuration: 'Long break duration (min)',
    sessionsBeforeLongBreak: 'Sessions before long break',
    timerPresets: 'Timer Presets',
    savePreset: 'Save as preset',
    presetName: 'Preset name',
    deletePreset: 'Delete preset',

    // Profile
    nickname: 'Nickname',
    nicknamePlaceholder: 'Enter your name...',
    avatar: 'Avatar',
    statistics: 'Statistics',
    totalPomodoros: 'Total Pomodoros',
    totalWorkTime: 'Total Work Time',
    totalBreakTime: 'Total Break Time',
    currentStreak: 'Current Streak',
    longestStreak: 'Longest Streak',
    badges: 'Badges',
    earnedBadges: 'Earned Badges',
    customBadges: 'Custom Badges',
    createBadge: 'Create Custom Badge',
    badgeName: 'Badge Name',
    badgeDescription: 'Description',
    badgeIcon: 'Icon (emoji)',
    badgeCondition: 'Earn Condition',
    conditionCount: 'Pomodoro count',
    conditionStreak: 'Day streak',
    conditionTime: 'Time of day',
    conditionMode: 'Timer mode',
    conditionCustom: 'Custom (advanced)',
    targetValue: 'Target value',

    // Badges
    badgeFirst: 'First Pomodoro',
    badgeFirstDesc: 'Complete your first pomodoro',
    badgeTen: 'Ten Count',
    badgeTenDesc: 'Complete 10 pomodoros',
    badgeFifty: 'Fifty Strong',
    badgeFiftyDesc: 'Complete 50 pomodoros',
    badgeHundred: 'Century Club',
    badgeHundredDesc: 'Complete 100 pomodoros',
    badgeWeek: 'Week Streak',
    badgeWeekDesc: 'Work 7 days in a row',
    badgeMonth: 'Month Streak',
    badgeMonthDesc: 'Work 30 days in a row',
    badgeNight: 'Night Owl',
    badgeNightDesc: 'Complete a pomodoro after midnight',
    badgeEarly: 'Early Bird',
    badgeEarlyDesc: 'Complete a pomodoro before 6 AM',
    badgeMarathon: 'Marathoner',
    badgeMarathonDesc: 'Complete 4 pomodoros in a row without long break',

    // Data
    exportData: 'Export Data',
    importData: 'Import Data',
    exportJson: 'Export JSON',
    exportSave: 'Export Save File',
    importJson: 'Import JSON',
    importSave: 'Import Save File',
    recoveryCode: 'Recovery Code',
    recoveryCodeHex: 'HEX Code (64 chars)',
    recoveryCodeMnemonic: 'Mnemonic (12 words)',
    copyCode: 'Copy Code',
    saveCode: 'Save code safely!',
    codeWarning: 'This code is the ONLY way to recover your account. If you lose it, you lose access to your profile, badges, and stats.',
    verifyCode: 'Verify Code',
    enterRecoveryCode: 'Enter recovery code',
    recoverAccount: 'Recover Account',
    resetAllData: 'Reset All Data',
    resetConfirm: 'This will delete your profile, stats, badges, and settings. Cannot be undone.',

    // Welcome
    welcome: 'Welcome to Pomodoro Pixel!',
    welcomeDesc: 'A simple, beautiful, and completely free Pomodoro timer with pixel mode, generative music, and holiday vibes.',
    getStarted: 'Get Started',
    createProfile: 'Create Profile',
    skipForNow: 'Skip for now',

    // UI
    close: 'Close',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    done: 'Done',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    confirm: 'Confirm',
    back: 'Back',
    next: 'Next',

    // Toasts
    toastProfileCreated: 'Profile created! Recovery code shown above.',
    toastProfileUpdated: 'Profile updated.',
    toastSettingsSaved: 'Settings saved.',
    toastDataExported: 'Data exported.',
    toastDataImported: 'Data imported.',
    toastSaveExported: 'Save file exported.',
    toastSaveImported: 'Save file imported.',
    toastBadgeEarned: 'New badge earned: ',
    toastCodeCopied: 'Code copied to clipboard.',
    toastError: 'An error occurred. Please try again.',
    toastRecoverySuccess: 'Account recovered successfully!',
    toastRecoveryFailed: 'Invalid recovery code.',
    toastAllDataReset: 'All data reset.',

    // Shortcuts
    shortcuts: 'Keyboard Shortcuts',
    shortcutStartPause: 'Space - Start/Pause',
    shortcutReset: 'R - Reset',
    shortcutSkip: 'S - Skip session',
    shortcutSettings: ', - Settings',
    shortcutProfile: 'P - Profile',
    shortcutTheme: 'T - Toggle theme',
    shortcutMusic: 'M - Music on/off',

    // Time formatting
    timeHours: 'h',
    timeMinutes: 'min',
    timeSeconds: 's',
    justNow: 'just now',
    minutesAgo: 'min ago',
    hoursAgo: 'h ago',
    daysAgo: 'days ago',
  },
};

export function t(lang: Language, key: string, params?: Record<string, string | number>): string {
  let text = translations[lang]?.[key] || translations.en[key] || key;

  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }

  return text;
}

export function getBadgeTranslation(lang: Language, badgeId: string): { name: string; description: string } {
  const nameKey = `badge${badgeId.charAt(0).toUpperCase() + badgeId.slice(1)}` as keyof typeof translations.pl;
  const descKey = `${nameKey}Desc` as keyof typeof translations.pl;

  return {
    name: translations[lang][nameKey] || translations.en[nameKey] || badgeId,
    description: translations[lang][descKey] || translations.en[descKey] || '',
  };
}

export function formatTime(lang: Language, seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}${t(lang, 'timeHours')} ${mins}${t(lang, 'timeMinutes')}`;
  }
  if (mins > 0) {
    return `${mins}${t(lang, 'timeMinutes')} ${secs}${t(lang, 'timeSeconds')}`;
  }
  return `${secs}${t(lang, 'timeSeconds')}`;
}

export function formatRelativeTime(lang: Language, timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return t(lang, 'justNow');
  if (mins < 60) return `${mins}${t(lang, 'minutesAgo')}`;
  if (hrs < 24) return `${hrs}${t(lang, 'hoursAgo')}`;
  return `${days}${t(lang, 'daysAgo')}`;
}