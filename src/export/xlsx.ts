// A small .xlsx writer: a few sheets of text, numbers and links, zipped without
// compression. Enough for the downloads, and no library to keep up to date.

export type Cell =
  | null
  | string
  | number
  | { readonly text: string; readonly link?: string; readonly bold?: boolean; readonly right?: boolean }

export interface Sheet {
  readonly name: string
  readonly rows: readonly (readonly Cell[])[]
  /** Column widths in characters. */
  readonly widths: readonly number[]
  /** Fraction digits for the numbers in this sheet. */
  readonly decimals?: number
  /** Keep this many rows and columns visible while scrolling. */
  readonly freeze?: { readonly rows: number; readonly columns: number }
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PACKAGE = 'http://schemas.openxmlformats.org/package/2006/relationships'

const escape = (text: string) => text
  // Control characters are not allowed in XML.
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function columnName(index: number): string {
  return index < 26 ? String.fromCharCode(65 + index) : columnName(Math.floor(index / 26) - 1) + columnName(index % 26)
}

/** Styles: 0 plain (wrapped), 1 bold, 2–4 numbers with 0–2 decimals, 5 link, 6 bold and right-aligned. */
const STYLES = `${XML}<styleSheet xmlns="${MAIN}">
<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0"/><numFmt numFmtId="165" formatCode="#,##0.0"/><numFmt numFmtId="166" formatCode="#,##0.00"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><u/><color rgb="FF0563C1"/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="7">
<xf xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf xfId="0" fontId="1" applyFont="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf xfId="0" numFmtId="164" applyNumberFormat="1"/>
<xf xfId="0" numFmtId="165" applyNumberFormat="1"/>
<xf xfId="0" numFmtId="166" applyNumberFormat="1"/>
<xf xfId="0" fontId="2" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf xfId="0" fontId="1" applyFont="1" applyAlignment="1"><alignment horizontal="right" vertical="top"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`

function sheetXml(sheet: Sheet) {
  const numberStyle = 2 + Math.min(Math.max(sheet.decimals ?? 0, 0), 2)
  const links: Array<{ ref: string; url: string }> = []
  const rows = sheet.rows.map((row, r) => {
    const cells = row.map((cell, c) => {
      const ref = `${columnName(c)}${r + 1}`
      if (cell === null || cell === '') return ''
      if (typeof cell === 'number') return `<c r="${ref}" s="${numberStyle}"><v>${cell}</v></c>`
      const value = typeof cell === 'string' ? { text: cell } : cell
      if ('link' in value && value.link) links.push({ ref, url: value.link })
      const style = 'link' in value && value.link ? 5 : 'right' in value && value.right ? 6 : 'bold' in value && value.bold ? 1 : 0
      return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escape(value.text)}</t></is></c>`
    }).join('')
    return `<row r="${r + 1}">${cells}</row>`
  }).join('')

  const { freeze } = sheet
  const pane = freeze
    ? `<sheetViews><sheetView workbookViewId="0"><pane xSplit="${freeze.columns}" ySplit="${freeze.rows}" topLeftCell="${columnName(freeze.columns)}${freeze.rows + 1}" state="frozen"/></sheetView></sheetViews>`
    : ''
  const columns = sheet.widths.map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`).join('')
  const hyperlinks = links.length
    ? `<hyperlinks>${links.map((link, i) => `<hyperlink ref="${link.ref}" r:id="rId${i + 1}"/>`).join('')}</hyperlinks>`
    : ''
  return {
    xml: `${XML}<worksheet xmlns="${MAIN}" xmlns:r="${REL}">${pane}<cols>${columns}</cols><sheetData>${rows}</sheetData>${hyperlinks}</worksheet>`,
    rels: links.length
      ? `${XML}<Relationships xmlns="${PACKAGE}">${links.map((link, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/hyperlink" Target="${escape(link.url)}" TargetMode="External"/>`).join('')}</Relationships>`
      : undefined,
  }
}

// --- zip (stored, no compression) -------------------------------------------

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function zip(files: ReadonlyArray<readonly [name: string, text: string]>) {
  const encoder = new TextEncoder()
  const parts: Uint8Array[] = []
  const directory: Uint8Array[] = []
  let offset = 0
  const record = (size: number, write: (view: DataView) => void) => {
    const bytes = new Uint8Array(size)
    write(new DataView(bytes.buffer))
    return bytes
  }
  // Bit 11: names are UTF-8. Date 1980-01-01, so the same data gives the same file.
  const common = (view: DataView, at: number, crc: number, size: number, nameLength: number) => {
    view.setUint16(at, 20, true)
    view.setUint16(at + 2, 0x0800, true)
    view.setUint16(at + 8, 0x0021, true)
    view.setUint32(at + 10, crc, true)
    view.setUint32(at + 14, size, true)
    view.setUint32(at + 18, size, true)
    view.setUint16(at + 22, nameLength, true)
  }

  for (const [name, text] of files) {
    const fileName = encoder.encode(name)
    const data = encoder.encode(text)
    const crc = crc32(data)
    const local = record(30, (view) => {
      view.setUint32(0, 0x04034b50, true)
      common(view, 4, crc, data.length, fileName.length)
    })
    directory.push(record(46, (view) => {
      view.setUint32(0, 0x02014b50, true)
      view.setUint16(4, 20, true)
      common(view, 6, crc, data.length, fileName.length)
      view.setUint32(42, offset, true)
    }), fileName)
    parts.push(local, fileName, data)
    offset += local.length + fileName.length + data.length
  }

  const directorySize = directory.reduce((sum, part) => sum + part.length, 0)
  const end = record(22, (view) => {
    view.setUint32(0, 0x06054b50, true)
    view.setUint16(8, files.length, true)
    view.setUint16(10, files.length, true)
    view.setUint32(12, directorySize, true)
    view.setUint32(16, offset, true)
  })
  const all = [...parts, ...directory, end]
  const out = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0))
  all.reduce((at, part) => { out.set(part, at); return at + part.length }, 0)
  return out
}

export function buildXlsx(sheets: readonly Sheet[]): Uint8Array<ArrayBuffer> {
  const built = sheets.map(sheetXml)
  const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml'
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="${PACKAGE}"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${XML}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${sheets.map((sheet, i) => `<sheet name="${escape(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${XML}<Relationships xmlns="${PACKAGE}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', STYLES],
    ...built.flatMap((sheet, i): Array<[string, string]> => [
      [`xl/worksheets/sheet${i + 1}.xml`, sheet.xml],
      ...(sheet.rels ? [[`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, sheet.rels] as [string, string]] : []),
    ]),
  ]
  return zip(files)
}
