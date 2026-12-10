"use client";
import { useEffect, useState } from "react";

type Entry = { id: number; path: string; name: string; category: string; avgX10: number; reviews: number };
type Registry = { realmPath: string; realmUrl: string; count: number; entries: Entry[]; source: string; error?: string };
type Lookup = { path: string; gnowebUrl: string; sourceUrl: string; markdown: string } | { error: string };

function avg(v: number) {
  return `${Math.floor(v / 10)}.${v % 10}`;
}

export default function Home() {
  const [registry, setRegistry] = useState<Registry | null>(null);
  const [registryError, setRegistryError] = useState("");
  const [blockHeight, setBlockHeight] = useState<string>("");
  const [lookupPath, setLookupPath] = useState("gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    fetch("/api/registry")
      .then((r) => r.json())
      .then((d) => (d.error ? setRegistryError(d.error) : setRegistry(d)))
      .catch((e) => setRegistryError(String(e)));
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setBlockHeight(d.latestBlockHeight || ""))
      .catch(() => undefined);
  }, []);

  async function doLookup() {
    setLookupLoading(true);
    setLookupError("");
    setLookup(null);
    try {
      const r = await fetch(`/api/lookup?path=${encodeURIComponent(lookupPath)}`);
      const d = await r.json();
      if (!r.ok) setLookupError(d.error || "lookup failed");
      else setLookup(d);
    } catch (e) {
      setLookupError(String(e));
    }
    setLookupLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#0f0d0a] text-amber-50">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <header>
          <p className="text-sm font-semibold tracking-widest text-amber-400">GNOME TAVERN HACKATHON · GNO.LAND TESTNET</p>
          <h1 className="mt-2 text-4xl font-bold">🍻 Tavern Lens</h1>
          <p className="mt-3 text-lg text-amber-100/80">
            A due-diligence board for Gno.land realms. Register a realm, review it 1–5, and see what the
            tavern thinks before you trust it with your GNOT.
          </p>
          <p className="mt-2 text-sm text-amber-100/60">
            Testnet: Onyx (onyx-1)
            {blockHeight ? ` · latest block ${blockHeight}` : ""} · All board data below is read live
            from the chain — nothing is invented here.
          </p>
        </header>

        <section className="mt-10 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <h2 className="text-xl font-semibold">Leaderboard — live from the realm</h2>
          {registryError && (
            <p className="mt-3 text-sm text-red-300">
              The board realm is not deployed yet on this testnet path ({registryError}). The realm code
              is in this repo under <code>realm/tavernlens/</code> — deploy it and set
              NEXT_PUBLIC_TAVERNLENS_PATH to its path.
            </p>
          )}
          {registry && registry.entries.length === 0 && (
            <p className="mt-3 text-sm text-amber-100/70">
              The board is live but empty — no realms registered yet. Be the first to register one from
              the realm&apos;s Actions tab on{" "}
              <a className="underline" href={registry.realmUrl} target="_blank" rel="noreferrer">
                gnoweb
              </a>
              .
            </p>
          )}
          {registry && registry.entries.length > 0 && (
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-amber-400/20 text-amber-100/60">
                  <th className="py-2">#</th><th>Realm</th><th>Category</th><th>Avg</th><th>Reviews</th>
                </tr>
              </thead>
              <tbody>
                {registry.entries.map((e, i) => (
                  <tr key={e.id} className="border-b border-amber-400/10">
                    <td className="py-2">{i + 1}</td>
                    <td className="py-2 font-medium">{e.name}<br /><span className="text-xs text-amber-100/50">{e.path}</span></td>
                    <td className="py-2">{e.category}</td>
                    <td className="py-2">{avg(e.avgX10)} / 5</td>
                    <td className="py-2">{e.reviews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {registry && (
            <p className="mt-3 text-xs text-amber-100/50">
              {registry.count} realm(s) on the board ·{" "}
              <a className="underline" href={registry.realmUrl} target="_blank" rel="noreferrer">
                View the realm on gnoweb
              </a>
            </p>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <h2 className="text-xl font-semibold">Check any realm on the testnet</h2>
          <p className="mt-1 text-sm text-amber-100/70">
            Paste a realm path — Tavern Lens reads its live Render page straight from the Onyx testnet.
          </p>
          <div className="mt-4 flex gap-2">
            <input
              className="min-w-0 flex-1 rounded-lg border border-amber-400/30 bg-black/40 px-3 py-2 text-sm text-amber-50"
              value={lookupPath}
              onChange={(e) => setLookupPath(e.target.value)}
              placeholder="gno.land/r/<address>/<realm>"
            />
            <button onClick={doLookup} disabled={lookupLoading} className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">
              {lookupLoading ? "Checking…" : "Check realm"}
            </button>
          </div>
          {lookupError && <p className="mt-3 text-sm text-red-300">{lookupError}</p>}
          {lookup && "markdown" in lookup && (
            <div className="mt-4">
              <p className="text-sm">
                <a className="underline" href={lookup.gnowebUrl} target="_blank" rel="noreferrer">Open on gnoweb</a>
                {" · "}
                <a className="underline" href={lookup.sourceUrl} target="_blank" rel="noreferrer">Source</a>
              </p>
              <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-black/50 p-4 text-xs leading-relaxed text-amber-100/90">
                {lookup.markdown}
              </pre>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <h2 className="text-xl font-semibold">Use the board from the command line</h2>
          <p className="mt-1 text-sm text-amber-100/70">
            The realm is the source of truth — the web app only reads it. Write to it with gnokey
            (testnet, chain onyx-1, faucet at faucet.gno.land):
          </p>
          <pre className="mt-3 overflow-auto rounded-lg bg-black/50 p-4 text-xs leading-relaxed text-amber-100/90">
{`# register a realm (returns its id, 0 = invalid / already listed)
gnokey maketx call --pkgpath "${registry?.realmPath || "gno.land/r/<your-address>/tavernlens"}" \\
  --func RegisterRealm --args "gno.land/r/demo/counter" --args "Counter" --args "tool" \\
  --gas-fee 10000000ugnot --gas-wanted 10000000 --chainid onyx-1 \\
  --remote https://rpc.onyx.testnets.gno.land:443 --broadcast <your-key>

# review it 1-5 (1 = new review, 0 = updated, -1 = invalid)
gnokey maketx call --pkgpath "${registry?.realmPath || "gno.land/r/<your-address>/tavernlens"}" \\
  --func ReviewRealm --args "1" --args "5" --args "Simple and works." \\
  --gas-fee 10000000ugnot --gas-wanted 10000000 --chainid onyx-1 \\
  --remote https://rpc.onyx.testnets.gno.land:443 --broadcast <your-key>`}
          </pre>
        </section>

        <footer className="mt-10 text-xs text-amber-100/50">
          Built for the Gnome Tavern Hackathon (DoraHacks, deadline 18 Dec 2026). Realm: TavernLens ·
          Author: MD Faysal Howlader (@0xFaysalAI) · GitHub: github.com/ajfaysal · Data: Gno.land Onyx
          testnet, live — never invented.
        </footer>
      </div>
    </main>
  );
}
