const FA = '۰۱۲۳۴۵۶۷۸۹';
const AR = '٠١٢٣٤٥٦٧٨٩';

const toEn = (s) =>
  String(s)
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));
const toFa = (s) => s.replace(/[0-9]/g, (d) => FA[d]);

// 1e-7 -> '0.0000001', 1e21 -> '1000000000000000000000'
function plainNumber(n) {
  const m = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(String(n));
  if (!m) return String(n);
  const [, sign, int, frac = '', exp] = m;
  const digits = int + frac;
  const point = int.length + Number(exp);
  if (point <= 0) return `${sign}0.${'0'.repeat(-point)}${digits}`;
  if (point >= digits.length) return sign + digits.padEnd(point, '0');
  return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
}

/**
 * Format an AFN amount.
 * Amounts are handled as decimal strings (BigInt), never as floating point,
 * so 0.1 + 0.2 style errors cannot happen. Rounding is half-up (away from zero).
 *
 * @param {number|string} value  e.g. 1250000, '1250000.50', '۱۲۵۰۰۰۰'
 * @param {object} [opts]
 * @param {number} [opts.decimals=0]       digits after the point (0 to 6)
 * @param {'en'|'fa'} [opts.digits='en']   digit style
 * @param {'fa'|'en'|'none'} [opts.unit='fa']  'افغانی', 'AFN' or nothing
 * @param {string} [opts.sep=',']          thousand separator
 */
export function formatAFN(value, opts = {}) {
  const { decimals = 0, digits = 'en', unit = 'fa', sep = ',' } = opts;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 6) {
    throw new RangeError('decimals must be an integer from 0 to 6');
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new TypeError('value must be a finite number');
  }
  const s = typeof value === 'number' ? plainNumber(value) : toEn(value).trim();
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) throw new TypeError(`Not a valid amount: ${value}`);
  const [, sign, intPart, fracRaw = ''] = m;

  const frac = fracRaw.padEnd(decimals + 1, '0');
  let n = BigInt(intPart + frac.slice(0, decimals));
  if (frac.charCodeAt(decimals) >= 53) n += 1n; // next digit >= 5 rounds up

  let str = n.toString().padStart(decimals + 1, '0');
  let i = decimals ? str.slice(0, -decimals) : str;
  const f = decimals ? str.slice(-decimals) : '';
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, () => sep);

  let out = i + (f ? '.' + f : '');
  if (n !== 0n && sign) out = '-' + out;
  if (digits === 'fa') out = toFa(out);
  if (unit === 'fa') out += ' افغانی';
  else if (unit === 'en') out += ' AFN';
  return out;
}

/**
 * Read an amount typed by a person and return a plain decimal string, e.g. '1250000.5'.
 * Accepts Persian, Arabic-Indic or English digits, thousand separators (, ، ٬),
 * the Persian decimal sign (٫) and an optional unit (افغانی, AFN, ؋).
 * Returns a string, not a number, so no precision is lost. Throws TypeError on bad input.
 */
export function parseAFN(text) {
  const s = toEn(text)
    .replace(/[\u200c\u200e\u200f]/g, '')
    .replace(/افغانی|AFN|؋/gi, '')
    .replace(/٫/g, '.')
    .replace(/[،٬]/g, ',')
    .trim();
  const m = /^(-?)(\d+|\d{1,3}(?:,\d{3})+)(\.\d+)?$/.exec(s);
  if (!m) throw new TypeError(`Not a valid amount: ${text}`);
  const int = m[2].replace(/,/g, '').replace(/^0+(?=\d)/, '');
  const value = int + (m[3] ?? '');
  return m[1] && /[1-9]/.test(value) ? '-' + value : value;
}
