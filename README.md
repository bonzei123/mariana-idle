# Mariana CSC Tycoon: Das Firmengeflecht

Solo-Incremental-Game im Melvor-/Cookie-Clicker-Stil: Baue einen Cannabis-Social-Club auf, fülle die **Vereinskasse** – und schöpfe über ein satirisches **GmbH-Firmengeflecht** Privatvermögen ab.

## Features

- Zwei Währungen: Vereinskasse (gemeinützig) vs. Privatvermögen / Offshore (Highscore)
- Ziel: **1 Mrd. € Privatvermögen** (Ultra: 100 Mrd. mit vollem Imperium)
- Bis zu **100 eigene CSCs** + 180 Zweigvereine
- Riesen-Skilltree mit 5 Pfaden: GmbH, Melken, Verschleierung, **Malta Members Holding**, **Leadership (Loyal/KI)**
- **Mitglieder-Scout:** NPCs mit Körperlich / Geistig / Linientreue auf Stellen setzen (Anbau, Ausgabe, Vorstand…)
- CSC-Vorstand: linientreu + eher „dumm“ – sonst **KI-Agent**-Fallback
- Krisen-Events, Offline-Fortschritt, Auto-Save, JSON-Export/Import, Prestige („Absetzen“)

## Lokal starten

```bash
npm install
npm run dev
```

Dev-Server: Port **3847** (`http://localhost:3847`).

```bash
npm run build
npm run preview
```

## Docker

```bash
docker compose up --build
```

App unter **http://localhost:4200**.

## Architektur

| Pfad | Inhalt |
|------|--------|
| `src/data/gameConfig.ts` | Balance, Texte, Upgrades, Events |
| `src/store/gameStore.ts` | Spiellogik, Loop, Save/Load |
| `src/components/` | UI, Icons, Tabs |

Save-Key: `localStorage` → `mariana-csc-tycoon-save-v1` (abwärtskompatibel laden).

## Hinweis

Reine Satire / Fiction. Keine Handlungsanleitung.
