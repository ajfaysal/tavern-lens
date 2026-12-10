# Tavern Lens — Demo Script (≤ 3 minutes, target ~2:00)

**Format:** screen recording of the working app + the on-chain realm, with a
natural male voiceover (Helio, `avocado_v2:MAI_03` — same voice as the Long
Tail Lens video). No face on camera, no live call, no interview.

**Recorded 2026-12-10 — `demo-video.mp4` (64 s, 1920×1080, H.264 + AAC),
`narration.mp3` (64 s).** The realm is NOT on the Onyx testnet yet (deploy
blocked on the faucet captcha — see README), so the board shots use the local
devnet (`gnodev`, realm at
`gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens`) and the
video says so on screen ("LOCAL DEVNET" label, title card, and narration).
The lookup shot is genuinely live on the Onyx testnet ("LIVE ONYX TESTNET"
label): the Tavern Quest Board Render page, with "Find my lost lute".
On-screen captions carry the full narration. Recording: real Xvfb screen
capture of the app in use (driver `web/scripts/demo-record.cjs`, raw
`/tmp/tavern-raw.mkv`); terminal shots are stills of verbatim `gno test` and
`gnokey` output. Build: `video/build_video.sh`, captions `video/captions.ass`.

## Shots (as recorded)

| # | Time | Visual | Narration (Helio, male voice) |
|---|---|---|---|
| 1 | 0:00–0:10 | Title card: "Tavern Lens — a due-diligence board for Gno.land realms" | "Gno.land has hundreds of realms, and no easy way to tell which ones are worth trusting. Tavern Lens is a community board that fixes that." |
| 2 | 0:10–0:25 | Homepage leaderboard, local devnet: Counter 5.0/5, Tavern Quest Board 4.0/5 | "The board lives on chain. Anyone can register a realm, and anyone can review it from one to five. This leaderboard is read straight from the realm — here on our local devnet, while the testnet deployment is still in progress. Nothing here is made up." |
| 3 | 0:25–0:38 | "Check any realm": type `gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard`, click Check realm, live Render markdown appears | "You can also check any realm directly. Paste its path, and Tavern Lens reads its live page from the Onyx testnet. Here is a real quest board, with its open quests and rewards." |
| 4 | 0:38–0:50 | gnoweb realm page (local devnet): Actions tab, RegisterRealm + ReviewRealm forms | "Writing to the board is just two on-chain calls. Register a realm with a name and a category, then review it. One review per address — reviewing again updates your old one." |
| 5 | 0:50–1:00 | Terminal stills: `gno test -v .` — 7 tests passing; gnokey ReviewRealm transaction (TX `FL54vVFSwqreyspP6oxtt5jX/jcmy3gzmnOJXprkr1A=`) | "The realm is tested — seven unit tests, all passing — and we verified the full flow on a local devnet: register, review, and the board updates." |
| 6 | 1:00–1:04 | End card: repo + realm links | "Tavern Lens. Built for the Gnome Tavern Hackathon. Links in the description." |

## On-screen text to include

- Testnet: Onyx (onyx-1) · faucet.gno.land
- Realm: `gno.land/r/<deployer-address>/tavernlens` (fill in after deploy)
- Repo: `github.com/ajfaysal/tavern-lens` (repo name to create; see README)
- "Data: Gno.land Onyx testnet, live — never invented."

## What NOT to claim

- Do not claim the realm is deployed if it is not yet — shot 4 must show
  the real deployed realm page, or the local devnet page clearly labelled
  as local.
- Do not claim any review, score or realm that is not really on the board.
- Do not show a wallet signing anything on camera (no Adena/Phantom
  connection is needed for this demo; writes are shown via gnokey).
