# Behzad Shakouri

### Water Systems · Modeling · AI

[![Website](https://img.shields.io/badge/Website-Live-2c746b)](https://behzadshakouri.github.io/)
[![Hosting](https://img.shields.io/badge/Hosting-GitHub_Pages-203b3c?logo=github)](https://github.com/behzadshakouri/behzadshakouri.github.io/deployments)
[![Built with](https://img.shields.io/badge/Built_with-HTML_%C2%B7_CSS_%C2%B7_JavaScript-64716b)](#development)

[Visit the portfolio](https://behzadshakouri.github.io/) · [Publications](https://scholar.google.com/citations?user=0lTtuMoAAAAJ&hl=en) · [YouTube](https://www.youtube.com/@behzadshakouri) · [LinkedIn](https://www.linkedin.com/in/behzad-shakouri-a18967162)

[![Behzad Shakouri — Complex systems. Clearer insight.](assets/social-cover.png)](https://behzadshakouri.github.io/)

## About

The source for my personal research and software portfolio. I’m a Postdoctoral
Research Associate at The Catholic University of America, working across
water-resources engineering, scientific computing, numerical simulation, and
artificial intelligence.

The portfolio brings together selected research, scientific software, and video
explainers on hydrologic and hydraulic modeling, digital twins, machine-learning
surrogates, and earth dams.

## Explore my work

| Area | Selected repositories |
|---|---|
| Watershed modeling & GIS | [GIStoOHQ](https://github.com/behzadshakouri/GIStoOHQ) — GIS-derived model preparation for OpenHydroQual and HEC-HMS |
| Hydrology & machine learning | [HydroPINN](https://github.com/behzadshakouri/HydroPINN) — neural, conceptual, and physics-informed rainfall–runoff models |
| Dams & uncertainty | [EarthDam-FLAC2D-SoftComputing](https://github.com/behzadshakouri/EarthDam-FLAC2D-SoftComputing) · [Dam Model FLAC2D Runner](https://github.com/behzadshakouri/Dam_Model_FLAC2D_Runner) |
| Rainfall & slope stability | [OHQ-Slope](https://github.com/behzadshakouri/OHQ-Slope) — rainfall-driven slope stability and uncertainty analysis |
| Wastewater surrogates | [FFN_Wrapper](https://github.com/behzadshakouri/FFN_Wrapper) · [LSTM_Wrapper](https://github.com/behzadshakouri/LSTM_Wrapper) · [LSTM_py](https://github.com/behzadshakouri/LSTM_py) |
| Research tools | [PaperForge](https://github.com/behzadshakouri/PaperForge) — bibliographic metadata extraction and reference-library workflows |

See the individual repositories for their requirements, validation status,
citations, and licensing.

## Website features

- Responsive layout with research, software, videos, biography, and contact sections.
- Dedicated project pages for OpenHydroTwin, ASM1 surrogates, and earth-dam modeling.
- Three featured homepage papers, a separate Research page with all seven selected
  journal articles and topic filters, and a short News & Talks section.
- A downloadable three-page selected public CV, without private application details.
- An Around the Web profile area, using direct links from the owner's YouTube
  channel, plus a first-impoundment video link on the homepage and dam project page.
- Original SVG project illustrations and an interactive watershed visualization.
- Keyboard-accessible navigation and support for reduced-motion preferences.
- Local images and plain HTML, CSS, and JavaScript; no build step or package installation.
- Automatic publishing through GitHub Pages when changes reach `main`.

The rainfall visualization is illustrative, not a calibrated hydrologic model
or a scientific result. Its animation pauses when offscreen.

## Development

```sh
git clone https://github.com/behzadshakouri/behzadshakouri.github.io.git
cd behzadshakouri.github.io
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). You can also open
`index.html` directly without starting a server.

| File | Purpose |
|---|---|
| `index.html` | Biography, selected work, publications, video links, and page metadata |
| `styles.css` | Colors, typography, and responsive layout |
| `theme.css` | Navy, teal, and copper palette and journal-publication styling |
| `script.js` | Mobile navigation and illustrative watershed animation |
| `assets/` | Profile photo, video thumbnails, favicon, and social-preview artwork |
| `projects/` | Project narratives, contributions, illustrations, and original sources |
| `projects.css` | Project-page layouts and illustration styling |
| `research.html` | Seven selected journal papers, research themes, filters, and theory manual |
| `assets/behzad-shakouri-cv.pdf` | Downloadable selected public CV |
| `scripts/build_public_cv.py` | Regenerates the CV from public website content |
| `.nojekyll` | Publishes the static files without Jekyll processing |

### Updating the live site

Edit the relevant files, preview the changes, then commit and push to `main`.
GitHub Pages publishes from the repository root. Follow the deployment in
[Actions](https://github.com/behzadshakouri/behzadshakouri.github.io/actions).

## Profiles & resources

[Google Scholar](https://scholar.google.com/citations?user=0lTtuMoAAAAJ&hl=en) ·
[ORCID](https://orcid.org/0000-0003-1107-0285) ·
[ResearchGate](https://www.researchgate.net/profile/Behzad-Shakouri) ·
[LinkedIn](https://www.linkedin.com/in/behzad-shakouri-a18967162) ·
[YouTube](https://www.youtube.com/@behzadshakouri)

The biography and research topics draw on my public professional profiles.
The expanded career timeline, engineering experience, graduate research advising,
and research themes draw on the academic CV and research/teaching statements
supplied by the site owner in December 2026. Future directions are labeled as
questions, and teaching interests are distinguished from past teaching appointments.
The original application documents, personal contact details, reference lists,
and licensing identifiers are not distributed with this repository.
Publication links point to DOI records, and featured videos link to my YouTube
channel. The OpenHydroTwin project links to its shared upstream repository and
AGU presentation. The homepage watershed is original canvas work; the portrait
and video thumbnails come from my existing public profile and channel materials.

Additional researcher-profile, research-group, and software links were taken
from the owner's [YouTube channel profile](https://www.youtube.com/@behzadshakouri/about).
The site uses direct destinations, not YouTube tracking redirects. SciProfiles
and Loop appear under the optional expanded researcher-profile list.
The first-impoundment series links to the channel's
[Episode 1](https://www.youtube.com/watch?v=nMjE9Y_AR5c).

The project illustrations are original inline SVG artwork. They explain the
modeling themes and do not represent measured data or computed research results.

### Public CV and updates

The public CV is a selected record, not a copy of the private application CV.
It draws on `index.html` and `research.html`, includes public profile links,
and omits personal phone numbers, reference details, and licensing identifiers.
Regenerate it after updating the source content:

```sh
python3 scripts/build_public_cv.py
```

The generator requires ReportLab and Beautiful Soup. It uses DejaVu Sans when
available and otherwise falls back to Helvetica. Review the PDF before publishing.
News & Talks dates indicate the year of the presentation, journal citation, or
resource; they are not claimed as exact announcement dates.

### Career and project names

Urmia doctoral research (2017–2023), the continuing affiliation, graduate
advising, and education dates are based on the owner's academic CV.
Public name checks support the spellings Shahid Kazemi
([JICA dam inventory](https://openjicareport.jica.go.jp/pdf/12252292.pdf)) and
Khodaafarin ([engineering project listing](https://pooyab.ir/en/in-progress-and-completed-projects/)).
These sources establish place names, not the owner's participation or work-package areas.
The owner confirmed that the CV’s “Hajirchai” refers to Hajilarchay near
Varzaghan, East Azerbaijan; the website uses that name. Project areas describe
the owner's listed assignments, not necessarily the full irrigation networks.

### Journal selection

The research section features seven journal articles: six using their 2026
citation years and the 2023 Computers and Geotechnics first-impoundment paper,
verified against publisher and Crossref records on December 16, 2026.
The 2025 strings in the ASM1 and Ain Shams article DOIs do not replace the
journal citation year. The associated Ain Shams corrigendum is linked beside
the original article; it is not counted as an additional research paper.
The 2023 paper is a full entry and appears in the dams and uncertainty filter.
The coauthored 2025 OpenHydroQual theory manual is presented separately as a
technical resource, not counted as a journal article.

Title, authorship, journal, and date records:

- [ASM1 surrogates](https://doi.org/10.1016/j.jwpe.2025.109246)
- [Geostructural response and IAA](https://doi.org/10.1016/j.soildyn.2026.110162) · [NIST record](https://www.nist.gov/publications/anatomy-geostructural-response-and-failure-uncertainty-iaa)
- [Watershed-scale real-time control](https://doi.org/10.1061/JSWBAY.SWENG-701)
- [Urban water consumption](https://doi.org/10.1038/s41598-026-74028-y)
- [Transient seepage and stability](https://doi.org/10.1016/j.asej.2025.103825) · [Corrigendum](https://doi.org/10.1016/j.asej.2025.103872)
- [Rapid-drawdown scenarios](https://doi.org/10.1007/s42452-026-09633-7)
- [Earth-dam first impoundment and soft computing](https://doi.org/10.1016/j.compgeo.2023.105814)
- [OpenHydroQual: Theory and Equations Manual (2025)](https://openhydroqual.com/wp-content/UsersManual/OpenHydroQual_User_s_Manual.pdf)
