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
- **Gesamtverein** = Zentrale (Skills global); Start mit **1 CSC**
- Weitere CSCs nur mit seltenem Trait **Vorstandskandidat**
- Einziger manueller Klick: Mitglieder-Akquise (Zufalls-CSC)
- Offline-Nachrechnung mit Übersicht
- Skilltree (Knoten/Zweige): GmbH, Büro, Verschleierung, Malta, Leadership
- Mitglieder-Scouting **nur** über Skilltree-Pfad Büro (danach passiv ~5 Min)
- Mitarbeiter-Slots pro CSC nach Mitgliederzahl (scouten → behalten/zuweisen oder wegschicken)
- QoL: Live-Scout-Countdown, Soft-Gates, Bulk-Zuweisung, Save-Zeitstempel, Optionen (Tick/Motion), Offline-Scout-Report
- Balancing: gedämpfte Offline-Beiträge, langsamere/geringere Ernte, Lagerkosten, stärkere legale Ausgabe
- Schwarzmarkt & Tricks: illegal verkaufen, Spendenquittung, Schweigegeld, Vernichten, Schein-Audit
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
