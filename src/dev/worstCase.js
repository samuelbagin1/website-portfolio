// The hardest data the portfolio could plausibly hold. Development only: open any
// collection page with ?data=worst. See DataSwitch.jsx for the other states.
const picture = (width, height, from, to) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="50%" cy="50%" r="${Math.min(width, height) / 3}" fill="#fff6"/></svg>`
);
const panorama = picture(4000, 200, '#ad4b25', '#e9c59b');
const tower = picture(200, 4000, '#385569', '#d8d8d8');
const square = picture(900, 900, '#36513e', '#d5d1c7');
const missing = 'https://images.example.test/deleted-from-cloudinary.webp';
const longUrl = 'https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved';
const id = index => `${(0xa0000000 + index).toString(16)}0123456789abcdef`;

const caseStudy = `# Benachrichtigungseinstellungen für Verwaltungsgerichtsentscheidungen

Notes live at ${longUrl} and questions go to bartholomew.fitzgerald@northwind-industries-holdings.example.com.

## Seán O'Brien-Ó Súilleabháin & Đặng Thị Ngọc Hân

Inline code can be long too: \`src/pipelines/extraction/normalizeObligationParagraphReferences.integration.test.ts\`.

| Model | Precision | Recall | F1 | Tokens per document | Cost per 1,000 documents | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| extraction-large-multilingual-v2 | 0.912 | 0.874 | 0.893 | 1284000 | $12,345,678.90 | Reads tables, footnotes and scanned annexes |

\`\`\`bash
docker run --rm -it --env-file .env.production -v "$(pwd)/data:/data" registry.example.com/knowledge-graph/extractor:2026.12.1 --input /data/contracts --output /data/graph
\`\`\`

1. First
   - Nested point
     - A third level with a sentence that is long enough to wrap on a phone screen

> A quotation from the client that runs over several lines on a narrow screen.

![Architecture](${panorama})
`;

const develop = [
  { _id: id(1), title: 'Verwaltungsgerichtsentscheidungsdatenbank — Automatisierte Auswertung österreichischer Rechtstexte (2nd edition)', shortText: `Browse it at ${longUrl}`, image: panorama, linkText: longUrl, text: caseStudy },
  { _id: id(2), title: 'Jo', shortText: '', image: tower, linkText: 'https://a.test', text: 'Short.' },
  { _id: id(3), title: 'Đặng Thị Ngọc Hân 王秀英 🦊', shortText: 'A tool. '.repeat(1) + 'It reads contracts, invoices and court decisions, links every obligation to its paragraph, checks the result against the previous version and reports what changed. '.repeat(4), image: missing, linkText: '', text: '' },
  { _id: id(4), title: 'نور الهدى عبد الرحمن', shortText: 'مشروع لتحليل المستندات القانونية.', image: '', linkText: 'https://a.test', text: 'No image.' },
  { _id: id(5), shortText: 'This one was saved without a title.', image: square, linkText: 'https://a.test', text: null },
  { _id: id(6), title: '<b>Tom & Jerry</b> **bold** &amp;', shortText: 'Line one\nLine two', image: square, linkText: 'https://a.test', text: 'Text' },
];

const captions = [
  'IMG_20250914_183022_HDR_portrait_edited_edited.HEIC',
  'J',
  'Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf',
  '王秀英',
  'نور الهدى عبد الرحمن',
  '   ',
  undefined,
  'Sunrise over the High Tatras from the ridge above Popradské pleso, shot on expired film after a four-hour night walk',
];
const images = [panorama, tower, missing, square];
const gallery = field => captions.map((text, index) => ({ _id: id(index), text, [field]: images[index % images.length] }));

const worst = {
  develop,
  photo: gallery('photo'),
  graphic: gallery('image'),
  video: [
    { _id: id(1), linkText: 'about:blank', text: 'Sunrise over the High Tatras' },
    { _id: id(2), linkText: '' },
    { _id: id(3), text: 'Saved without a link' },
  ],
};

export default async function getFixture(state, collection) {
  const rows = worst[collection] ?? [];
  if (state === 'error') throw new TypeError('Failed to fetch');
  if (state === 'loading') return new Promise(() => {});
  if (state === 'empty') return [];
  if (state === 'one') return rows.slice(0, 1);
  if (state === 'many') return Array.from({ length: 1000 }, (_, index) => ({ ...rows[index % rows.length], _id: id(index) }));
  return rows;
}
