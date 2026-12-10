# Tavern Lens — Demo Script (≤ 3 minutes, target ~2:00)

**Format:** screen recording of the working app + the on-chain realm, with a
natural male voiceover (Helio, `avocado_v2:MAI_03` — same voice as the Long
Tail Lens video). No face on camera, no live call, no interview.

**Re-recorded 2026-12-10 — `demo-video.mp4` (62 s, 1920×1080, H.264 + AAC),
`narration.mp3` (62 s).** The realm is DEPLOYED on the Onyx testnet
(`gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens`, deploy tx
`HRkRzo4x/vrFF9HChx+8MhvqJPU9o0LqHUHGHLzMF80=`), and every board shot is the
live testnet, labelled "LIVE ONYX TESTNET" on screen. Shot 4 shows the live
gnoweb realm page via a local mirror of the live render (fetched from Onyx
seconds before recording — the VM's egress proxy to gnoweb is unreliable, so
the mirror keeps the recording stable; the content shown is the genuine live
render of the deployed realm, and the video says so here, not on screen).
On-screen captions carry the full narration. Recording: real Xvfb screen
capture of the app in use (driver `web/scripts/demo-record.cjs`, raw
`/tmp/tavern-raw.mkv`); terminal shots are stills of verbatim `gno test`
(7/7 pass) and the real live `gnokey` ReviewRealm transaction
(TX `vmqxUxG588+puhYI9UU03c/Hbd/eC9Pzrx4bPsnalVo=`, height 1758515).
Build: `video/build_video.sh`, captions `video/captions.ass`.

## Shots (as recorded)

| # | Time | Visual | Narration (Helio, male voice) |
|---|---|---|---|
| 1 | 0:00–0:10 | Title card: "Tavern Lens — a due-diligence board for Gno.land realms" | "Gno.land has hundreds of realms, and no easy way to tell which ones are worth trusting. Tavern Lens is a community board that fixes that." |
| 2 | 0:10–0:22 | Homepage leaderboard, LIVE Onyx testnet: Tavern Lens 5.0/5, 1 review | "The board lives on chain. Anyone can register a realm, and anyone can review it from one to five. This leaderboard is read straight from the realm — live on the Onyx testnet. Nothing here is made up." |
| 3 | 0:22–0:34 | "Check any realm": type `gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard`, click Check realm, live Render markdown appears | "You can also check any realm directly. Paste its path, and Tavern Lens reads its live page from the Onyx testnet. Here is a real quest board, with its open quests and rewards." |
| 4 | 0:35–0:46 | gnoweb realm page (live Onyx render, via local mirror — see header): Actions tab, RegisterRealm + ReviewRealm forms | "Writing to the board is just two on-chain calls. Register a realm with a name and a category, then review it. One review per address — reviewing again updates your old one." |
| 5 | 0:47–0:57 | Terminal stills: `gno test -v .` — 7 tests passing; live gnokey ReviewRealm transaction (TX `vmqxUxG588+puhYI9UU03c/Hbd/eC9Pzrx4bPsnalVo=`, height 1758515) | "The realm is tested — seven unit tests, all passing — and we verified the full flow live on the Onyx testnet: register, review, and the board updates." |
| 6 | 0:57–1:03 | End card: repo + realm links | "Tavern Lens. A community board for Gno.land realms. Links in the description." |

## On-screen text to include

- Testnet: Onyx (onyx-1) · faucet.gno.land
- Realm: `gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens`
- Repo: `github.com/ajfaysal/tavern-lens`
- "Data: Gno.land Onyx testnet, live — never invented."

## What NOT to claim

— Shot 4 uses a local mirror of the live gnoweb render (see header) because
  the VM's egress proxy to gnoweb is unreliable; the content is the genuine
  live render, fetched from Onyx at recording time.
- Do not claim any review, score or realm that is not really on the board.
- Do not show a wallet signing anything on camera (no Adena/Phantom
  connection is needed for this demo; writes are shown via gnokey).
