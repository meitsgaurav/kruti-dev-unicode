# kruti-dev-unicode

Converts old Kruti Dev Hindi text to normal Unicode Hindi, and back.

If you copy Hindi from an old Word file and it turns into something like `Hkkjr ljdkj`, that's Kruti Dev. The font draws Hindi shapes on English letters, so without the font you just see the letters. This turns it into `भारत सरकार`.

No dependencies. Works in the browser and in Node.

```js
import { toUnicode, toKrutiDev } from "./index.js";

toUnicode("Hkkjr ljdkj");        // "भारत सरकार"

toKrutiDev("मैं हूँ");             // { text: "eSa gw¡", missing: [] }
```

`missing` tells you which letters Kruti Dev has no key for (ॐ, for example). Those are left as they are.

## Things to know

- It's for **Kruti Dev 010** (Remington keys). Other Kruti Dev numbers are mostly the same but I haven't checked them. DevLys, Chanakya and the rest are different fonts.
- Give it only the Hindi part. Kruti Dev text and English text look the same to a computer, so an English word in the middle will come out as Hindi garbage.
- Some rare joined letters made with Alt codes aren't covered. If you find a word that comes out wrong, open an issue with the Kruti Dev text and what it should say.

The key table was compared with the one in [ltrc/kru2uni](https://github.com/ltrc/kru2uni) from IIIT Hyderabad.

## Where it's used

I wrote this for the [Kruti Dev typing test](https://toolbench.in/tools/typing-test/kruti-dev) on Toolbench. You type on a normal keyboard and it shows real Hindi, no font needed.

## Tests

```
npm test
```

MIT license.
