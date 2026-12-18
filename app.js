"use strict";
/* ShieldLink prototype — pure client-side simulation of the AnomaPay
   shielded-pool flow. No network calls, no wallet, no real funds. */

function validateRequest(r) {
  if (!r || typeof r !== "object") return "Request is missing.";
  if (!r.name || String(r.name).trim().length === 0) return "Display name is required.";
  if (String(r.name).length > 40) return "Display name is too long (max 40).";
  const amt = Number(r.amount);
  if (!Number.isFinite(amt) || amt <= 0) return "Amount must be a positive number.";
  if (!["USDT", "USDC"].includes(r.token)) return "Token must be USDT or USDC.";
  if (r.note && String(r.note).length > 80) return "Note is too long (max 80).";
  return null;
}

function encodeRequest(r) {
  const json = JSON.stringify({ v: 1, name: r.name, amount: Number(r.amount), token: r.token, note: r.note || "" });
  const b64 = (typeof Buffer !== "undefined")
    ? Buffer.from(json, "utf8").toString("base64")
    : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeRequest(code) {
  try {
    let b64 = String(code).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const json = (typeof Buffer !== "undefined")
      ? Buffer.from(b64, "base64").toString("utf8")
      : decodeURIComponent(escape(atob(b64)));
    const r = JSON.parse(json);
    return validateRequest(r) ? null : r;
  } catch { return null; }
}

/* What an outside observer learns, per mode. Based on AnomaPay docs:
   shielded internal transfers are visible only to the involved users;
   the total shielded-pool balance is public, ownership inside it is not. */
const XRAY = [
  ["Who paid whom", "Both wallet addresses, linked forever", "Hidden — transfer is visible only to payer & payee"],
  ["Amount", "Exact amount, public", "Hidden inside the shielded pool"],
  ["Payee's balance & history", "Fully exposed once the address is known", "Not exposed — the link contains no wallet address"],
  ["Payer's other payments", "Anyone can trace the payer's whole history", "Unlinkable to the payer's other shielded activity"],
  ["What IS public", "Everything above", "Only that the shielded pool total changed; proof is verified on-chain"],
];

function privacyScore(mode) { return mode === "shielded" ? "9 / 10 — only pool-level totals are public" : "1 / 10 — addresses, amount and history are all public"; }

function buildReceipt(r, mode, whenIso) {
  return {
    type: "ShieldLink selective-disclosure receipt (prototype simulation)",
    reveals: { payee: r.name, amount: Number(r.amount), token: r.token, note: r.note || "", paidAt: whenIso, mode },
    doesNotReveal: ["payer wallet address", "payer balance", "payer transaction history", "payee wallet address", "payee balance"],
    note: "In production this receipt is backed by the AnomaPay transfer proof on BNB Smart Chain; here it is a local simulation.",
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateRequest, encodeRequest, decodeRequest, XRAY, privacyScore, buildReceipt };
}

/* ---------- Browser UI ---------- */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let current = null, mode = "shielded";

  function renderXray() {
    $("xrayMode").textContent = mode === "shielded" ? "🛡️ Shielded via AnomaPay" : "😬 Transparent transfer";
    document.querySelector("#xray tbody").innerHTML = XRAY.map(([q, t, s]) => {
      const val = mode === "shielded" ? s : t;
      const cls = mode === "shielded" ? "hide" : "see";
      return `<tr><td>${q}</td><td class="${cls}">${val}</td></tr>`;
    }).join("");
    $("privacyScore").textContent = privacyScore(mode);
    $("modeShielded").classList.toggle("active", mode === "shielded");
    $("modeTransparent").classList.toggle("active", mode === "transparent");
  }

  function showRequest(r) {
    current = r;
    $("noRequest").classList.add("hidden");
    const el = $("requestCard");
    el.classList.remove("hidden");
    el.innerHTML = `<div>Payment request from <strong></strong></div>
      <div class="amt">${Number(r.amount)} ${r.token}</div>
      <div class="muted"></div>
      <div class="muted">No wallet address in this link — paying it does not expose the payee's balance or history.</div>`;
    el.querySelector("strong").textContent = r.name;
    el.querySelectorAll(".muted")[0].textContent = r.note || "";
    $("simulateBtn").disabled = false;
  }

  $("linkForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = { name: $("fName").value.trim(), amount: $("fAmount").value, token: $("fToken").value, note: $("fNote").value.trim() };
    const err = validateRequest(r);
    if (err) { alert(err); return; }
    const url = location.origin + location.pathname + "#pay=" + encodeRequest(r);
    $("linkText").value = url;
    $("linkOut").classList.remove("hidden");
    history.replaceState(null, "", "#pay=" + encodeRequest(r));
    showRequest(r);
    document.getElementById("pay").scrollIntoView({ behavior: "smooth" });
  });

  $("copyLink").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("linkText").value); $("copyMsg").textContent = "Copied ✔ Share it anywhere."; }
    catch { $("linkText").select(); $("copyMsg").textContent = "Press Ctrl/Cmd+C to copy."; }
  });

  $("modeShielded").addEventListener("click", () => { mode = "shielded"; renderXray(); });
  $("modeTransparent").addEventListener("click", () => { mode = "transparent"; renderXray(); });

  $("simulateBtn").addEventListener("click", () => {
    if (!current) return;
    const steps = mode === "shielded" ? [
      ["1 · Mint (shield)", `Payer deposits ${current.amount} ${current.token} into the AnomaPay shielded pool on BNB Smart Chain.`, "Public sees: pool total increased. Not who will be paid."],
      ["2 · Transfer (private send)", `Shielded-to-shielded transfer to ${current.name}. A zero-knowledge proof authorises it; the Protocol Adapter verifies the proof on-chain.`, "Public sees: a valid proof settled. Amount and parties stay hidden."],
      ["3 · Burn (optional unshield)", `${current.name} withdraws to a normal wallet whenever they choose — or keeps the balance shielded. Gas can be paid in ${current.token}.`, "Public sees: a withdrawal from the pool, unlinkable to the original payer."],
    ] : [
      ["1 · Send", `Payer sends ${current.amount} ${current.token} directly to ${current.name}'s wallet address.`, "Public sees: both addresses and the exact amount — forever."],
      ["2 · Exposure", `Anyone who learns that address can now read ${current.name}'s full balance and history.`, "Public sees: everything, including unrelated past and future payments."],
    ];
    $("steps").innerHTML = "";
    steps.forEach(([t, d, p], i) => {
      setTimeout(() => {
        const li = document.createElement("li");
        li.innerHTML = `<strong></strong><br><span></span><br><span class="pub"></span>`;
        li.querySelector("strong").textContent = t;
        li.querySelectorAll("span")[0].textContent = d;
        li.querySelector(".pub").textContent = "👁 " + p;
        $("steps").appendChild(li);
        if (i === steps.length - 1) showReceipt();
      }, i * 900);
    });
  });

  function showReceipt() {
    const receipt = buildReceipt(current, mode, new Date().toISOString());
    $("receipt").textContent = JSON.stringify(receipt, null, 2);
    $("receiptCard").classList.remove("hidden");
    $("copyReceipt").onclick = async () => {
      try { await navigator.clipboard.writeText($("receipt").textContent); $("receiptMsg").textContent = "Receipt copied ✔"; }
      catch { $("receiptMsg").textContent = "Copy failed — select the text manually."; }
    };
    $("downloadReceipt").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([$("receipt").textContent], { type: "application/json" }));
      a.download = "shieldlink-receipt.json"; a.click(); URL.revokeObjectURL(a.href);
    };
  }

  renderXray();
  const m = location.hash.match(/#pay=([A-Za-z0-9_-]+)/);
  if (m) { const r = decodeRequest(m[1]); if (r) showRequest(r); }
}
