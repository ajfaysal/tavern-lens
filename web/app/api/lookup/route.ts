import { NextRequest, NextResponse } from "next/server";
import { GNOWEB, qrender } from "@/lib/gno";

export async function GET(req: NextRequest) {
  const path = (req.nextUrl.searchParams.get("path") || "").trim();
  if (!path) {
    return NextResponse.json({ error: "missing ?path=gno.land/r/..." }, { status: 400 });
  }
  if (!/^gno\.land\/r\/[A-Za-z0-9_\/.-]+$/.test(path)) {
    return NextResponse.json({ error: "path must look like gno.land/r/<address>/<realm>" }, { status: 400 });
  }
  try {
    const markdown = await qrender(path);
    const short = path.replace(/^gno\.land\/r\//, "");
    return NextResponse.json({
      path,
      gnowebUrl: `${GNOWEB}/r/${short}`,
      sourceUrl: `${GNOWEB}/r/${short}$source`,
      markdown,
      source: "live",
    });
  } catch (e) {
    return NextResponse.json({ path, error: String(e), source: "unavailable" }, { status: 502 });
  }
}
