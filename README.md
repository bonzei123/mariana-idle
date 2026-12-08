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

Im Hintergrund / neu bauen:

```bash
docker compose up --build -d
```

Falls Deploy mit **„container name is already in use“** scheitert (Coolify o. Ä.):

```bash
# alle alten mariana-idle-Container weg, dann Deploy erneut
docker rm -f $(docker ps -aq --filter name=mariana-idle) 2>/dev/null
docker compose up --build -d --force-recreate --remove-orphans
```

Es gibt absichtlich **kein** festes `container_name` in der Compose-Datei — feste Namen sind die Hauptursache für diesen Konflikt.

Der Container baut die App intern und serviert sie mit nginx auf Port **4200**. Lokal brauchst du kein Node/npm.

## Features

- Zwei Währungen: Vereinskasse vs. Privatvermögen (Highscore)
- Ziel: **1 Mrd. € Privatvermögen**
- **Gesamtverein** = Zentrale (Skills global); Start mit **1 CSC**
- Weitere CSCs nur mit seltenem Trait **Vorstandskandidat**
- Manuelle Pipeline früh: Ernten, Abpacken, Ausgeben – Auto erst mit Personal
- Mitglieder-Akquise-Klick + PR im Zentrale-Tab
- Stammtisch-Flavor als Toast; Krisen modal; Rivalen-Events entscheidbar
- Monatsreport, Tutorial bis CSC #2, Aktenordner-Lore, Scout-Historie
- Prestige mit Start-Boost (Scout/Grow/PR); optionale Sound-Stings
- Menü: Speichern / Export / Import / Optionen / Prestige / Komplett-Reset (3× Bestätigung)
- Offline-Nachrechnung mit ausklappbarer Aufschlüsselung (Beiträge/Ausgaben/Privat; Netz-Siphon offline aus, Privat-Zinsen dämpfen bei großem Vermögen)
- Mid/Late: Holding-Marge skaliert mit CSC-Anzahl; Shady-Punkte boosten €/g in die Vereinskasse; Prüfungsrücklage nur vom Monats-Privatgewinn (Bestand sicher)
- Meilensteine dauerhaft (Peak-Mitglieder); Imperiums-Termine: Vereinsabend, MV, Behördengang, Netzwerktreffen
- Struktur-Punkte (SP): bürokratische Reife für CSC-Gründung – Satzung tippen, Audit, Monats-Pflege, Notar-Bot, Meilensteine
- NPC-Rollen-Caps pro CSC; Abpacken/Ausgabe holen bei vollem Lager nach; Anlagen bis Imperiums-Gewächshaus (10k Mitgl.)
- Lager-/Roh-Grenzen und Kellerdruck skalieren mit CSC-Anzahl
- Skilltree: GmbH, Büro, Cover, Malta, Leadership, Produktion, Cluster, **Akquise**
- Skill-Tiers nach Mitgliederzahl (~1000er); Manuell-Scout Tier 0, Passiv ab 1000 Mitgl.
- CSC-Expansion ab 500 Mitgl.; Hallen skalieren, Keller wird bei großem Imperium eng
- NPCs/Staff skalieren Grow, Abpacken und Ausgabe spürbar; Hallen & Sorten lohnen sich
- Siphon mit Kassen-Reserve (Verein kann große Upgrades ansparen)
- Schwarzmarkt, Krisen, Auto-Save, Prestige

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
