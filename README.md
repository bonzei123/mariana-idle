# Mariana CSC Tycoon: Das Firmengeflecht

Solo-Incremental-Game im Melvor-/Cookie-Clicker-Stil: Baue einen Cannabis-Social-Club auf, fülle die **Vereinskasse** – und schöpfe über ein satirisches **GmbH-Firmengeflecht** Privatvermögen ab.

## Starten (Docker)

Voraussetzung: Docker + Docker Compose.

```bash
git clone https://github.com/bonzei123/mariana-idle.git
cd mariana-idle
docker compose up --build
```

Im Browser: **http://localhost:4200**

Stoppen:

```bash
docker compose down
```

Im Hintergrund:

```bash
docker compose up --build -d
```

Der Container baut die App intern und serviert sie mit nginx auf Port **4200**. Lokal brauchst du kein Node/npm.

## Features

- Zwei Währungen: Vereinskasse vs. Privatvermögen (Highscore)
- Ziel: **1 Mrd. € Privatvermögen**
- Bis zu **180 lokale Vereine** (ein Typ – mit optionalem Vorstand/KI)
- Skilltree: GmbH, Melken, Verschleierung, Malta Holding, Leadership (Loyal/KI)
- Mitglieder-Scout mit NPC-Stats (Körperlich / Geistig / Linientreue)
- Krisen, Offline-Fortschritt, Auto-Save, Export/Import, Prestige

## Architektur

| Pfad | Inhalt |
|------|--------|
| `Dockerfile` / `docker-compose.yml` | Produktion: Multi-Stage Build → nginx |
| `src/data/gameConfig.ts` | Balance & Texte |
| `src/store/gameStore.ts` | Spiellogik |
| `src/components/` | UI |

Save: `localStorage` → `mariana-csc-tycoon-save-v1`

## Hinweis

Reine Satire / Fiction.
