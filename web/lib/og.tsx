import "server-only";
// Shared renderer for link-preview images (the card LinkedIn / WhatsApp / Slack
// show when someone pastes a link). Drawn with the brand tokens, as a PNG.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (f: string) => readFile(join(process.cwd(), "assets", f));
const fontsP = Promise.all([font("Newsreader.ttf"), font("Inter.ttf"), font("JetBrainsMono.ttf")]);

const C = { paper: "#f6f3ec", ink: "#14120f", muted: "#6b655c", line: "#d9d3c7", accent: "#fa6519", accentInk: "#b8460c" };

export async function ogCard({ kicker, title, subtitle, chips = [], footer }: {
  kicker: string; title: string; subtitle?: string | null; chips?: string[]; footer: string;
}) {
  const [newsreader, inter, mono] = await fontsP;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.paper, padding: 64, fontFamily: "Inter", color: C.ink }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 40 }}>rubrik<span style={{ color: C.accent }}>.</span></div>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, letterSpacing: 3, color: C.accentInk }}>{kicker.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 56, flexGrow: 1 }}>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: title.length > 22 ? 76 : 96, lineHeight: 1.02, letterSpacing: -2 }}>{title}</div>
          {subtitle && <div style={{ display: "flex", fontSize: 30, color: C.muted, marginTop: 18 }}>{subtitle}</div>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 36 }}>
            {chips.slice(0, 4).map((c) => (
              <div key={c} style={{ display: "flex", alignItems: "center", gap: 10, background: C.ink, color: C.paper, padding: "10px 18px", fontFamily: "Mono", fontSize: 20, boxShadow: `5px 5px 0 ${C.accent}` }}>
                <div style={{ width: 10, height: 10, borderRadius: 10, background: C.accent }} />{c}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${C.line}`, paddingTop: 22, fontFamily: "Mono", fontSize: 18, color: C.muted }}>
          <span>{footer}</span><span>PROOF, NOT CLAIMS</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Newsreader", data: newsreader, weight: 500 },
        { name: "Inter", data: inter, weight: 500 },
        { name: "Mono", data: mono, weight: 500 },
      ],
    },
  );
}
