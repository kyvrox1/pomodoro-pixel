# Pomodoro Pixel 🍅✨

**Twój produktywny timer Pomodoro w stylu pikselowym** — w pełni darmowy, open source, bez logowania, działający w przeglądarce.

![Pomodoro Pixel Preview](https://img.shields.io/badge/Status-Gotowy_do_użycia-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-orange)

## 🎯 Funkcje

### ⏱️ Timer Pomodoro
- **Klasyczny Pomodoro** (25/5 min)
- **Quick Focus** (15/3 min)
- **Deep Work** (50/10 min)
- **Ultradian Rhythm** (90/20 min)
- **Flow Mode** — licznik w górę bez limitu czasu
- **Własne presety** — zapisz swoje ustawienia
- Auto-start przerw i pracy
- Licznik sesji przed długą przerwą

### 🎮 Dwa style wizualne
- **Normalny** — nowoczesny, czysty design z gradientami i animacjami
- **Pikselowy (8-bit)** — pełna estetyka retro: font Press Start 2P, pikselowe tła, ostre krawędzie, cienie w stylu 8-bit

### 🎵 Generatywna muzyka (Web Audio API)
Zero plików audio — wszystko syntezowane na żywo:
- **Lo-fi beats** — kick, snare, hi-haty, bas, akordy rhodes, melodia
- **Ambient** — powolne pady, dźwięki koszowe, tekstury
- **Świąteczna** — music box, jingle bells, bas
- Regulacja głośności

### 🔔 Dźwięki powiadomień
- Miękki (domyślny)
- Mechaniczny (dzwon)
- Cyfrowy (arpeggio)
- Przyrodniczy (kapnięcie)
- Świąteczny

### ❄️ Tryb świąteczny
- **Automatyczny** (1–26 grudnia)
- **Ręczny** włącz/wyłącz
- 4 unikalne tła: śnieg, świąteczne światełka, choinka, kominek
- Świąteczna muzyka i dźwięki
- Animowane śnieżynki na całym ekranie

### 🎨 Proceduralne tła (zero obrazków)
Wszystkie generowane na Canvas/WebGL:
- Gradienty (Ocean, Las, Zachód, Fiolet)
- Siatka, kropki, fale, cząsteczki, ziarno
- Pikselowe: gradient, siatka, gwiazdy, terrain
- Świąteczne: śnieg, światełka, choinka, kominek

### 🏆 System odznak (Badge'y)
**Wbudowane:**
- Pierwszy Pomodoro 🎯
- 10 / 50 / 100 pomodorów 🔟💪💯
- Tydzień / Miesiąc z rzędu 📅🗓️
- Nocny Mark (po północy) 🦉
- Wczesny Ptaszek (przed 6:00) 🐦
- Maratończyk (4x z rzędu) 🏃

**Własne** — twórz swoje odzniki:
- Liczba pomodorów
- Seria dni
- Pora dnia

### 👤 Profil użytkownika
- Nickname
- Generowany awatar (identicon z seeda)
- Statystyki: łączne pomodory, czas pracy, seria dni
- Wszystkie zdobyte odzniki
- Eksport/import profilu

### 💾 Dane & Prywatność
- **100% lokalnie** (localStorage + IndexedDB)
- Żaden serwer, żadne logowanie, żadne trackowanie
- **Kod odzyskiwania** (HEX 64 znaki + mnemonik 12 słów) — jedyny sposób na odzyskanie konta
- Eksport JSON / plik zapisu (.pomodoro)
- Import obu formatów
- Pełny reset danych

### ⌨️ Skróty klawiszowe
| Skrót | Akcja |
|-------|-------|
| `Spacja` | Start / Pauza |
| `R` | Reset |
| `S` | Pomiń sesję |
| `,` | Ustawienia |
| `P` | Profil |
| `T` | Przełącz motyw |
| `M` | Muzyka on/off |

### ♿ Dostępność
- Pełna nawigacja klawiaturą
- ARIA labels
- `prefers-reduced-motion` support
- High contrast w pixel mode
- Screen reader friendly

## 🚀 Uruchomienie lokalne

```bash
# Sklonuj repo
git clone https://github.com/TWOJA_NAZWA/pomodoro-pixel.git
cd pomodoro-pixel

# Zainstaluj zależności
npm install

# Uruchom dev server
npm run dev

# Zbuduj do produkcji
npm run build

# Podgląd build
npm run preview
```

## 🌐 Deploy na GitHub Pages

1. Fork tego repo
2. W Settings → Pages wybierz **GitHub Actions** jako source
3. Push do `main` — workflow automatycznie zbuduje i wdroży stronę
4. Twoja strona będzie pod `https://TWOJA_NAZWA.github.io/pomodoro-pixel/`

### Custom Domain
W `astro.config.mjs` zmień `site` na swoją domenę, dodaj plik `CNAME` do `public/`.

## 🛠️ Stack Technologiczny

| Warstwa | Technologia |
|---------|-------------|
| Framework | **Astro 4** (static output, islands) |
| Styling | **Tailwind CSS** + CSS Custom Properties |
| Audio | **Web Audio API** (generatywne, zero plików) |
| Backgrounds | **Canvas 2D API** (proceduralne) |
| Storage | **localStorage + IndexedDB** (idb-keyval) |
| i18n | Własny system (PL/EN) |
| Deploy | **GitHub Actions → GitHub Pages** |

## 📁 Struktura Projektu

```
src/
├── components/
│   └── Timer.astro          # Template timera (referencyjny)
├── lib/
│   ├── storage.ts           # Warstwa danych (localStorage + IndexedDB)
│   ├── audio.ts             # Generatywny silnik audio (Web Audio API)
│   ├── backgrounds.ts       # Proceduralne tła (Canvas)
│   └── i18n.ts              # Tłumaczenia PL/EN
├── pages/
│   └── index.astro          # Główna strona (HTML + modale)
├── styles/
│   └── global.css           # Tailwind + custom properties + theme system
├── main.js                  # Cała logika aplikacji (timer, UI, eventy)
└── env.d.ts                 # TypeScript declarations
```

## 🔧 Konfiguracja

### Zmiana domyślnego języka
W `src/lib/storage.ts` zmień `DEFAULT_SETTINGS.language`.

### Dodanie nowego tła
1. Dodaj config w `src/lib/backgrounds.ts`
2. Wyeksportuj w tablicy `backgrounds`
3. Dodaj do `getBackgroundsForMode` logiki filtrowania

### Dodanie nowego wariantu muzyki
1. Dodaj `case` w `scheduleNextBar` w `src/lib/audio.ts`
2. Zaimplementuj `scheduleXxxBar` metodę
3. Dodaj do typu `MusicVariant` i selecta w ustawieniach

## 📜 Licencja

MIT License — używaj, modyfikuj, dziel się swobodnie.

## 🤝 Współpraca

PR-y mile widziane! Pomysły:
- Nowe tła / warianty muzyki
- Nowe odzniki
-lepsze PWA (Service Worker)
- Więcej języków
- Statystyki wizualne (wykresy)

## 💡 Inspirowane przez
- [pomodoro.online](https://pomodoro.online)
- [pomofox.com](https://www.pomofox.com)
- Lo-fi Girl / Chillhop music
- Pixel art community

---

**Zrobione z ❤️ dla produktywności i retro estetyki**

[⭐ Oznacz gwiazdką na GitHub](https://github.com/TWOJA_NAZWA/pomodoro-pixel) jeśli Ci się podoba!