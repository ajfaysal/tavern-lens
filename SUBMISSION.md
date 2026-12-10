# Tavern Lens — DoraHacks Submission Package (Gnome Tavern)

**Status: READY TO SUBMIT — do NOT submit yet.** This package has everything
the DoraHacks form needs. The demo video still has to be uploaded to a public
link (YouTube unlisted or X) from the owner's browser/account — that is the
only remaining step before submitting.

## Hackathon

- **Event:** Gnome Tavern (Gno.land) — https://dorahacks.io/hackathon/gnome-tavern/detail
- **Deadline:** 18 Dec 2026, 01:00 UTC
- **Prizes (upfront):** $10,000 total — 1st $2,000, 2nd $1,000, 14× $500 Builder Awards, paid in GNOT. ($30,000 retention is conditional — do not count on it.)
- **Judging:** Technical 40%, user appeal 20%, creativity 20%, docs/demo 20%
- **Submission:** working dApp/realm/tool/demo on Gno.land testnet + public repo + README + demo video

## What to enter on the DoraHacks form

| Field | Value |
|---|---|
| Project name | Tavern Lens |
| One-line pitch | A community due-diligence board for Gno.land realms — register a realm, review it 1–5, see what the tavern thinks before you trust it with your GNOT. |
| GitHub repo | https://github.com/ajfaysal/tavern-lens |
| Live realm (Onyx testnet) | https://onyx.testnets.gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens |
| Demo video | **TODO — upload `demo-video.mp4` (62 s) to YouTube (unlisted) or X, paste the link here** |
| Team | MD Faysal Howlader — @0xFaysalAI — ajfaysal21@gmail.com |
| Chain / testnet | Gno.land Onyx (`onyx-1`) |

## Project summary (for the description field)

Tavern Lens is a community due-diligence board for Gno.land realms. Gno.land
has hundreds of realms and no easy way to tell which ones are worth trusting.
Anyone can register a realm with a name and a category (tool, defi, game,
social, infra, other); anyone can review it 1–5 with a comment up to 280
characters; the board ranks realms by average score. One review per address —
reviewing again updates the earlier review. Scores are stored as score×10, so
no floating point is needed, and invalid input never panics.

- **Realm (on-chain Gno):** `realm/tavernlens/` — `RegisterRealm`,
  `ReviewRealm`, `GetRealm`, `AverageScore`, `TopRealms`, `RealmCount`,
  `Render` (Markdown leaderboard). 7 unit tests, all passing.
- **Web app (Next.js):** `web/` — leaderboard read live from the realm via
  testnet RPC, a "check any realm" lookup that reads a realm's live Render
  page from the Onyx testnet, and the exact `gnokey` commands to write to
  the board. No API key needed.
- **Deployed and verified live:** realm at
  `gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens`
  (deploy tx `HRkRzo4x/vrFF9HChx+8MhvqJPU9o0LqHUHGHLzMF80=`, height
  1758494). Board seeded with Tavern Lens itself, 5.0/5, 1 review
  (RegisterRealm tx `GH3GqX3DBpJtptROVbGP1UdhoDwJmJBK5H/Wu6YIKtI=`,
  ReviewRealm tx `vmqxUxG588+puhYI9UU03c/Hbd/eC9Pzrx4bPsnalVo=`).
- **Demo video:** 62 s, screen recording of the live testnet board in use,
  male voiceover, captions burned in — see `DEMO_SCRIPT.md`.

## Judging criteria — where to point the judges

- **Technical (40%):** on-chain realm with 7/7 passing unit tests, clean
  `gno lint`/`gno fmt`, defensive validation (no panics on bad input),
  read-only web app that talks to the chain through `qeval`/`qrender` only.
- **User appeal (20%):** solves a real, everyday Gno.land problem — "is this
  realm safe to trust?" — in one glance at the leaderboard.
- **Creativity (20%):** a tavern-style review board, a format every Gno user
  understands, applied to realm trust instead of code.
- **Docs/demo (20%):** README with run/deploy instructions, `DEMO_SCRIPT.md`,
  `docs/TEST_RESULTS.md` with every test and transaction verified, 5 real
  screenshots, 62-second demo video of the live deployment.

## Remaining steps before submitting

1. **Upload the demo video** — `demo-video.mp4` (62 s, 1920×1080, 6.7 MB) to
   YouTube as **unlisted** (or post to X from @0xFaysalAI). Copy the link into
   the table above.
2. **Re-verify the DoraHacks rules in a real browser** before submitting:
   open https://dorahacks.io/hackathon/gnome-tavern/detail and confirm the
   deadline, prize split, and submission fields have not changed. (A text
   fetch of that page returned HTTP 405 on 2026-12-10; rules were verified
   against three independent aggregators instead — all agreed.)
3. **Submit on DoraHacks** from the owner's browser/account.
4. **If it wins:** KYC paperwork 21–22 Dec 2026, payout 23–24 Dec in GNOT.
   No KYC is needed to submit.

## Honesty notes (do not hide these)

- The demo video's shot 4 shows the live gnoweb realm page through a local
  mirror of the live render (fetched from Onyx at recording time), because
  the build VM's egress proxy to gnoweb is unreliable. The content shown is
  the genuine live render of the deployed realm; this is disclosed in
  `DEMO_SCRIPT.md` and `docs/TEST_RESULTS.md`.
- The board currently has exactly one realm on it (Tavern Lens itself, seeded
  as a demo). The board is empty of other realms until the community uses it
  — that is the point of the tool, and the video does not pretend otherwise.
- No part of the submission claims a mainnet deployment. Everything is on
  the Onyx testnet.
