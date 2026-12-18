import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { validateRequest, encodeRequest, decodeRequest, privacyScore, buildReceipt } = require("./app.js");

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? "PASS " : "FAIL ") + name); };

const r = { name: "Rani — illustrator", amount: 150, token: "USDT", note: "Logo design, invoice #12" };
ok("valid request accepted", validateRequest(r) === null);
ok("zero amount rejected", validateRequest({ ...r, amount: 0 }) !== null);
ok("bad token rejected", validateRequest({ ...r, token: "DOGE" }) !== null);
ok("empty name rejected", validateRequest({ ...r, name: " " }) !== null);

const code = encodeRequest(r);
ok("link code is URL-safe", /^[A-Za-z0-9_-]+$/.test(code));
const back = decodeRequest(code);
ok("round-trip preserves fields", back && back.name === r.name && back.amount === 150 && back.token === "USDT" && back.note === r.note);
ok("link code contains no wallet address", !/0x[0-9a-fA-F]{40}/.test(code));
ok("garbage code decodes to null", decodeRequest("!!!not-base64!!!") === null);
ok("tampered amount rejected on decode", decodeRequest(encodeRequest({ ...r, amount: -5 })) === null);

ok("shielded score > transparent", privacyScore("shielded").startsWith("9") && privacyScore("transparent").startsWith("1"));
const receipt = buildReceipt(r, "shielded", "2027-01-01T00:00:00.000Z");
ok("receipt reveals amount+payee only", receipt.reveals.amount === 150 && receipt.reveals.payee === r.name);
ok("receipt hides addresses/balances", receipt.doesNotReveal.length >= 4 && !JSON.stringify(receipt).includes("0x"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
