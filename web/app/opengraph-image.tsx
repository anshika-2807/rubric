import { ogCard, OG_SIZE } from "@/lib/og";
export const alt = "rubrik. — verified skills, proven by real work";
export const size = OG_SIZE;
export const contentType = "image/png";
export default function Image() {
  return ogCard({ kicker: "Skill verification", title: "Show the work. Get verified.", subtitle: "Real tasks, public rubrics, every score backed by evidence.", chips: ["Problem Framing", "Visual Layout"], footer: "RUBRIK · FOR STUDENTS" });
}
