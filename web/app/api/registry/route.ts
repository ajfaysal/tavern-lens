import { NextResponse } from "next/server";
import { TAVERNLENS_PATH, GNOWEB, parseTopRealms, qeval } from "@/lib/gno";

export async function GET() {
  try {
    const countRaw = await qeval(TAVERNLENS_PATH, "RealmCount()");
    const topRaw = await qeval(TAVERNLENS_PATH, "TopRealms(20)");
    return NextResponse.json({
      realmPath: TAVERNLENS_PATH,
      realmUrl: `${GNOWEB}/r/${TAVERNLENS_PATH.replace(/^gno\.land\/r\//, "")}`,
      count: Number(countRaw),
      entries: parseTopRealms(topRaw),
      source: "live",
    });
  } catch (e) {
    return NextResponse.json(
      {
        realmPath: TAVERNLENS_PATH,
        realmUrl: `${GNOWEB}/r/${TAVERNLENS_PATH.replace(/^gno\.land\/r\//, "")}`,
        count: 0,
        entries: [],
        source: "unavailable",
        error: String(e),
      },
      { status: 502 }
    );
  }
}
