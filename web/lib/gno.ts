// Live Gno.land Onyx testnet (chain onyx-1) query helpers.
// The testnet RPC speaks Tendermint JSON-RPC: abci_query with a quoted
// path ("vm/qrender" / "vm/qeval") and hex-encoded data. qrender takes
// "gno.land/<path>:" and returns the realm's Render markdown. qeval
// takes "gno.land/<path>.<expression>" and returns the Go-printed
// result, base64-encoded, one value per line.

export const GNO_RPC =
  process.env.GNO_RPC_URL || "https://rpc.onyx.testnets.gno.land:443";
export const GNOWEB =
  process.env.GNO_WEB_URL || "https://onyx.testnets.gno.land";
export const TAVERNLENS_PATH =
  process.env.NEXT_PUBLIC_TAVERNLENS_PATH ||
  "gno.land/r/dev/tavernlens";

export type RpcError = { error: string };

async function abciQuery(path: string, data: string): Promise<string> {
  const dataHex = Buffer.from(data, "utf8").toString("hex");
  const url = `${GNO_RPC}/abci_query?path=${encodeURIComponent(`"${path}"`)}&data=0x${dataHex}`;
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`testnet RPC ${res.status}`);
  const body = await res.json();
  const base = body?.result?.response?.ResponseBase;
  if (base?.Error) {
    const log: string = base.Log || "";
    const notFound = log.match(/package not found: [^\n]+/);
    throw new Error(notFound ? `package not found on testnet: ${notFound[0].replace("package not found: ", "")}` : "testnet query failed");
  }
  if (!base?.Data) throw new Error("testnet query returned no data");
  return Buffer.from(base.Data, "base64").toString("utf8");
}

/** Render markdown of any realm on the testnet, e.g. gno.land/r/demo/counter. */
export async function qrender(realmPath: string): Promise<string> {
  return abciQuery("vm/qrender", `gno.land/${realmPath.replace(/^gno\.land\//, "")}:`);
}

/**
 * Evaluate a read-only expression in a realm, e.g. qeval(path, "RealmCount()").
 * Returns the raw Go-printed value with the outer parens and quotes removed.
 */
export async function qeval(realmPath: string, expr: string): Promise<string> {
  const clean = realmPath.replace(/^gno\.land\//, "");
  const raw = await abciQuery("vm/qeval", `gno.land/${clean}.${expr}`);
  return unwrapGoValue(raw);
}

/** Turn a Go-printed value like ("a\nb") or (42) into its plain content. */
export function unwrapGoValue(raw: string): string {
  let s = raw.trim();
  if (s.startsWith("(") && s.endsWith(")")) s = s.slice(1, -1).trim();
  // Go prints values with a type suffix: ("..." string), (2 int).
  // Strip it, then unescape the quoted string (so literal \n becomes a
  // real newline) or return the bare literal.
  const typed = s.match(/^([\s\S]*)\s+([A-Za-z_][A-Za-z0-9_.\[\]*]*)$/);
  if (typed) {
    const inner = typed[1].trim();
    if (inner.startsWith('"') && inner.endsWith('"')) {
      try {
        return JSON.parse(inner);
      } catch {
        return inner.slice(1, -1);
      }
    }
    if (/^-?\d+$/.test(inner)) return inner;
  }
  if (s.startsWith('"') && s.endsWith('"')) {
    try {
      return JSON.parse(s);
    } catch {
      return s.slice(1, -1);
    }
  }
  return s;
}

export type RegistryEntry = {
  id: number;
  path: string;
  name: string;
  category: string;
  avgX10: number;
  reviews: number;
};

/** Parse TopRealms output: one "id|path|name|category|avgX10|reviews" line per realm. */
export function parseTopRealms(raw: string): RegistryEntry[] {
  if (!raw.trim()) return [];
  return raw
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const [id, path, name, category, avgX10, reviews] = line.split("|");
      return {
        id: Number(id),
        path,
        name,
        category,
        avgX10: Number(avgX10),
        reviews: Number(reviews),
      };
    });
}

export function formatAvg(avgX10: number): string {
  return `${Math.floor(avgX10 / 10)}.${avgX10 % 10}`;
}
