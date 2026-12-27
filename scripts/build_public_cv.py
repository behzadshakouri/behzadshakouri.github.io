"""Build the selected public CV from the portfolio's verified public content.

Requires reportlab and beautifulsoup4. No private application files are read.
Run from any directory with: python3 scripts/build_public_cv.py
"""
from pathlib import Path
from html import escape
from datetime import date

from bs4 import BeautifulSoup
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether,
)

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'behzad-shakouri-cv.pdf'
home = BeautifulSoup((ROOT / 'index.html').read_text(), 'html.parser')
research = BeautifulSoup((ROOT / 'research.html').read_text(), 'html.parser')
NAVY = colors.HexColor('#1a354a')
TEAL = colors.HexColor('#087f85')
MUTED = colors.HexColor('#536b7d')
COPPER = colors.HexColor('#966245')

font_dir = Path('/usr/share/fonts/truetype/dejavu')
if (font_dir / 'DejaVuSans.ttf').exists():
    pdfmetrics.registerFont(TTFont('CV', str(font_dir / 'DejaVuSans.ttf')))
    pdfmetrics.registerFont(TTFont('CV-Bold', str(font_dir / 'DejaVuSans-Bold.ttf')))
    pdfmetrics.registerFontFamily('CV', normal='CV', bold='CV-Bold')
    FONT, BOLD = 'CV', 'CV-Bold'
else:
    FONT, BOLD = 'Helvetica', 'Helvetica-Bold'

styles = {
    'name': ParagraphStyle('name', fontName=BOLD, fontSize=26, leading=32, textColor=NAVY, spaceAfter=8),
    'tagline': ParagraphStyle('tagline', fontName=FONT, fontSize=11, leading=16, textColor=TEAL, spaceAfter=9),
    'section': ParagraphStyle('section', fontName=BOLD, fontSize=10, leading=13, textColor=COPPER, spaceBefore=11, spaceAfter=7),
    'body': ParagraphStyle('body', fontName=FONT, fontSize=8.8, leading=12.4, textColor=NAVY, spaceAfter=5),
    'item': ParagraphStyle('item', fontName=BOLD, fontSize=9.1, leading=12.5, textColor=NAVY, spaceAfter=2),
    'small': ParagraphStyle('small', fontName=FONT, fontSize=8, leading=10.6, textColor=MUTED, spaceAfter=3),
    'pub': ParagraphStyle('pub', fontName=BOLD, fontSize=9, leading=12.5, textColor=NAVY, spaceAfter=3),
}

def clean(value):
    return ' '.join(value.replace('↗', '').replace('↓', '').replace('—', '-').replace('–', '-').split()).replace(' ,', ',')

def text(node):
    return clean(node.get_text(' ', strip=True))

def para(value, style='body'):
    return Paragraph(value, styles[style])

def plain(value, style='body'):
    return para(escape(clean(value)), style)

def link(label, url):
    return f'<link href="{escape(url, quote=True)}" color="#087f85">{escape(label)}</link>'

def section(label):
    return plain(label.upper(), 'section')

story = [
    plain('Behzad Shakouri', 'name'),
    plain('Water Systems | Modeling | Artificial Intelligence', 'tagline'),
    para('Academic CV - selected public record | Updated ' + date.today().strftime('%B %d, %Y'), 'small'),
    para(link('behzadshakouri.github.io', 'https://behzadshakouri.github.io/') + ' | '
         + link(home.select_one('.contact-email')['href'].removeprefix('mailto:'),
                home.select_one('.contact-email')['href']) + ' | '
         + link(home.select_one('.contact-secondary-email')['href'].removeprefix('mailto:'),
                home.select_one('.contact-secondary-email')['href']), 'small'),
    para(link('LinkedIn', 'https://www.linkedin.com/in/behzad-shakouri-a18967162') + ' | '
         + link('ORCID: 0000-0003-1107-0285', 'https://orcid.org/0000-0003-1107-0285'), 'small'),
    section('Research profile'),
    plain('Civil and water resources engineer and Postdoctoral Research Associate at The Catholic University of America. Research connects hydraulic infrastructure, process-based modeling, numerical simulation, uncertainty analysis, and machine learning.'),
    plain('Co-developer of OpenHydroQual, with contributions in model development and C++ solver export. Current interests include stormwater digital twins, Bayesian data assimilation, and AI emulators for water systems.'),
    section('Research and professional experience'),
]
for item in home.select('.career-timeline > li'):
    title = text(item.select_one('h4'))
    dates = text(item.select_one('.career-date'))
    place = text(item.select_one('.career-place'))
    detail = text(item.select('p')[-1])
    story.append(KeepTogether([
        para(escape(title) + ' <font color="#536b7d">| ' + escape(dates) + '</font>', 'item'),
        plain(place, 'small'), plain(detail),
    ]))
story.append(section('Education'))
for item in home.select('.education-grid > div'):
    story.append(KeepTogether([
        plain(text(item.select_one('dt')), 'item'),
        plain(' | '.join(text(x) for x in item.select('dd')), 'small'),
    ]))

story += [PageBreak(), plain('Journal publications', 'name'),
          plain('English-language journal articles', 'tagline'),
          para('Journal citation years are shown. For the complete bibliography, see '
               + link('Google Scholar', 'https://scholar.google.com/citations?user=0lTtuMoAAAAJ&hl=en') + '.', 'small')]
for index, paper in enumerate(research.select('.publication')):
    if index == 8:
        story += [PageBreak(), plain('Publications / continued', 'name')]
    title = paper.select_one('h3 a')
    authors = text(paper.select_one('.pub-authors'))
    journal = text(paper.select_one('.pub-journal'))
    year = text(paper.select_one('.pub-year'))
    doi = title['href']
    blocks = [plain(text(title), 'pub'), plain(authors, 'small'),
              plain(year + ' | ' + journal, 'small'), para(link(doi, doi), 'small')]
    correction = paper.find('a', string=lambda s: s and 'corrigendum' in s)
    if correction:
        blocks.append(para(link('Associated corrigendum', correction['href']), 'small'))
    blocks.append(Spacer(1, 4))
    story.append(KeepTogether(blocks))
story.append(section('Conference contributions'))
for card in research.select('.conference-card'):
    year = text(card.select_one('.conference-type time'))
    event = text(card.select_one('.conference-event'))
    meta = text(card.select_one('.conference-meta'))
    kind = text(card.select_one('.conference-type span'))
    source = card.select_one('.conference-links a')
    story.append(KeepTogether([
        plain(text(card.select_one('h3')), 'pub'),
        plain(text(card.select_one('.conference-authors')), 'small'),
        plain(year + ' | ' + event + ' | ' + meta, 'small'),
        para(escape(kind) + ' | ' + link('Presentation / paper record', source['href']), 'small'),
        Spacer(1, 7),
    ]))
manual = research.select_one('.technical-resource')
manual_link = manual.select_one('h3 a')
story += [section('Technical resource'), plain(text(manual_link), 'item'),
          plain(text(manual.select_one('.pub-authors')) + ' | 2025 | EnviroInformatics', 'small'),
          para(link('OpenHydroQual theory and equations manual', manual_link['href']), 'small')]

story += [PageBreak(), plain('Software and practice', 'name'),
          plain('Scientific software | Engineering | Mentoring', 'tagline'), section('Selected scientific software')]
software = [
    ('OpenHydroQual', 'Co-developer: model development and C++ solver export.', 'https://openhydroqual.com/'),
    ('OpenHydroTwin / OHTwin', 'Research workflows connecting stormwater models, observations, and data assimilation within a shared software effort.', 'https://github.com/ArashMassoudieh/OHTwin'),
    ('ASM1 neural-network surrogates', 'Feedforward and LSTM modeling; related Python search, training, and prediction scripts.', 'https://github.com/behzadshakouri/LSTM_py'),
    ('MATLAB-FLAC2D runner', 'Reusable automation for static, factor-of-safety, and dynamic seismic batches, including motion and scale configuration, FISH inputs, and result archiving.', 'https://github.com/behzadshakouri/Dam_Model_FLAC2D_Runner'),
]
for title, detail, url in software:
    story.append(KeepTogether([para(link(title, url), 'item'), plain(detail)]))
story.append(section('Selected engineering practice'))
for card in home.select('.experience-card'):
    label = text(card.select_one('.project-category'))
    detail = text(card.select_one('h3 + p'))
    details = []
    for row in card.select('dl > div'):
        details.append(text(row.select_one('dt')) + ': ' + text(row.select_one('dd')))
    details += [text(row) for row in card.select('.experience-examples p')]
    story.append(KeepTogether([plain(label, 'item'), plain(detail), plain('; '.join(details), 'small')]))
story.append(section('Graduate advising and teaching interests'))
for article in home.select('.mentoring-details article'):
    if 'reproducible' not in text(article.select_one('h3')).lower():
        story.append(KeepTogether([plain(text(article.select_one('h3')), 'item'), plain(text(article.select_one('p')))]))
story += [section('Tools'), plain(' | '.join(text(x) for x in home.select('.skills-strip > div > span')))]

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#d5dfe3'))
    canvas.line(44, 38, letter[0] - 44, 38)
    canvas.setFont(FONT, 7)
    canvas.setFillColor(MUTED)
    canvas.drawString(44, 25, 'Behzad Shakouri | Selected public CV | behzadshakouri.github.io')
    canvas.drawRightString(letter[0] - 44, 25, str(doc.page))
    canvas.restoreState()

doc = SimpleDocTemplate(str(OUT), pagesize=letter, rightMargin=44, leftMargin=44,
                        topMargin=40, bottomMargin=51, title='Behzad Shakouri - Selected Public CV',
                        author='Behzad Shakouri', subject='Research, education, publications, software, and engineering experience')
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
