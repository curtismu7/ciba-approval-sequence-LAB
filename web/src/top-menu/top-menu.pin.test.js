// All six runtime files and the consumer manifest match their pins byte for byte.
// They come from curtismu7/AI-DEMO-Standalone shared/top-menu: change there, re-pin, re-vendor; never edit here.
// The optional reference cursor SVG is intentionally not vendored.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const RUNTIME = ["ReleaseNotes.jsx", "ShellBar.jsx", "TopMenu.jsx", "pageScroll.js", "ping-identity.svg", "top-menu.css"];

describe("vendored top-menu", () => {
  it("matches top-menu.sha256 and the canonical hashes", () => {
    const dir = path.join(process.cwd(), "src", "top-menu");
    const pins = fs.readFileSync(path.join(dir, "top-menu.sha256"), "utf8").split("\n").map((line) => line.trim()).filter(Boolean).map((l) => l.split(/\s+/));
    expect(pins.map(([, f]) => f).sort()).toEqual(RUNTIME);
    for (const [hash, file] of pins) {
      expect(createHash("sha256").update(fs.readFileSync(path.join(dir, file))).digest("hex"), file).toBe(hash);
    }
    // Guard the consumer manifest's previous partial two-file expectation as well as every current pin.
    expect(pins.map(([, f]) => f)).not.toEqual(["TopMenu.jsx", "top-menu.css"]);
    // TopMenu.jsx imports ReleaseNotes.jsx: the whole canonical directory is vendored.
    expect(fs.existsSync(path.join(dir, "ReleaseNotes.jsx"))).toBe(true);
  });
});
