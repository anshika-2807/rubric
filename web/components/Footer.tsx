import Link from "next/link";
import { Wordmark } from "./Logo";

export function Footer() {
  return (
    <footer className="rb-footer">
      <div className="rb-shell rb-row rb-between">
        <Wordmark />
        <span className="rb-row" style={{ gap: 20 }}>
          <Link href="/methodology" className="rb-label" style={{ textDecoration: "none" }}>Methodology</Link>
          <span className="rb-label">Proof of ability · not claims of ability</span>
        </span>
      </div>
    </footer>
  );
}
