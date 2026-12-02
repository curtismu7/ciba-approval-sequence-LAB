// The vendored shared/json files (JsonPane.jsx, JsonPane.css) match their pin files byte for byte, and the pins equal the
// canonical hashes. They come from curtismu7/AI-DEMO-Standalone shared/json: change them there, re-pin, re-vendor; never
// edit them here. JsonPane is THE standard JSON pane (rule 24) and carries the rule 24b JWT decoding.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const CANON = { "JsonPane.jsx": "23b77832335718e30b6f62322f520ac6ada3d84be703316fa805b72bede4b48b", "JsonPane.css": "2ddd05f38fb74706727cafca3b0229dd29879beace0052e8b9a686e8862918f3" };

describe("vendored JsonPane", () => {
  it("matches JsonPane.sha256 and JsonPane.css.sha256, and the canonical hashes", () => {
    const dir = path.join(process.cwd(), "src", "components");
    for (const [file, pinFile] of [["JsonPane.jsx", "JsonPane.sha256"], ["JsonPane.css", "JsonPane.css.sha256"]]) {
      const [hash, name] = fs.readFileSync(path.join(dir, pinFile), "utf8").trim().split(/\s+/);
      // Canonical JsonPane.jsx pins include its source path; the adjacent CSS pin uses only its name.
      expect(name === undefined || path.basename(name), pinFile).toBe(file);
      const actual = createHash("sha256").update(fs.readFileSync(path.join(dir, file))).digest("hex");
      expect(actual, file).toBe(hash);
      expect(actual, `${file} vs canonical`).toBe(CANON[file]);
    }
  });
});
