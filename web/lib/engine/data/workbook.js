// Read an uploaded .xlsx and summarise what matters for scoring.
//
// We never trust what the candidate *says* their workbook does. We open it and
// look: which cells hold the reported numbers, whether those cells are formulas
// or typed-in values, whether the raw data survived, how long the formulas are.
// Excel, Google Sheets (File → Download → .xlsx) and LibreOffice all save the
// last calculated value next to each formula, which is what we read.

import 'server-only';
import ExcelJS from 'exceljs';

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_CELLS = 250_000;           // stop scanning absurd files
const MEGA = 300;                    // characters: beyond this a formula is unmaintainable

function cellInfo(cell) {
  const v = cell.value;
  if (v == null) return null;
  if (typeof v === 'number') return { value: v, formula: null };
  if (typeof v === 'object') {
    const f = v.formula || v.sharedFormula || null;
    const res = v.result;
    if (f != null || 'result' in v) {
      const num = typeof res === 'number' ? res : (typeof res === 'string' && res.trim() !== '' && !isNaN(+res) ? +res : null);
      return { value: num, formula: f ? String(f) : '(shared)' };
    }
  }
  if (typeof v === 'string' && v.trim() !== '' && !isNaN(+v.replace(/[,₹\s]/g, ''))) return { value: +v.replace(/[,₹\s]/g, ''), formula: null, text: true };
  return { value: null, formula: null };
}

/**
 * @param {Buffer} buf
 * @returns {Promise<{ok:true, summary:object, numbers:Array} | {ok:false, error:string}>}
 */
async function readWorkbook(buf) {
  if (!buf || buf.length === 0) return { ok: false, error: 'The file is empty.' };
  if (buf.length > MAX_BYTES) return { ok: false, error: 'The file is over 5 MB.' };
  if (buf[0] !== 0x50 || buf[1] !== 0x4b) return { ok: false, error: 'That is not an .xlsx file. In Google Sheets use File → Download → Microsoft Excel (.xlsx).' };

  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(buf); } catch { return { ok: false, error: 'Could not open that workbook. Re-save it as .xlsx and try again.' }; }

  const sheets = [];
  const numbers = [];                // every numeric cell: {sheet, ref, value, formula}
  let scanned = 0, formulas = 0, mega = 0;
  const formulaSamples = new Set();

  for (const ws of wb.worksheets) {
    let nonEmptyRows = 0;
    ws.eachRow({ includeEmpty: false }, (row) => {
      nonEmptyRows++;
      row.eachCell({ includeEmpty: false }, (cell) => {
        if (++scanned > MAX_CELLS) return;
        const info = cellInfo(cell);
        if (!info) return;
        if (info.formula) {
          formulas++;
          if (info.formula.length > MEGA) mega++;
          if (formulaSamples.size < 12) formulaSamples.add(info.formula.replace(/\$?[A-Z]{1,3}\$?\d+/g, '·').slice(0, 120));
        }
        if (info.value != null && isFinite(info.value)) numbers.push({ sheet: ws.name, ref: cell.address, value: info.value, formula: info.formula, fLen: info.formula ? info.formula.length : 0 });
      });
    });
    sheets.push({ name: ws.name.slice(0, 60), rows: nonEmptyRows });
  }

  return {
    ok: true,
    numbers,
    summary: {
      sheets,
      cellsScanned: Math.min(scanned, MAX_CELLS),
      formulas, megaFormulas: mega,
      formulaPatterns: [...formulaSamples],
      rawKept: sheets.some((s) => s.rows >= 600),   // the export has ~670 rows
    },
  };
}

/**
 * Where does each reported figure live in the workbook?
 * Prefers formula cells; tolerates rounding (0.5% or ±1).
 */
function locate(numbers, reported) {
  const found = {};
  for (const [outlet, val] of Object.entries(reported)) {
    if (!isFinite(val)) { found[outlet] = null; continue; }
    const close = (x) => Math.abs(x - val) <= Math.max(1, Math.abs(val) * 0.005);
    const hits = numbers.filter((n) => close(n.value));
    const best = hits.find((h) => h.formula) || hits[0] || null;
    found[outlet] = best ? { sheet: best.sheet, ref: best.ref, formula: !!best.formula, fLen: best.fLen } : null;
  }
  return found;
}

export { readWorkbook, locate, MAX_BYTES };
