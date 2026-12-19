export interface FormatAFNOptions {
  /** Digits after the point, 0 to 6. Default 0. Rounded half-up. */
  decimals?: number;
  /** Digit style. Default 'en'. */
  digits?: 'en' | 'fa';
  /** 'fa' = افغانی, 'en' = AFN, 'none' = no unit. Default 'fa'. */
  unit?: 'fa' | 'en' | 'none';
  /** Thousand separator. Default ','. */
  sep?: string;
}

/** Format an AFN amount without floating-point errors. Throws TypeError or RangeError on bad input. */
export function formatAFN(value: number | string, opts?: FormatAFNOptions): string;

/** Read a typed amount ('۱٬۲۵۰ افغانی') and return a plain decimal string ('1250'). Throws TypeError on bad input. */
export function parseAFN(text: string | number): string;
