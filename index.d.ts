/**
 * Kruti Dev 010 <-> Unicode Hindi.
 *
 * Kruti Dev is an old font that draws Hindi on English characters: "d" looks
 * like क, "[" is half ख and "[k" the full letter. So a Kruti Dev document is
 * really Latin text. These functions turn it into real Hindi (Unicode), and back.
 *
 * From https://toolbench.in (MIT)
 */
/** Characters outside a normal keyboard (typed with Alt and a number in Kruti Dev). */
export declare const ALT_CODES = "\u00B6\u00B8\u00C5\u00A1\u201A\u00BC\u00BD\u00AA";
/** `waiting` is true after a trailing ि, which Kruti Dev writes before its letter. */
export declare function decode(keys: string): {
    text: string;
    waiting: boolean;
};
/** Hindi split the way it is typed: one whole syllable at a time. */
export declare function syllables(text: string): string[];
/** Kruti Dev for one syllable, or null when there is none. With `alt` false, also null when it needs an Alt code. */
export declare function encodeSyllable(syllable: string, alt?: boolean): string | null;
/** Kruti Dev text → Unicode Hindi. */
export declare function toUnicode(kruti: string): string;
/** Unicode Hindi → Kruti Dev text. Anything Kruti Dev can't write is kept as it is and listed in `missing`. */
export declare function toKrutiDev(hindi: string): {
    text: string;
    missing: string[];
};
