# Film Tracker

Dean's movie flavor profile: every film he has rated on Letterboxd, drawn as a heptapod-style ink logogram, with his rating curve, old-versus-new decades, trusted voices and a filterable list of every film and review.

**Live page:** https://deanpenner.github.io/Film-Tracker/

## How it stays current

A GitHub Action (`.github/workflows/update.yml`) runs every morning. It:

1. reads the Letterboxd RSS feed (https://letterboxd.com/absolutedeanius/rss/), which holds the 50 latest diary entries,
2. merges new ratings and reviews into `data/ratings.csv` and `data/reviews.csv` with `tools/update_from_rss.py`,
3. rebuilds `index.html` and `reviews.json` with `tools/build_site.py`,
4. commits the result, and GitHub Pages publishes it.

It can also be run by hand from the **Actions** tab (**Update from Letterboxd → Run workflow**). Any push that changes `data/`, `src/` or `tools/` rebuilds the page too.

## Files

| Path | What it is |
|---|---|
| `data/ratings.csv` | One row per film, Letterboxd export format |
| `data/reviews.csv` | One row per diary entry with a review, Letterboxd export format |
| `data/genres.csv` | One genre per film for the logogram (`sf`, `hero`, `act`, `thr`, `dra`, `mus`, `com`, `fan`, `anim`, `doc`) |
| `src/template.html` | The page, with placeholders for data and scripts |
| `src/logic.js` | Feed parsing, the figures, and the Trusted Voices lists |
| `src/logogram.js` | The ink logogram renderer |
| `tools/update_from_rss.py` | Merges the RSS feed into the CSVs |
| `tools/build_site.py` | Builds `index.html` and `reviews.json` (generated: don't edit them by hand) |

## Maintenance

- **New films need a genre.** The logogram only draws films listed in `data/genres.csv`. A film without one is held back, and the page shows "N new films awaiting a genre". Add a row (Name, Year, Genre key) to fix it.
- **Trusted Voices** are listed in `src/logic.js`, each with a filmography, so new films by those people join automatically.
- **When to do a full Letterboxd export instead:** the feed only carries the latest 50 diary entries, and it never includes ratings given without a diary log, tags, or deletions. If more than 50 films are logged between runs, or older ratings change, replace the two CSVs with a fresh export (Letterboxd → Settings → Data → Export) and push.
- To build locally: `python3 tools/build_site.py` (Python 3.9+, no packages needed).
