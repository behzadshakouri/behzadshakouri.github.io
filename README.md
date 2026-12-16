# Behzad Shakouri — personal portfolio

A lightweight, responsive personal website for GitHub Pages. Plain HTML, CSS, and JavaScript; no build step or package installation required.

## Preview locally

From this folder:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173 in a browser. You can also open `index.html` directly.

## Edit the site

- `index.html`: biography, project descriptions, publication links, and video links.
- `styles.css`: colors, typography, and responsive layout.
- `script.js`: mobile navigation and the illustrative watershed visualization.
- `assets/`: profile photo, video thumbnails, and icons.

The rainfall visualization is decorative and illustrative, not a calibrated hydrologic model or scientific result. It respects reduced-motion preferences and pauses when offscreen.

## Publish on GitHub Pages

1. Create the public repository `behzadshakouri/behzadshakouri.github.io`.
2. Commit and push the contents of this folder to its `main` branch.
3. In repository **Settings → Pages**, select **Deploy from a branch**, then **main** and **/(root)**, and save.
4. The site will be available at https://behzadshakouri.github.io/ after deployment finishes.

The portfolio repository is `behzadshakouri/behzadshakouri.github.io`. GitHub Pages publishes the `main` branch from the repository root. Future changes pushed to `main` automatically trigger a new deployment.

## Content and assets

First draft assembled December 16, 2026 from:

- [GitHub profile](https://github.com/behzadshakouri): professional identity and public software repositories.
- [ResearchGate profile](https://www.researchgate.net/profile/Behzad-Shakouri): affiliation, biography, and research topics.
- [Google Scholar](https://scholar.google.com/citations?user=0lTtuMoAAAAJ&hl=en): publication destination.
- [ORCID](https://orcid.org/0000-0003-1107-0285) and [LinkedIn](https://www.linkedin.com/in/behzad-shakouri-a18967162): professional links.
- Existing local YouTube channel setup and video publication screenshots: channel identity and the two video URLs.
- Existing local video assets: `digital-twin-video.jpg` and `dam-video.jpg`.
- Public GitHub avatar: `behzad.jpg`.
- Original SVG/CSS/canvas artwork for the project cards and watershed visualization.

Selected publications link to their DOI landing pages. No citation counts, unverified performance metrics, or unpublished manuscripts are presented as published findings. The OpenHydroTwin framework links to its shared upstream repository and the AGU presentation; the page does not claim sole authorship.

YouTube links verified against the public channel's video list:

- https://www.youtube.com/watch?v=zoTlHLOSWgg
- https://www.youtube.com/watch?v=bE2Jw2wDikY

Contact currently uses LinkedIn. Add a preferred public email and a current CV if desired. `assets/social-cover.png` provides a raster social-preview image; its editable SVG source is included alongside it.
