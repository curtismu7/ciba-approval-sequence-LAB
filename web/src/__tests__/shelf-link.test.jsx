// The header's Shelf link (owner, 2026-12-03): TopMenu's shelf prop asks this lab's GET /api/shelf, which answers from SHELF_URL.
// The lab had neither the link nor the route, so the header had no way back to the Demo Shelf.
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "../App.jsx";

const INFO = { mode: "mock", source: "mock", simulated: true, realAvailable: false, version: "0.1.0" };
function stubFetch(shelf) {
  const fn = vi.fn(async (url) => {
    if (url === "/api/shelf") return { ok: true, status: 200, json: async () => shelf };
    if (url === "api/info") return { ok: true, status: 200, json: async () => INFO };
    return { ok: false, status: 404, json: async () => ({ error: "not_found" }) };
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

beforeEach(() => { window.localStorage.clear(); window.sessionStorage.clear(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.sessionStorage.clear(); });

describe("Shelf link in the header", () => {
  it("shows once in the bar and in the phone menu, opening the Demo Shelf from /api/shelf", async () => {
    stubFetch({ shelfUrl: "https://shelf.example:8443/demo-shelf" });
    render(<App />);
    const link = await screen.findByTestId("shelf-link");
    expect(link).toHaveAttribute("href", "https://shelf.example:8443/demo-shelf");
    expect(link).toHaveAttribute("target", "_blank");
    expect(within(screen.getByTestId("top-menu")).getAllByRole("link", { name: /Shelf/ })).toHaveLength(1);
    fireEvent.click(screen.getByTestId("menu-button"));
    expect(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Shelf" })).toHaveAttribute("href", "https://shelf.example:8443/demo-shelf");
  });

  it("without a shelf URL there is no link, never a broken one", async () => {
    const fn = stubFetch({ shelfUrl: null });
    render(<App />);
    await screen.findByTestId("top-menu");
    await vi.waitFor(() => expect(fn.mock.calls.some(([u]) => u === "/api/shelf")).toBe(true));
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByTestId("shelf-link")).toBeNull();
  });
});
