import { NextResponse } from "next/server";
import { GNO_RPC } from "@/lib/gno";

export async function GET() {
  try {
    const res = await fetch(`${GNO_RPC}/status`, { next: { revalidate: 0 } });
    if (!res.ok) return NextResponse.json({ status: "error", rpc: "unreachable" }, { status: 502 });
    const body = await res.json();
    const info = body?.result?.node_info;
    return NextResponse.json({
      status: "ok",
      chain: "onyx-1",
      network: info?.network || "onyx-1",
      latestBlockHeight: body?.result?.sync_info?.latest_block_height || null,
      rpc: GNO_RPC,
    });
  } catch (e) {
    return NextResponse.json({ status: "error", message: String(e) }, { status: 502 });
  }
}
