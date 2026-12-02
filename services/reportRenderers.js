const {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  WidthType,
  BorderStyle,
  PageBreak,
  Header,
  Footer,
  ImageRun,
  HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom,
} = require('docx');
const { loadLetterhead, loadPhoto } = require('./recordNormalizer');

/* ============================== shared helpers ============================== */

// "**bold** and {{key}}" -> [{text, bold} | {key, bold}]
const parseInline = (text) => {
  const out = [];
  String(text ?? '')
    .split('**')
    .forEach((chunk, i) => {
      const bold = i % 2 === 1;
      chunk.split(/(\{\{\s*[\w.-]+\s*\}\})/).forEach((part) => {
        if (!part) return;
        const m = part.match(/^\{\{\s*([\w.-]+)\s*\}\}$/);
        out.push(m ? { key: m[1], bold } : { text: part, bold });
      });
    });
  return out;
};

const collectKeys = (spec) => {
  const keys = new Set();
  const walk = (v) => {
    if (typeof v === 'string') {
      for (const m of v.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)) keys.add(m[1]);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(spec);
  return [...keys];
};

const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const splitPages = (spec) => {
  const pages = [[]];
  for (const b of spec) {
    if (b.t === 'pagebreak') pages.push([]);
    else pages[pages.length - 1].push(b);
  }
  return pages;
};

const indentLines = (text) =>
  String(text ?? '')
    .split('\n')
    .map((l, i) => (i > 0 && l.trim() ? `    ${l}` : l))
    .join('\n');

/* ================================ HTML preview ================================ */

const inlineHtml = (text, indent = false) => {
  const src = indent ? indentLines(text) : text;
  return parseInline(src)
    .map((seg) => {
      let h = seg.key
        ? `<mark class="hl">{{${seg.key}}}</mark>`
        : escapeHtml(seg.text).replace(/ {2,}/g, (m) => '&nbsp;'.repeat(m.length));
      h = h.replace(/\n/g, '<br>');
      return seg.bold ? `<strong>${h}</strong>` : h;
    })
    .join('');
};

const htmlBlock = (b) => {
  switch (b.t) {
    case 'lhspace':
      return '';
    case 'gap':
      return `<div style="height:${b.size || 10}px"></div>`;
    case 'meta':
      return `<div class="meta"><div>${inlineHtml(b.l)}</div><div>${inlineHtml(b.r)}</div></div>`;
    case 'title':
      return `<div class="title">${escapeHtml(b.text)}</div>`;
    case 'h':
      return `<div class="h ${b.size === 'sm' ? 'sm' : ''} ${b.line ? 'line' : ''}" style="margin-top:${b.before || 0}px">${inlineHtml(b.text)}</div>`;
    case 'p': {
      const cls = ['p', b.justify ? 'just' : '', b.small ? 'small' : '', b.right ? 'right' : ''].join(' ');
      return `<div class="${cls}" style="margin-top:${b.before || 0}px;margin-bottom:${b.after ?? 0}px">${inlineHtml(b.text)}</div>`;
    }
    case 'kv':
      return `<table class="kv"><colgroup><col style="width:6%"><col style="width:44%"><col style="width:3%"><col style="width:47%"></colgroup>${b.rows
        .map(
          ([n, d, c, v]) =>
            `<tr><td>${escapeHtml(n)}</td><td>${inlineHtml(d, true)}</td><td class="colon">${(c === undefined ? ':' : c).replace(/\n/g, '<br>')}</td><td>${inlineHtml(v)}</td></tr>`
        )
        .join('')}</table>`;
    case 'kv3':
      return `<table class="kv3">${b.rows.map(([a, c, v]) => `<tr><td>${inlineHtml(a)}</td><td>${c}</td><td>${inlineHtml(v)}</td></tr>`).join('')}</table>`;
    case 'table': {
      const cols = b.head.length;
      const cell = (t, tag, bold) => `<${tag}${bold ? ' class="b"' : ''}>${inlineHtml(t)}</${tag}>`;
      const head = `<tr>${b.head.map((h) => cell(h, 'th', b.boldHead || b.bold)).join('')}</tr>`;
      const rows = b.rows.map((r) => `<tr>${r.map((c) => cell(c, 'td', b.bold)).join('')}</tr>`).join('');
      const total = b.totalRow
        ? `<tr class="b"><td colspan="${cols - 1}" style="text-align:right">${inlineHtml(b.totalRow[0])}</td><td>${inlineHtml(b.totalRow[1])}</td></tr>`
        : '';
      const colgroup = b.widths ? `<colgroup>${b.widths.map((w) => `<col style="width:${w}%">`).join('')}</colgroup>` : '';
      return `<table class="grid ${b.border ? 'bordered' : ''} ${b.center ? 'center' : ''} ${b.small ? 'small' : ''}" style="width:${b.width || 100}%">${colgroup}${head}${rows}${total}</table>`;
    }
    case 'sig':
      return `<div class="sig"><div>${inlineHtml(b.left)}</div><div class="right">${inlineHtml(b.right)}</div></div>`;
    case 'photo':
      return `<div class="photo-box"><img class="photo" src="{{${b.key}}}" alt=""></div>`;
    default:
      return '';
  }
};

/** Build the HTML template (placeholders {{key}} are filled later by injectDataIntoTemplate). */
const renderHtml = (spec) => {
  const pages = splitPages(spec)
    .map((blocks, i) => `<div class="page${i === 0 ? ' first' : ''}">${blocks.map(htmlBlock).join('\n')}</div>`)
    .join('\n');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Times New Roman', Times, serif; color: #111; font-size: 14.6px; line-height: 1.38;
         -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff; }
  .page { width: 210mm; min-height: 297mm; padding: 17.6mm 19.4mm; margin: 0 auto; position: relative;
          page-break-after: always; background: #fff; }
  .page:last-child { page-break-after: avoid; }
  .page.first { {{letterhead_css}} background-size: 100% 100%; background-repeat: no-repeat; padding-top: 60mm; }
  @media screen { body { background: #e5e7eb; padding: 12px 0; } .page { margin-bottom: 12px; box-shadow: 0 1px 6px rgba(0,0,0,.25); } }
  .hl { background-color: #ffff00; color: #000; padding: 0 2px; font-weight: bold; }
  .meta { display: flex; justify-content: space-between; margin-bottom: 14px; color: #444; }
  .title { text-align: center; font-size: 22px; font-weight: bold; letter-spacing: 2px; margin: 16px 0 22px; }
  .h { font-size: 17px; font-weight: bold; margin-bottom: 14px; }
  .h.sm { font-size: 15px; }
  .h.line { border-bottom: 2px solid #000; padding-bottom: 3px; }
  .p { margin-bottom: 0; }
  .p.just { text-align: justify; } .p.right { text-align: right; } .small { font-size: 13.3px; }
  table { border-collapse: collapse; }
  .kv { width: 100%; margin-bottom: 8px; }
  .kv td { vertical-align: top; padding: 4px 0; }
  .kv td.colon { text-align: center; }
  .kv3 { width: 70%; margin-bottom: 6px; } .kv3 td { padding: 3px 0; } .kv3 td:nth-child(2) { width: 6%; }
  .grid { margin: 6px 0; } .grid th, .grid td { padding: 6px 6px; vertical-align: middle; text-align: left; }
  .grid.center th, .grid.center td { text-align: center; }
  .grid.bordered th, .grid.bordered td { border: 1.2px solid #000; }
  .grid .b, .grid th { font-weight: bold; } .grid.small th, .grid.small td { font-size: 12px; padding: 5px 3px; }
  .sig { display: flex; justify-content: space-between; align-items: flex-start; margin-top: 4px; }
  .sig .right { text-align: left; width: 38%; }
  .sig > div:first-child { width: 62%; }
  .photo-box { text-align: center; margin-top: 12px; }
  .photo { max-width: 100%; max-height: 520px; border: 1px solid #ccc; padding: 6px; }
  .photo[src=""] { display: none; }
</style>
</head>
<body>
${pages}
</body>
</html>`;
};

/* ================================== Word ================================== */

const FONT = 'Times New Roman';
const A4_W = 11906; // twips
const A4_H = 16838;
const LETTERHEAD_TOP_PAD = 2500; // twips reserved on page 1 for the logo/contact block

const noneBorder = {
  top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'auto' },
};
const line = { style: BorderStyle.SINGLE, size: 6, color: '000000' };
const boxBorder = { top: line, bottom: line, left: line, right: line };

// Strip any HTML / highlight markup from a data value. Word output never carries highlights.
const cleanValue = (v) =>
  v === undefined || v === null
    ? ''
    : String(v)
        .replace(/<mark\b[^>]*>([\s\S]*?)<\/mark>/gi, '$1')
        .replace(/<[^>]+>/g, '')
        .trim();

// Inline text -> TextRuns (bold markers, {{keys}} replaced, "\n" -> real line breaks)
const makeRuns = (text, data, { size = 22, bold = false, color } = {}) => {
  const runs = [];
  let first = true;
  for (const seg of parseInline(text)) {
    const value = seg.key ? cleanValue(data[seg.key]) : seg.text;
    value.split('\n').forEach((piece, i) => {
      runs.push(
        new TextRun({
          text: piece,
          font: FONT,
          size,
          color,
          bold: bold || seg.bold,
          break: !first && i > 0 ? 1 : 0,
        })
      );
      first = false;
    });
  }
  return runs.length ? runs : [new TextRun({ text: '', font: FONT, size })];
};

const para = (text, data, o = {}) =>
  new Paragraph({
    alignment: o.align,
    spacing: { before: (o.before || 0) * 20, after: (o.after || 0) * 20 },
    border: o.line ? { bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000', space: 2 } } : undefined,
    children: makeRuns(text, data, o),
  });

const cell = (text, data, { border = noneBorder, align, width, span, ...o } = {}) =>
  new TableCell({
    borders: border,
    columnSpan: span,
    width: width ? { size: width, type: WidthType.PERCENTAGE } : undefined,
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    children: [para(text, data, { align, ...o })],
  });

const mkTable = (rows, width = 100, center = false, bordered = false) =>
  new Table({
    width: { size: width, type: WidthType.PERCENTAGE },
    alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
    borders: bordered ? { ...boxBorder, insideHorizontal: line, insideVertical: line } : noneBorder,
    rows,
  });

const pageImage = (img, widthTw, heightTw, floating) =>
  new ImageRun({
    type: img.type,
    data: img.data,
    transformation: { width: (widthTw / 1440) * 96, height: (heightTw / 1440) * 96 },
    floating,
  });

const docxBlock = async (b, d, ctx) => {
  const size = b.small ? 20 : 22;
  switch (b.t) {
    case 'lhspace':
      return ctx.letterhead ? [new Paragraph({ spacing: { before: LETTERHEAD_TOP_PAD } })] : [];
    case 'gap':
      return [new Paragraph({ spacing: { before: (b.size || 10) * 20 } })];
    case 'meta':
      return [
        mkTable([
          new TableRow({
            children: [cell(b.l, d, { size, color: '444444' }), cell(b.r, d, { size, color: '444444', align: AlignmentType.RIGHT })],
          }),
        ]),
        new Paragraph({ spacing: { before: 120 } }),
      ];
    case 'title':
      return [para(b.text, d, { bold: true, size: 32, align: AlignmentType.CENTER, before: 14, after: 18 })];
    case 'h':
      return [para(b.text, d, { bold: true, size: b.size === 'sm' ? 24 : 26, before: b.before, after: 10, line: b.line })];
    case 'p':
      return [
        para(b.text, d, {
          size,
          before: b.before,
          after: b.after,
          align: b.justify ? AlignmentType.JUSTIFIED : b.right ? AlignmentType.RIGHT : undefined,
        }),
      ];
    case 'kv':
      return [
        mkTable(
          b.rows.map(
            ([n, desc, colons, val]) =>
              new TableRow({
                children: [
                  cell(n, d, { width: 6 }),
                  cell(indentLines(desc), d, { width: 44 }),
                  cell(colons === undefined ? ':' : colons, d, { width: 3, align: AlignmentType.CENTER }),
                  cell(val, d, { width: 47 }),
                ],
              })
          )
        ),
      ];
    case 'kv3':
      return [
        mkTable(
          b.rows.map(
            ([a, c, v]) =>
              new TableRow({
                children: [cell(a, d, { width: 40 }), cell(c, d, { width: 8, align: AlignmentType.CENTER }), cell(v, d, { width: 52 })],
              })
          ),
          70
        ),
      ];
    case 'table': {
      const border = b.border ? boxBorder : noneBorder;
      const align = b.center ? AlignmentType.CENTER : undefined;
      const sz = b.small ? 18 : 22;
      const w = b.widths || b.head.map(() => 100 / b.head.length);
      const mk = (cells, bold) =>
        new TableRow({
          children: cells.map((c, i) => cell(c, d, { border, align, width: w[i], size: sz, bold })),
        });
      const rows = [mk(b.head, b.boldHead || b.bold), ...b.rows.map((r) => mk(r, b.bold))];
      if (b.totalRow) {
        rows.push(
          new TableRow({
            children: [
              cell(b.totalRow[0], d, { border, span: b.head.length - 1, align: AlignmentType.RIGHT, size: sz, bold: true }),
              cell(b.totalRow[1], d, { border, align, size: sz, bold: true }),
            ],
          })
        );
      }
      return [mkTable(rows, b.width || 100, false, !!b.border), new Paragraph({ spacing: { before: 60 } })];
    }
    case 'sig':
      return [
        mkTable([
          new TableRow({
            children: [
              cell(b.left, d, { width: 62 }),
              cell(b.right, d, { width: 38, align: AlignmentType.LEFT }),
            ],
          }),
        ]),
      ];
    case 'photo': {
      const img = await loadPhoto(d[b.key]);
      if (!img) {
        return [para('[ Photo not provided ]', d, { color: '888888', align: AlignmentType.CENTER, before: 40 })];
      }
      const maxW = 610; // px (~6.4in)
      const maxH = 520;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      return [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 200 },
          children: [
            new ImageRun({
              type: img.type,
              data: img.data,
              transformation: { width: Math.round(img.width * scale), height: Math.round(img.height * scale) },
            }),
          ],
        }),
      ];
    }
    default:
      return [];
  }
};

/** Build the Word document: letterhead on page 1 (background), text only, no highlights. */
const renderDocx = async (spec, data, title) => {
  const letterhead = loadLetterhead();
  const ctx = { letterhead };

  const children = [];
  for (const b of spec) {
    if (b.t === 'pagebreak') children.push(new Paragraph({ children: [new PageBreak()] }));
    else children.push(...(await docxBlock(b, data, ctx)));
  }

  const firstHeader = letterhead
    ? new Header({
        children: [
          new Paragraph({
            children: [
              pageImage(letterhead, A4_W, A4_H, {
                horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
                verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
                behindDocument: true,
              }),
            ],
          }),
        ],
      })
    : new Header({ children: [new Paragraph('')] });

  return new Document({
    creator: 'A&V Valuation',
    title,
    sections: [
      {
        properties: {
          titlePage: true, // letterhead only on page 1
          page: {
            size: { width: A4_W, height: A4_H },
            margin: { top: 1000, right: 1100, bottom: 1100, left: 1100, header: 300, footer: 300 },
          },
        },
        headers: { first: firstHeader, default: new Header({ children: [new Paragraph('')] }) },
        footers: { first: new Footer({ children: [new Paragraph('')] }), default: new Footer({ children: [new Paragraph('')] }) },
        children,
      },
    ],
  });
};

module.exports = { renderHtml, renderDocx, collectKeys, cleanValue };
