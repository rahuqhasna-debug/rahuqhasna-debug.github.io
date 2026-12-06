/* دفتر التقاوي — كتابة ملفات إكسل جوه الموبايل من غير نت ومن غير أي مكتبة */
(function (G) {
  'use strict';
  const te = new TextEncoder();
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const colName = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };

  /* ---------- zip من غير ضغط ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files, type) {
    const parts = [], cd = []; let off = 0;
    for (const f of files) {
      const name = te.encode(f.name), d = f.data, crc = crc32(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, d);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true);
      c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      cd.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + d.length;
    }
    const cdSize = cd.reduce((s, x) => s + x.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], { type: type || 'application/zip' });
  }

  /* ---------- الشكل ----------
     خلية = نص أو رقم، أو {v, s}
     s: 'h' عنوان عمود | 't' سطر إجمالي | 'T' عنوان كبير | 'q' رقم عادي (كمية) */
  function stylesXml() {
    const b = 'borderId="1" applyBorder="1"';
    const al = (h, wrap) => `<alignment horizontal="${h}" vertical="center"${wrap ? ' wrapText="1"' : ''} readingOrder="2"/>`;
    const xfs = [
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>',
      `<xf numFmtId="0" fontId="1" fillId="2" ${b} applyFont="1" applyFill="1" applyAlignment="1">${al('center', 1)}</xf>`,   // 1 عنوان عمود
      `<xf numFmtId="0" fontId="0" fillId="0" ${b} applyAlignment="1">${al('right')}</xf>`,                                   // 2 نص
      `<xf numFmtId="3" fontId="0" fillId="0" ${b} applyNumberFormat="1" applyAlignment="1">${al('center')}</xf>`,            // 3 فلوس
      `<xf numFmtId="0" fontId="0" fillId="0" ${b} applyAlignment="1">${al('center')}</xf>`,                                  // 4 كمية
      `<xf numFmtId="0" fontId="2" fillId="3" ${b} applyFont="1" applyFill="1" applyAlignment="1">${al('right')}</xf>`,       // 5 إجمالي نص
      `<xf numFmtId="3" fontId="2" fillId="3" ${b} applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1">${al('center')}</xf>`, // 6 إجمالي رقم
      `<xf numFmtId="0" fontId="3" fillId="0" borderId="0" applyFont="1" applyAlignment="1">${al('right')}</xf>`             // 7 عنوان كبير
    ];
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="4"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FF6D28D9"/><name val="Arial"/></font></fonts>' +
      '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7C3AED"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFCE7F3"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE4DCF5"/></left><right style="thin"><color rgb="FFE4DCF5"/></right><top style="thin"><color rgb="FFE4DCF5"/></top><bottom style="thin"><color rgb="FFE4DCF5"/></bottom><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      `<cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  }
  function styleOf(o) {
    const isNum = typeof o.v === 'number' && isFinite(o.v);
    if (o.s === 'h') return 1;
    if (o.s === 'T') return 7;
    if (o.s === 't') return isNum ? 6 : 5;
    if (o.s === 'q') return 4;
    return isNum ? 3 : 2;
  }
  function sheetXml(sh) {
    const rows = sh.rows.map((r, ri) => `<row r="${ri + 1}">` + (r || []).map((c, ci) => {
      if (c == null || c === '') return '';
      const o = typeof c === 'object' ? c : { v: c };
      if (o.v == null || o.v === '') return '';
      const ref = colName(ci) + (ri + 1), s = styleOf(o);
      if (typeof o.v === 'number' && isFinite(o.v)) return `<c r="${ref}" s="${s}"><v>${Math.round(o.v * 1000) / 1000}</v></c>`;
      return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(o.v)}</t></is></c>`;
    }).join('') + '</row>').join('');
    const cols = sh.cols ? '<cols>' + sh.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>' : '';
    const pane = sh.freeze ? `<pane ySplit="${sh.freeze}" topLeftCell="A${sh.freeze + 1}" activePane="bottomLeft" state="frozen"/>` : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      `<sheetViews><sheetView rightToLeft="1" workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/>${cols}<sheetData>${rows}</sheetData></worksheet>`;
  }
  function build(sheets) {
    const names = [];
    sheets.forEach(s => { let n = String(s.name || 'ورقة').replace(/[\[\]:*?\/\\]/g, ' ').trim().slice(0, 31) || 'ورقة'; let k = 2; while (names.includes(n)) n = n.slice(0, 27) + ' ' + k++; names.push(n); });
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/';
    const files = [
      ['[Content_Types].xml', X + `<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
        sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>'],
      ['_rels/.rels', X + `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', X + `<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>` +
        names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + `<Relationships xmlns="${NS}package/2006/relationships">` +
        sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${sheets.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', stylesXml()],
      ...sheets.map((s, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', sheetXml(s)])
    ];
    return zip(files.map(([name, x]) => ({ name, data: te.encode(x) })), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  G.XLSX = { build };
})(typeof window !== 'undefined' ? window : globalThis);
