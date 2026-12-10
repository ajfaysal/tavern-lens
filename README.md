# 🍻 Tavern Lens — Gno Realm Due-Diligence Board

**Gnome Tavern Hackathon (Gno.land, DoraHacks) — deadline 18 Dec 2026, 01:00 UTC**

A community due-diligence board for Gno.land realms. Anyone can register a
realm, anyone can review it 1–5, and the board shows the top-rated realms —
so you can see what the tavern thinks before you trust a realm with your GNOT.

- **Realm (on-chain, Gno):** `realm/tavernlens/` — `RegisterRealm`,
  `ReviewRealm`, `GetRealm`, `AverageScore`, `TopRealms`, `RealmCount`, `Render`.
  7 unit tests, all passing (`gno test`, Gno v1.8.0).
- **Web app (Next.js):** `web/` — leaderboard read live from the testnet,
  a "check any realm" lookup that reads a realm's live Render page from the
  Onyx testnet, and the exact `gnokey` commands to write to the board.
- **Testnet:** Gno.land Onyx (`onyx-1`), RPC `https://rpc.onyx.testnets.gno.land:443`,
  web `https://onyx.testnets.gno.land`.

## Status

| Piece | Status |
|---|---|
| Gno realm + tests | ✅ Done, 7/7 tests pass, `gno lint` clean, verified end-to-end on a local devnet (register + review transactions, Render page updated) |
| Web app | ✅ Done, production build passes, 5 routes; health + lookup verified live against the Onyx testnet (see `docs/TEST_RESULTS.md`) |
| Screenshots | ✅ 5 real screenshots in `public/screenshots/` (re-taken 2026-12-10: populated leaderboard, live testnet lookup, gnoweb realm + Actions pages) |
| Demo video | ✅ Recorded 2026-12-10 — `demo-video.mp4` (64 s, 1920×1080, H.264 + AAC, Helio male voice) + `narration.mp3`. Board shots are local devnet, lookup is live Onyx testnet — labelled on screen. See `DEMO_SCRIPT.md`. |
| Testnet deployment | ⏳ **Not deployed yet** — needs a funded Onyx testnet key (faucet) + ~35–50 GNOT; see "Deploy to testnet" below |
| DoraHacks submission | ⏳ Not submitted — do not submit until the realm is deployed |

## How it works

```
Anyone --RegisterRealm(path, name, category)--> TavernLens realm (on-chain)
Anyone --ReviewRealm(id, score 1-5, comment)--> TavernLens realm (on-chain)
Web app --qeval TopRealms() / qrender---------> Onyx testnet RPC (read-only)
```

- Scores are stored as score×10 (4.5 = 45), so no floating point is needed.
- One review per address per realm; reviewing again updates the earlier
  review instead of adding a second one.
- Invalid input never panics: `RegisterRealm` returns 0 for a bad path, bad
  name, bad category or a duplicate path; `ReviewRealm` returns 1 (new),
  0 (updated) or -1 (invalid).

## Run the web app

```bash
cd web
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (verified passing)
npm start       # production server
```

No API key is needed. Optional environment (see `.env.example`):

```bash
GNO_RPC_URL=https://rpc.onyx.testnets.gno.land:443
GNO_WEB_URL=https://onyx.testnets.gno.land
NEXT_PUBLIC_TAVERNLENS_PATH=gno.land/r/<your-address>/tavernlens
```

## Test the realm (Gno toolchain v1.8.0)

```bash
# install the toolchain from source (binary install has a broken GNOROOT)
curl -fsSL https://go.dev/dl/go1.23.0.linux-amd64.tar.gz -o /tmp/go.tgz
tar -C $HOME -xzf /tmp/go.tgz && mv $HOME/go $HOME/go-dist
git clone --depth 1 --branch v1.8.0 https://github.com/gnolang/gno.git ~/gno-src
export PATH="$HOME/go-dist/bin:$PATH" GOCACHE="$HOME/.cache/go-build" TMPDIR="$HOME/.cache/tmp" GOPATH="$HOME/go"
cd ~/gno-src && make install   # installs gno, gnokey, gnodev into $HOME/go/bin

# run the tests (must run from a copy inside the gno source tree)
cp -r realm/tavernlens ~/gno-src/examples/gno.land/r/tavernlens
cd ~/gno-src/examples/gno.land/r/tavernlens
gno fmt ./... && gno lint ./... && gno test -v .
```

## Try it on a local devnet

```bash
cd ~/gno-src/examples/gno.land/r/tavernlens
gnodev .                      # http://localhost:8888/r/dev/tavernlens
# in another terminal, with a local key (devnet only, never mainnet):
gnokey add dev --nobackup     # then restart gnodev so it funds the key
gnokey maketx call --pkgpath "gno.land/r/dev/tavernlens" --func RegisterRealm \
  --args "gno.land/r/demo/counter" --args "Counter" --args "tool" \
  --gas-fee 10000000ugnot --gas-wanted 10000000 --chainid dev \
  --remote 127.0.0.1:26657 --broadcast dev
```

## Deploy to testnet (Onyx, chain `onyx-1`)

Do this from your own machine, with your own key. The realm is immutable,
so a new version is a new path.

```bash
export PATH="$HOME/go-dist/bin:$HOME/go/bin:$PATH" GNOROOT="$HOME/gno-src"
# 1. Get test GNOT: https://faucet.gno.land (pick Onyx). The deploy key
#    needs at least ~50 GNOT: a RegisterRealm call alone used ~10,000,000
#    ugnot of gas-wanted on the local devnet, and a package deploy is bigger.
# 2. Point the module at your address:
sed -i 's|gno.land/r/dev/tavernlens|gno.land/r/<your-g1-address>/tavernlens|' realm/tavernlens/gnomod.toml
# 3. Re-run the tests, then deploy:
gnokey maketx addpkg \
  -pkgpath "gno.land/r/<your-g1-address>/tavernlens" \
  -pkgdir realm/tavernlens \
  -gas-fee 1000000ugnot -gas-wanted 100000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  <your-key-name>
# 4. Browse it: https://onyx.testnets.gno.land/r/<your-g1-address>/tavernlens
# 5. Set NEXT_PUBLIC_TAVERNLENS_PATH to that path and rebuild the web app.
```

**Known testnet quirk (seen 2026-12-10):** the Onyx RPC was reachable and
fast for hours, then unreachable for a stretch (`curl` returned nothing).
The web app reports that honestly instead of inventing data. If the RPC is
down, retry — the realm and the app do not depend on it being up to build.

**VM quirk — gnokey cannot reach the Onyx RPC directly (seen 2026-12-10):**
`gnokey query` / `maketx` against `https://rpc.onyx.testnets.gno.land:443`
fail with `tls: first record does not look like a TLS handshake`, because
gnokey v1.8.0's RPC client dials raw TCP and ignores `HTTPS_PROXY`, and
this VM has no direct internet egress. Workaround: run the local reverse
proxy `python3 tools/rpc-proxy.py 127.0.0.1:26658` and use
`-remote 127.0.0.1:26658` instead (do not use 26657 — a leftover local
`gnodev` devnet already listens there). The faucet itself also needs a
human: it requires solving an hCaptcha in the browser; a direct API call
without a captcha token returns `invalid captcha request`.

## Hackathon

- **Event:** Gnome Tavern Hackathon, Gno.land — https://dorahacks.io/hackathon/gnome-tavern/detail
- **Deadline:** 18 Dec 2026, 01:00 UTC · **Judging:** 18–21 Dec · **Winners + KYC:** 21–22 Dec · **Payout:** 23–24 Dec
- **Prizes (paid in GNOT):** $10,000 upfront across 16 winners — 1st $2,000,
  2nd $1,000, 14× $500 Builder Awards. A further $30,000 in retention prizes
  is conditional (mainnet, monthly releases, users/transactions) — **not
  counted on**.
- **Judging:** Technical quality 40%, user appeal 20%, creativity 20%,
  documentation/demo 20%. Submission only — no interview, no live call.
- **Submission needs:** live testnet deployment link, public repo, README,
  demo video.

## Author

MD Faysal Howlader — GitHub [@ajfaysal](https://github.com/ajfaysal) ·
X [@0xFaysalAI](https://x.com/0xFaysalAI) · Superteam
[DevFaysal](https://superteam.fun/earn/t/DevFaysal)
