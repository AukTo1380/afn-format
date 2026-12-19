# afn-format

Format Afghan afghani (AFN) amounts **safely**: no floating-point errors, Persian or English digits, zero dependencies.

<div dir="rtl">

## فارسی / دری
نمایش مبلغ به افغانی با جداکنندهٔ هزارگان. محاسبه با رشته و BigInt انجام می‌شود، نه عدد اعشاری، پس خطای گرد کردن پیش نمی‌آید.

</div>

## Install
```bash
npm install github:AukTo1380/afn-format
```

## Use
```js
import { formatAFN } from 'afn-format';

formatAFN(1250000);                          // '1,250,000 افغانی'
formatAFN(1250000, { digits: 'fa' });        // '۱,۲۵۰,۰۰۰ افغانی'
formatAFN('1250.505', { decimals: 2, unit: 'en' }); // '1,250.51 AFN'
formatAFN('۱۲۳۴۵', { unit: 'none' });        // '12,345'
```

## Read a typed amount
```js
import { parseAFN } from 'afn-format';

parseAFN('۱٬۲۵۰٬۰۰۰ افغانی'); // '1250000'
parseAFN('1,250.50 AFN');     // '1250.50'
parseAFN('1,25');             // TypeError, because it is not clear what was meant
```
The result is a string, so large amounts keep every digit.

## Options
| Option | Default | Meaning |
|---|---|---|
| `decimals` | `0` | digits after the point (0 to 6), rounded half-up |
| `digits` | `'en'` | `'en'` or `'fa'` |
| `unit` | `'fa'` | `'fa'` (افغانی), `'en'` (AFN) or `'none'` |
| `sep` | `','` | thousand separator |

Pass big or exact amounts as **strings**. Invalid input throws a `TypeError`.

## Test
```bash
npm test
```

## Contributing

Help is welcome, also in Dari or Persian. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License
MIT
