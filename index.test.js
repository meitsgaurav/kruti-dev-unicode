import test from "node:test";
import assert from "node:assert/strict";
import { toKrutiDev, toUnicode } from "./index.js";

const nfc = (s) => s.normalize("NFC");

const WORDS = [
  ["Hkkjr", "भारत"], ["fgUnh", "हिन्दी"], ["deZ", "कर्म"], ["fo|kFkhZ", "विद्यार्थी"], ["fLFkfr", "स्थिति"],
  ["fiz;", "प्रिय"], ["vkS", "औ"], ["bZ'oj", "ईश्वर"], ["lM+d", "सड़क"], ["d`i;k", "कृपया"], ["{kek", "क्षमा"],
  ["dk;kZsa", "कार्यों"], ["dk;ksZa", "कार्यों"], ["eSaA", "मैं।"], ["#i;k", "रुपया"], ["f=dks.k", "त्रिकोण"], ["D;ksafd", "क्योंकि"],
];

test("Kruti Dev to Unicode", () => {
  for (const [kruti, hindi] of WORDS) assert.equal(toUnicode(kruti), nfc(hindi), kruti);
});

test("keeps spaces and new lines", () => {
  assert.equal(toUnicode("Hkkjr ljdkj\nfgUnh"), nfc("भारत सरकार\nहिन्दी"));
});

test("Unicode to Kruti Dev and back gives the same text", () => {
  const texts = [
    "मैं हूँ", "ऊपर जाओ", "राष्ट्रपति और ड्राइवर", "क्या यह ठीक है?", "प्रधानमंत्री ने कहा, रुकिए।", "कमरा 456",
    "ज़मीन की पढ़ाई", "हृदय", "द्वितीय उत्तर", "दुर्घटना और धर्मों", "भारत एक विशाल देश है।\nयहाँ अनेक भाषाएँ बोली जाती हैं।",
  ];
  for (const t of texts) {
    const { text, missing } = toKrutiDev(t);
    assert.deepEqual(missing, [], t);
    assert.equal(toUnicode(text), nfc(t), text);
  }
});

test("says what it could not write", () => {
  assert.deepEqual(toKrutiDev("ॐ नमः").missing, ["ॐ"]);
});
