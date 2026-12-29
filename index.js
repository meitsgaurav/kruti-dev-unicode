/**
 * Kruti Dev 010 <-> Unicode Hindi.
 *
 * Kruti Dev is an old font that draws Hindi on English characters: "d" looks
 * like क, "[" is half ख and "[k" the full letter. So a Kruti Dev document is
 * really Latin text. These functions turn it into real Hindi (Unicode), and back.
 *
 * From https://toolbench.in (MIT)
 */
const HALANT = "्";
const NUKTA = "़";
/** Keys that draw a whole letter. */
const FULL = {
    d: "क", x: "ग", p: "च", N: "छ", t: "ज", ">": "झ", V: "ट", B: "ठ", M: "ड", "<": "ढ", r: "त", n: "द", u: "न",
    i: "प", Q: "फ", c: "ब", e: "म", ";": "य", j: "र", y: "ल", G: "ळ", o: "व", l: "स", g: "ह",
    "=": "त्र", K: "ज्ञ", J: "श्र", "|": "द्य", "}": "द्व", ")": "द्ध",
};
/** Keys that draw a half letter; the ा key (k) completes it. */
const HALF = {
    D: "क", "[": "ख", X: "ग", "?": "घ", P: "च", T: "ज", ".": "ण", R: "त", F: "थ", "/": "ध", U: "न", I: "प",
    C: "ब", H: "भ", E: "म", Y: "ल", O: "व", "'": "श", '"': "ष", L: "स", "{": "क्ष", "¶": "फ", "¸": "य",
};
const VOWEL = { v: "अ", b: "इ", m: "उ", ",": "ए", _: "ऋ", "Å": "ऊ" };
const SIGN = {
    k: "ा", h: "ी", q: "ु", w: "ू", "`": "ृ", s: "े", S: "ै", a: "ं", "%": "ः", W: "ॅ", "¡": "ँ", "‚": "ॉ",
};
const MARK = { A: "।", "]": ",", "-": ".", "&": "-", "\\": "?", "@": "/", "(": ";", "^": "‘", "*": "’", "¼": "(", "½": ")" };
/** Characters outside a normal keyboard (typed with Alt and a number in Kruti Dev). */
export const ALT_CODES = "¶¸Å¡‚¼½ª";
/** The last syllable: half letters, a letter and its signs. र् goes in front of it. */
const LAST = /(?:[क-हळ]़?्)*(?:[क-हळ]़?[ा-ौ]*|[अ-औ])[ंँः]*$/;
/** Two signs that make one: ा + े = ो. */
const JOIN = [
    ["ंे", "ें"], ["ंै", "ैं"], ["ंा", "ां"], ["ंी", "ीं"], ["ंु", "ुं"], ["ंू", "ूं"],
    ["ाे", "ो"], ["ाै", "ौ"], ["ाॅ", "ॉ"], ["अा", "आ"], ["अो", "ओ"], ["अौ", "औ"], ["अॉ", "ऑ"], ["आे", "ओ"], ["आै", "औ"], ["एे", "ऐ"],
];
/** `waiting` is true after a trailing ि, which Kruti Dev writes before its letter. */
export function decode(keys) {
    let out = "";
    let i = 0;
    let short = false; // ि pressed, letter not finished yet
    while (i < keys.length) {
        const k = keys[i++];
        if (k === "f") {
            short = true;
            continue;
        }
        let letter = "";
        if (HALF[k] && keys[i] === "k") {
            letter = HALF[k];
            i++;
        }
        else if (HALF[k]) {
            out += HALF[k] + HALANT; // ि waits for the full letter
            continue;
        }
        else
            letter = FULL[k] ?? "";
        if (letter) {
            out += letter;
            if (keys[i] === "+") {
                out += NUKTA;
                i++;
            }
            while (keys[i] === "z" || keys[i] === "ª") {
                out += HALANT + "र";
                i++;
            }
            if (keys[i] === "~") {
                out += HALANT;
                i++;
                continue;
            }
            if (short)
                out += "ि";
            short = false;
        }
        else if (k === "Z") {
            if (out.endsWith("इ"))
                out = out.slice(0, -1) + "ई";
            else
                out = out.replace(LAST, (s) => (s ? "र" + HALANT + s : s));
        }
        else if (k === "#")
            out += "रु";
        else if (k === ":")
            out += "रू";
        else if (k === "z" || k === "ª")
            out += HALANT + "र";
        else if (k === "~")
            out += HALANT;
        else if (k === "+")
            out += NUKTA;
        else
            out += VOWEL[k] ?? SIGN[k] ?? MARK[k] ?? k;
        for (const [a, b] of JOIN)
            if (out.endsWith(a))
                out = out.slice(0, -a.length) + b;
    }
    return { text: out.normalize("NFC"), waiting: short };
}
/** Hindi split the way it is typed: one whole syllable at a time. */
export function syllables(text) {
    return text.normalize("NFC").match(/(?:[क-हळ]़?्)*[क-हळ]़?(?!्)[ा-ौ]*[ंँः]*|(?:[क-हळ]़?्)+|[अ-औ][ंँः]*|[\s\S]/gu) ?? [];
}
const flip = (map) => new Map(Object.entries(map).map(([k, v]) => [v, k]));
const FULL_KEY = flip(FULL);
const HALF_KEY = flip(HALF);
const SIGN_KEY = flip(SIGN).set("ो", "ks").set("ौ", "kS");
const OTHER_KEY = new Map([
    ...flip(VOWEL), ...flip(MARK), ["आ", "vk"], ["ई", "bZ"], ["ऐ", ",s"], ["ओ", "vks"], ["औ", "vkS"], ["रु", "#"], ["रू", ":"],
]);
/** Whole letters made of several: longest first, so त्र is one key. */
const GROUPS = ["क्ष", "त्र", "ज्ञ", "श्र", "द्य", "द्व", "द्ध"];
/** Kruti Dev for one syllable, or null when there is none. With `alt` false, also null when it needs an Alt code. */
export function encodeSyllable(syllable, alt = true) {
    const s = syllable.normalize("NFC");
    let keys = null;
    const m = s.match(/^((?:[क-हळ]़?्)*[क-हळ]़?)(्?)([ा-ौ]*)([ंँः]*)$/);
    if (OTHER_KEY.has(s))
        keys = OTHER_KEY.get(s);
    else if (m) {
        let body = m[1];
        const reph = /^र्[क-ह]/.test(body);
        if (reph)
            body = body.slice(2);
        let word = "";
        while (body) {
            const group = GROUPS.find((g) => body.startsWith(g)) ?? body[0];
            body = body.slice(group.length);
            const nukta = body.startsWith(NUKTA);
            if (nukta)
                body = body.slice(1);
            const joined = body.startsWith(HALANT);
            const ra = body.startsWith(HALANT + "र");
            const under = ra && /[छटठडढ]/.test(group); // ट्र, ड्र: written with ª (Alt+0170)
            const full = FULL_KEY.get(group) ?? (HALF_KEY.has(group) ? HALF_KEY.get(group) + "k" : null);
            if (!full)
                return null;
            if (ra) {
                word += full + (nukta ? "+" : "") + (under ? "ª" : "z");
                body = body.slice(2);
                if (body.startsWith(HALANT))
                    return null;
            }
            else if (joined || m[2]) {
                word += !nukta && HALF_KEY.has(group) ? HALF_KEY.get(group) : full + (nukta ? "+" : "") + "~";
                if (joined)
                    body = body.slice(1);
            }
            else
                word += full + (nukta ? "+" : "");
        }
        const signs = m[3] === "ि" ? "" : m[3] ? SIGN_KEY.get(m[3]) : "";
        if (signs === undefined)
            return null;
        keys = (m[3] === "ि" ? "f" : "") + word + signs + (reph ? "Z" : "") + [...m[4]].map((c) => SIGN_KEY.get(c)).join("");
    }
    else {
        const v = s.match(/^([अ-औ])([ंँः]+)$/);
        if (v && OTHER_KEY.has(v[1]))
            keys = OTHER_KEY.get(v[1]) + [...v[2]].map((c) => SIGN_KEY.get(c)).join("");
        else if (/^[0-9 !]$/.test(s))
            keys = s;
    }
    return keys && (alt || ![...keys].some((c) => ALT_CODES.includes(c))) ? keys : null;
}
/** Kruti Dev text → Unicode Hindi. */
export function toUnicode(kruti) {
    const { text, waiting } = decode(kruti);
    return waiting ? text + "ि" : text;
}
/** Unicode Hindi → Kruti Dev text. Anything Kruti Dev can't write is kept as it is and listed in `missing`. */
export function toKrutiDev(hindi) {
    const missing = new Set();
    const text = syllables(hindi)
        .map((s) => {
        if (/^\s$/.test(s))
            return s;
        const keys = encodeSyllable(s);
        if (keys === null)
            missing.add(s);
        return keys ?? s;
    })
        .join("");
    return { text, missing: [...missing] };
}
