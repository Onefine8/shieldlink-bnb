# ShieldLink — Video pitch script (60–90 seconds)

Format: screen recording of the prototype + voiceover (or captions only).
Record at 1080p, browser zoom ~110%, dark theme as-is. No face cam needed.
Upload target: YouTube (unlisted is fine) or Loom — link goes into HackQuest.

## Script + shot list

**[0:00–0:10] Hook — show a block explorer-style wallet page / the hero section**
> "When a freelancer gets paid on-chain, they share a wallet address.
> And from that moment, anyone can see their balance and their whole history.
> Privacy tools exist — but nobody can tell what they actually hide."

**[0:10–0:25] Create the link — fill the form, click Generate, copy link**
> "ShieldLink makes private payment as easy as sharing a link.
> Name, amount, token, note — generate. Notice: there is no wallet address
> in this link. Sharing it exposes nothing."

**[0:25–0:45] Privacy X-Ray — toggle Transparent ↔ Shielded, point at rows**
> "Before paying, the Privacy X-Ray shows exactly what the public learns.
> Transparent: both addresses, the amount, the full history — privacy score 1 out of 10.
> Shielded through AnomaPay on BNB Chain: amount and parties hidden,
> only the pool total is public — 9 out of 10."

**[0:45–1:05] Simulate — click Simulate, let the 3 steps appear**
> "The payment itself follows AnomaPay's real flow: mint into the shielded pool,
> a private shielded-to-shielded transfer authorised by a zero-knowledge proof,
> and an optional unshield whenever the payee wants. Gas can be paid in the
> same token you're sending."

**[1:05–1:20] Receipt — scroll to receipt, click Copy**
> "And private doesn't mean unprovable. A selective-disclosure receipt proves
> this one payment — for accounting or a dispute — without revealing balances
> or history."

**[1:20–1:30] Close — back to hero**
> "ShieldLink: private payment links for BNB Chain, with privacy you can
> actually see. Built for the AnomaPay track — onchain privacy, made easy."

## Recording checklist
- [ ] Open `index.html` via local server (`python3 -m http.server 8000`) so the generated link looks real
- [ ] Pre-fill: Rani — illustrator / 150 USDT / Logo design, invoice #12 (already the defaults)
- [ ] One clean take per section; cut pauses, keep cursor movements slow
- [ ] Add captions (auto-captions + fix "AnomaPay", "ShieldLink", "BNB Chain")
- [ ] Title: `ShieldLink — Private payment links on BNB Chain | AnomaPay track, BNB Privacy Hackathon`
- [ ] Description: 2 lines + codebase link + app link (fill after publishing)
- [ ] Say "prototype / simulation" honestly if asked — the script already frames the flow as AnomaPay's; do not claim real funds moved
