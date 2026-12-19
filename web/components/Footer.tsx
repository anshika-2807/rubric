import { Wordmark } from "./Logo";

export function Footer() {
  return (
    <footer className="rb-footer">
      <div className="rb-shell rb-row rb-between">
        <Wordmark />
        <span className="rb-label">Proof of ability · not claims of ability</span>
      </div>
    </footer>
  );
}
