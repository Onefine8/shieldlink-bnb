# ShieldLink — Private payment links on BNB Chain, made easy

**BNB Chain Privacy Hackathon · AnomaPay track (“Onchain Privacy Made Easy”, $10,000 pool)**
HackQuest: https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon
Deadline: **15 January 2027, 23:59 UTC** (16 January 2027, 06:59 WIB)

> Honest status: this is a working **interactive prototype / simulation** of the AnomaPay
> shielded-pool flow. No real funds move, no wallet is connected, nothing is sent anywhere.
> The production version routes the actual payment through AnomaPay on BNB Smart Chain
> (live today — see https://docs.anoma.net/anoma-pay-introduction and https://anomapay.app/).
> The AnomaPay track explicitly welcomes technical builds, LLM-assisted projects and
> non-code entries; ShieldLink is an LLM-assisted technical prototype.

## The problem

A freelancer or creator who gets paid on-chain has to share a wallet address.
The moment that address is known, **anyone** can read their full balance, every
past payment, and every future one. Privacy tools exist, but most people cannot
tell what is actually hidden and what is still public — so they don't use them.

## The idea

**ShieldLink** turns a private payment into something as simple as sharing a link,
and makes the privacy itself understandable before you pay:

1. **Create a private payment link** — name, amount, token (USDT/USDC), note.
   The link contains **no wallet address**, so sharing it exposes nothing.
2. **Privacy X-Ray** — before paying, toggle between *Transparent transfer* and
   *Shielded via AnomaPay* and see, row by row, what an outside observer learns:
   who paid whom, the amount, balances, history — plus a plain privacy score.
3. **Simulated shielded flow** — Mint (shield) → Transfer (private send) →
   Burn (optional unshield), each step annotated with what the public sees,
   mirroring the real AnomaPay lifecycle (shielded pool, ZK proof verified by
   the Protocol Adapter, gas payable in the token being sent).
4. **Selective-disclosure receipt** — prove *this one payment* (payee, amount,
   token, time) for accounting or a dispute, without revealing addresses,
   balances, or history. Copy or download as JSON.

## Run it

No build step, no dependencies, works offline:

```bash
# option A: just open the file
open index.html            # or double-click it

# option B: local server (nicer for shareable #pay= links)
python3 -m http.server 8000
# then visit http://localhost:8000
```

Tests (link encode/decode round-trip, validation, receipt contents):

```bash
node test.mjs   # 12 passed, 0 failed
```

## Files

| File | What it is |
|---|---|
| `index.html` | App page (create link → X-Ray → simulate → receipt → learn) |
| `styles.css` | Styling, responsive, no framework |
| `app.js` | All logic: validation, URL-safe link encoding, X-Ray data, receipt builder |
| `test.mjs` | Node test suite for the pure logic in `app.js` |
| `PITCH_VIDEO_SCRIPT.md` | 60–90 second video pitch script + shot list |
| `X_POST.md` | Copy-ready X post / thread introducing the product |
| `SUBMISSION_CHECKLIST.md` | The 4 required HackQuest links and remaining steps |

## How it maps to AnomaPay (from the official docs)

- **Shielded pool**: assets deposited into AnomaPay are private inside the pool;
  the pool total is public, ownership inside it is not.
  (https://docs.anoma.net/anoma-pay-introduction)
- **Mint / Transfer / Burn**: deposit ERC-20 into the pool → shielded-to-shielded
  send (amount and parties not visible on-chain) → withdraw to an EVM wallet.
  (https://docs.anoma.net/transfers)
- **Live on BNB Smart Chain**, supporting USDC, USDT and more; **gas abstraction**
  lets users pay gas in the token they are sending.
- **Protocol Adapter** verifies the cryptographic proofs that authorise transfers.

ShieldLink's contribution is the layer the track asks for — *making that privacy
easy to use and easy to understand*: a shareable link instead of an address, an
X-Ray instead of a whitepaper, and a receipt instead of “trust me, I paid”.

## Roadmap to production

1. Replace the simulated transfer with a real AnomaPay payment request on BNB
   Smart Chain (deep-link / SDK integration as builder resources allow).
2. Signed selective-disclosure receipts backed by the on-chain transfer proof.
3. Creator pages: one permanent ShieldLink profile, many private invoices.
4. Indonesian + English UI for Southeast-Asian freelancers paid in stablecoins.
