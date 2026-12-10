# Tavern Lens — Test Results
**Date:** 2026-12-10 · **Tester:** Muse (subagent) · **Toolchain:** Gno v1.8.0 (built from source), Go 1.23.0, Node v24.22.1, Next.js 14.2.5

## 1. Gno realm — `realm/tavernlens/`

| Check | Result |
|---|---|
| `gno fmt ./...` | ✅ Pass (files formatted) |
| `gno lint ./...` | ✅ Clean, exit 0 |
| `gno test -v .` | ✅ **7/7 tests pass** — TestRegisterRealm, TestRegisterRealmValidation, TestReviewRealm, TestReviewRealmValidation, TestTopRealms, TestRender, TestGetRealmUnknown |
| Bugs found and fixed | `gno = "1.8"` in gnomod.toml panics the toolchain (unsupported version) → changed to `"0.9"` as in the official examples. `sort.Slice` does not exist in Gno's sort stdlib → replaced with a hand-written insertion sort. |

## 2. Local devnet end-to-end (gnodev, chain `dev`)

| Step | Result |
|---|---|
| `gnodev .` serves realm at http://localhost:8888/r/dev/tavernlens | ✅ Page renders, title "Tavern Lens — Gno Realm Due-Diligence Board", empty-board message shown |
| Dev key `dev` created (local only, `--nobackup`, never mainnet), address `g1pafndxa4y4whuj0hdv9x2fyn9yvz7hy0fhcudz` | ✅ Auto-funded by gnodev: 10,000,000,000,000 ugnot |
| `RegisterRealm("gno.land/r/demo/counter", "Counter", "tool")` via `gnokey maketx call` | ✅ TX hash `KzZr+IXywD+taZ1XSIAqw+Zmy3c0g+wJmLKwdvy0Mro=`, total cost 10,112,200 ugnot |
| `ReviewRealm(1, 5, "Simple and works.")` | ✅ TX hash `lmStNp7VsmT/Oh2/FrNp8yd2dbB6LkiQOUM9C0s8v8U=`, total cost 10,093,900 ugnot |
| Render page after both calls | ✅ Shows Counter, avg **5.0**, category tool |
| Gas note | First call with `--gas-wanted 2000000` failed: out of gas (used 2,403,625). 10,000,000 works. Budget ~50 GNOT for the testnet deploy key. |

## 3. Web app — `web/` (Next.js)

| Check | Result |
|---|---|
| `npm install` + `npm run build` | ✅ Pass, 5 routes: `/`, `/api/health`, `/api/lookup`, `/api/registry`, `/_not-found` |
| `GET /api/health` | ✅ `{"status":"ok","chain":"onyx-1","latestBlockHeight":"1753336"}` (live) |
| `GET /api/lookup?path=gno.land/r/g100.../tavernboard` | ✅ Returned the live Tavern Quest Board Render markdown from the Onyx testnet (open quest "Find my lost lute", completed "Slay the cellar rats") |
| `GET /api/lookup?path=example.com/evil` | ✅ 400, "path must look like gno.land/r/<address>/<realm>" |
| `GET /api/registry` (realm not deployed yet) | ✅ Honest 502: "package not found on testnet: gno.land/r/dev/tavernlens", no invented data |
| `GET /` | ✅ Page renders, "Tavern Lens" heading |
| Bugs found and fixed | gnoweb URLs were built as `/r/r/<path>` (double `r/`) → fixed to strip `gno.land/r/`. RPC error text was a raw `--= Error =--` dump → now a clean "package not found on testnet" message. |

## 4. Live testnet queries (direct, no app)

| Check | Result |
|---|---|
| `GET https://rpc.onyx.testnets.gno.land:443/status` | ✅ Returns node info (verified 2026-12-10 ~08:10 UTC) |
| `abci_query vm/qrender` for `gno.land/r/g100.../tavernboard` | ✅ Real Render markdown returned |
| `abci_query vm/qeval` for the same realm's `Render("")` | ✅ Same markdown, Go-printed |
| `abci_query vm/qrender` for `gno.land/r/demo/counter` | ✅ Correctly errors "package not found" — that demo realm does not exist on Onyx (it is a local/devnet example) |
| Faucet page `https://faucet.gno.land/` | ✅ Loads (Gno Faucet Hub). No test GNOT claimed — claiming needs a human/browser step. |

## 5. Screenshots — `public/screenshots/`

| File | Shows | Verified |
|---|---|---|
| `01-homepage.png` (1920×1080, 137 KB) | Tavern Lens homepage, leaderboard (empty — board not deployed yet), lookup form, gnokey commands | ✅ Viewed — clean, correct |
| `02-realm-lookup.png` (1920×1080, 137 KB) | Same page mid-lookup ("Checking…") | ⚠️ Caught mid-load: the Onyx RPC became unreachable while retaking it (see §6). Re-take after deploy, when the RPC is up. |

## 7. Demo video (re-recorded 2026-12-10, live testnet)

`demo-video.mp4` (62.48 s, 1920×1080, H.264 + AAC, 6.7 MB), narration
`narration.mp3` (62.46 s, Helio `avocado_v2:MAI_03` male voice, same as Long
Tail). Real Xvfb screen recording of the app in use
(`web/scripts/demo-record.cjs`, raw `/tmp/tavern-raw.mkv` 51.6 s), captions
burned in (`video/captions.ass`), every board shot labelled "LIVE ONYX
TESTNET" on screen. All shots are the live Onyx deployment: leaderboard
(Tavern Lens 5.0/5, 1 review), realm lookup (Tavern Quest Board, "Find my
lost lute"), gnoweb realm page + Actions tab (live render via a local mirror
of the live gnoweb pages — the VM's egress proxy to gnoweb is unreliable, so
the mirror keeps the recording stable; the content shown is the genuine live
render, fetched from Onyx at recording time). Terminal shots are stills of
verbatim `gno test` (7/7 pass, re-run 2026-12-10) and the real live `gnokey`
ReviewRealm transaction (TX `vmqxUxG588+puhYI9UU03c/Hbd/eC9Pzrx4bPsnalVo=`,
height 1758515, gas used 2,322,398). Verification: narration mean volume
−24.9 dB, max −4.2 dB (no clipping), zero silences ≥ 1 s; frame-checked at
5/15/28/40/52/60 s — narration matches visuals, captions match narration,
tx still and end card show the live tx / live repo + realm links. Build:
`video/build_video.sh`.

## 8. Testnet deployment (2026-12-10 — DONE)

- **Funding:** 300 GNOT claimed from the Onyx faucet (first claim went to
  the dSocial faucet by mistake — wrong chain `dev`; re-claimed on Onyx).
  Balance before deploy: 300,000,000 ugnot, account 7914, sequence 0.
- **Deploy:** `gnokey maketx addpkg -pkgpath gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens -gas-fee 1000000ugnot -gas-wanted 100000000 -chainid onyx-1 -remote 127.0.0.1:26658 tavernlens` — **OK, GAS USED 17,520,637, HEIGHT 1758494, TX HASH `HRkRzo4x/vrFF9HChx+8MhvqJPU9o0LqHUHGHLzMF80=`**.
- **Live realm:** `https://onyx.testnets.gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens` — renders the board ("No realms on the board yet" before seeding). Note: `gnokey query vm/qrender` / `vm/qeval` with a raw `--data` string returns "package not found" — a query-syntax quirk, not a deploy failure; the web app hex-encodes the data and gnoweb renders it. Verified via raw HTTP `abci_query` with hex data: `RealmCount` → `(1 int)`, `TopRealms` → `"1|...|Tavern Lens|tool|50|1"`, `AverageScore(1)` → `(50 int)`, Render shows the leaderboard Tavern Lens 5.0, 1 review.
- **Seed calls:** RegisterRealm(Tavern Lens itself, "tool") → id 1, TX `GH3GqX3DBpJtptROVbGP1UdhoDwJmJBK5H/Wu6YIKtI=`, height 1758514, gas 2,421,209, cost 1,120,200 ugnot. ReviewRealm(1, 5, "First review on the live board.") → 1 (new review), TX `vmqxUxG588+puhYI9UU03c/Hbd/eC9Pzrx4bPsnalVo=`, height 1758515, gas 2,322,398, cost 1,107,900 ugnot.
- **Web app:** `web/.env.local` set to `NEXT_PUBLIC_TAVERNLENS_PATH=gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens`; `npm run build` passes (5 routes); live on :3102 — `/api/registry` returns count 1, Tavern Lens avgX10 50, 1 review, source "live"; `/api/health` ok, chain onyx-1, block 1758536.
- **Balance after deploy + 2 calls:** 295,469,600 ugnot (~295.47 GNOT), sequence 3.

## 6. Known issues / not yet verified

- **Onyx RPC outage (2026-12-10 ~08:25 UTC onwards):** `rpc.onyx.testnets.gno.land:443` stopped responding (`curl` returns nothing) after working fine for ~30 minutes. `example.com` still loads, so this is the RPC endpoint, not the VM network. The app handles it honestly (502 + clear message). Re-check before recording the demo.
- **Testnet deployment: DONE 2026-12-10** (see §8). Faucet captcha was solved by a human on the Onyx faucet; 300 GNOT claimed. Deploy key `tavernlens`, address `g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r` (keybase `~/.config/gno`, passphrase in `~/.config/gno/tavernlens.pass`, mode 600; mnemonic not recorded anywhere).
- **Second blocker found and fixed — gnokey cannot reach the Onyx RPC directly from this VM.** `gnokey query` / `maketx` fail with `tls: first record does not look like a TLS handshake`: gnokey v1.8.0's tm2 client dials raw TCP and ignores `HTTPS_PROXY`, while this VM has no direct egress (direct TLS to the RPC fails; `rpc.onyx.testnets.gno.land` resolves to the egress middlebox). Fix: `tools/rpc-proxy.py`, a localhost plain-HTTP → Onyx RPC reverse proxy (uses the egress proxy via urllib). Run `python3 tools/rpc-proxy.py 127.0.0.1:26658` (note: 26657 is already taken by a leftover local `gnodev` devnet, chain `dev` — do NOT point gnokey at 26657, it is not Onyx), then use `-remote 127.0.0.1:26658`. Verified: `gnokey query auth/accounts/...` via the proxy returns `null` (unfunded, correct for Onyx), and `gnokey maketx addpkg -simulate only` reaches the chain and fails only with `account g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r does not exist` — i.e. the transport path is proven; funding is the only remaining blocker. Deploy command once funded (key password is in `~/.config/gno/tavernlens.pass`; pipe it twice to stdin with `-insecure-password-stdin`): `gnokey maketx addpkg -pkgpath gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens -pkgdir realm/tavernlens -gas-fee 1000000ugnot -gas-wanted 100000000 -chainid onyx-1 -remote 127.0.0.1:26658 tavernlens`. Then set `NEXT_PUBLIC_TAVERNLENS_PATH` and rebuild the web app.
- **Demo video: RE-RECORDED 2026-12-10** (`demo-video.mp4`, 62 s) — all board shots live Onyx testnet (see §7).
- **DoraHacks page fetch:** `browser.open` on `https://dorahacks.io/hackathon/gnome-tavern/detail` returned HTTP 405 to a text fetch. Rules/deadline/prizes were verified against three independent aggregators instead (DevGrants Daily, CompeteHub, DevConnect) — all agree. Re-verify on the DoraHacks page in a real browser before submitting.
- **Toolchain install quirk:** the binary `install.sh` ships binaries with GNOROOT baked to `/__w/gno/gno`, which does not exist on this VM — `gno fmt/test` fail. The working fix is building from source (documented in the README). Also, Go's build cache does not fit in `/tmp` (512 MB tmpfs) — set `GOCACHE`/`TMPDIR` under `$HOME`.
