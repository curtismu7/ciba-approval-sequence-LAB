// App tests: the shell behaviours the rules require — the Real-or-mock modal (rule 2, amended 2026-11-28; it replaced the simulation banner) and the
// Mock/Real toggle (rule 19: POST /api/mode with exactly { source }, 409 surfaced, Real disabled
// with a how-to tooltip when realAvailable=false, data reload on success).
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App, { MODE_LINES } from "../App.jsx";
import { AIRLINE } from "../../../server/src/brand/airlineBrand.js";

// FlowTab fetches the 71-message diagram; jsdom fetch is stubbed per test.
function stubFetch(routes) {
  const calls = [];
  const fn = vi.fn(async (url, init = {}) => {
    const method = init.method || "GET";
    calls.push({ path: url, method, init });
    const r = routes[`${method} ${url}`];
    if (!r) return { ok: false, status: 404, json: async () => ({ error: "not_found" }) };
    const out = typeof r === "function" ? r(init.body ? JSON.parse(init.body) : undefined) : r;
    return out.status
      ? { ok: out.status < 400, status: out.status, json: async () => out.body }
      : { ok: true, status: 200, json: async () => out };
  });
  vi.stubGlobal("fetch", fn);
  return calls;
}

const INFO = { mode: "mock", source: "mock", simulated: true, realAvailable: false, version: "0.1.0" };
const DIAGRAM = { schema: "ciba-approval-sequence/1", source: "sequenceDiagram\n", participants: {}, bands: 3, messages: 71, payloads: [], steps: [] };

beforeEach(() => { window.localStorage.clear(); window.sessionStorage.clear(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.sessionStorage.clear(); });

describe("Real-or-mock modal (rule 2)", () => {
  it("opens on MOCK with what is simulated, and there is no banner", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    const modal = await screen.findByTestId("mode-modal");
    await waitFor(() => expect(modal.textContent).toMatch(/mock tokens/i));
    expect(modal).toHaveAttribute("data-mode", "mock");
    expect(modal.textContent).toMatch(/MOCK/);
    expect(modal.textContent).toMatch(/Simulated:/);
    expect(modal.textContent).toMatch(/mock approval service and a mock flight API/i);
    expect(modal.textContent).toMatch(/No real identity provider, gateway or API is called/);
    expect(modal.textContent).toMatch(/model, not live traffic/);
    expect(screen.queryByTestId("banner")).toBeNull();
    expect(document.querySelector(".banner")).toBeNull();
  });

  it("Got it closes it and a remount in the same session does not bring it back", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    const first = render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    expect(screen.queryByTestId("mode-modal")).toBeNull();
    first.unmount();
    render(<App />);
    await screen.findByTestId("mode-mock");
    expect(screen.queryByTestId("mode-modal")).toBeNull();
  });

  it("Real mode from /api/info shows REAL and says nothing real is called and the sequence is still modelled", async () => {
    stubFetch({ "GET api/info": { ...INFO, source: "real", mode: "real", realAvailable: true }, "GET api/diagram": DIAGRAM });
    render(<App />);
    await waitFor(() => expect(screen.getByTestId("mode-modal")).toHaveAttribute("data-mode", "real"));
    const modal = screen.getByTestId("mode-modal");
    expect(modal.textContent).toMatch(/REAL/);
    expect(modal.textContent).toMatch(/holds Real-mode settings, but nothing is wired to them yet/);
    expect(modal.textContent).toMatch(/no real identity provider, gateway or API is called/);
    expect(modal.textContent).toMatch(/still the modelled sequence with its example wire data/);
    expect(modal.textContent).toMatch(/model, not live traffic/);
  });

  it("Real-on-load race: holds /api/info and shows nothing (never a wrong MOCK), then REAL once it answers", async () => {
    let release;
    const gate = new Promise((r) => { release = r; });
    stubFetch({
      "GET api/info": async () => { await gate; return { ...INFO, source: "real", mode: "real", realAvailable: true }; },
      "GET api/diagram": DIAGRAM,
    });
    render(<App />);
    await screen.findByTestId("mode-mock");
    await new Promise((r) => setTimeout(r, 100));
    expect(screen.queryByTestId("mode-modal")).toBeNull();
    release();
    await waitFor(() => expect(screen.getByTestId("mode-modal")).toHaveAttribute("data-mode", "real"));
  });

  it("when /api/info failed there is no modal (the page's own error says what failed)", async () => {
    stubFetch({ "GET api/diagram": DIAGRAM }); // api/info answers 404: the load failed
    render(<App />);
    await screen.findByRole("alert");
    await new Promise((r) => setTimeout(r, 100));
    expect(screen.queryByTestId("mode-modal")).toBeNull();
  });

  it("each state has its own non-empty line, and every one says the lifelines are a model", () => {
    for (const k of ["mock", "real"]) { expect(MODE_LINES[k].length).toBeGreaterThan(40); expect(MODE_LINES[k]).toMatch(/model, not live traffic/); }
  });
});

describe("the story brand", () => {
  it("shows the cast brand the server picked (AIRLINE.name by default) and no brand while it is unknown", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM, "GET api/talk-track": { talk: [], cast: { castBrand: AIRLINE.name } } });
    render(<App />);
    expect((await screen.findByTestId("cast-brand")).textContent).toBe(AIRLINE.name);
  });

  it("shows no brand chip when the talk track cannot be loaded", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    await screen.findByTestId("mode-modal");
    expect(screen.queryByTestId("cast-brand")).toBeNull();
  });
});

describe("final-UI shell", () => {
  it("groups theme and text size in one View menu and preserves theme selection", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    await userEvent.click(await screen.findByTestId("view-menu"));
    expect(screen.queryByTestId("theme-select")).toBeNull();
    expect(screen.queryByTestId("font-select")).toBeNull();
    await userEvent.click(screen.getByTestId("view-theme-dark"));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(window.localStorage.getItem("cibalab.theme")).toBe("dark");
    await userEvent.click(screen.getByTestId("view-font-L"));
    expect(window.localStorage.getItem("cibalab.font")).toBe("L");
    expect(screen.getByTestId("view-font-L")).toHaveAttribute("aria-pressed", "true");
  });

  it("renders both hash-linked sections in the shared nav slot and updates aria-current", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM, "GET api/talk-track": { talk: [], cast: {} } });
    render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    const nav = document.querySelector(".top-menu > .top-menu__row > .shell-bar__nav");
    expect(nav).not.toBeNull();
    const talk = nav.querySelector('a[href="#talk"]');
    await userEvent.click(talk);
    expect(talk).toHaveAttribute("aria-current", "page");
    expect(window.location.hash).toBe("#talk");
    expect(screen.queryByTestId("talk-track-list")).not.toBeNull();
  });

  it("keeps Help accessible through the shared documentation control", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    const help = await screen.findByTestId("help-link");
    expect(help).toHaveAttribute("href", "https://github.com/curtismu7/ciba-approval-sequence-LAB#readme");
  });

  it("compact navigation selects the section and dismisses its sheet", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM, "GET api/talk-track": { talk: [], cast: {} } });
    render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    await userEvent.click(screen.getByTestId("menu-button"));
    const sheet = screen.getByTestId("menu-sheet");
    await userEvent.click(sheet.querySelector('a[href="#talk"]'));
    expect(window.location.hash).toBe("#talk");
    expect(screen.queryByTestId("menu-sheet")).toBeNull();
    expect(screen.getByTestId("menu-button")).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps Postman in the app-owned compact tools", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    await userEvent.click(screen.getByTestId("menu-button"));
    const postman = screen.getByTestId("menu-sheet").querySelector(".app-postman");
    expect(postman).toHaveTextContent("Postman");
    expect(postman.closest('.sheet > .shell-bar__nav')).not.toBeNull();
    expect(postman).toHaveClass("hide-sm");
  });

  it("keeps the direct desktop row free of the compact Postman child", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    await screen.findByTestId("postman-download");
    const direct = document.querySelector(".top-menu > .top-menu__row > .shell-bar__nav");
    expect(direct.querySelector(":scope > .app-postman").classList.contains("hide-sm")).toBe(true);
  });

  it("retains accessible names for icon-only direct squeeze tools", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    await screen.findByTestId("postman-download");
    for (const [testId, name] of [["presenter", "Present"], ["talk-track-toggle", "Talk track"], ["postman-download", "Postman"], ["reset", "Reset"]]) {
      expect(screen.getByTestId(testId)).toHaveAccessibleName(name);
    }
    await userEvent.click(screen.getByTestId("presenter"));
    await waitFor(() => expect(screen.getByTestId("presenter")).toHaveAccessibleName("Exit present"));
  });

  it("shows reset failures visibly and in the polite status region", async () => {
    stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM, "POST api/reset": { status: 500, body: {} } });
    render(<App />);
    await userEvent.click(await screen.findByTestId("mode-modal-ok"));
    await userEvent.click(await screen.findByTestId("reset"));
    const note = await screen.findByTestId("operation-notice");
    expect(note).toHaveTextContent("Reset failed on the server.");
    expect(note).toHaveAttribute("role", "status");
    expect(note).not.toHaveClass("sr-only");
  });
});

describe("Mock/Real toggle (rule 19)", () => {
  it("calls POST /api/mode with exactly { source } and reloads the data after the switch", async () => {
    let source = "mock";
    const calls = stubFetch({
      "GET api/info": () => ({ mode: source, source, simulated: true, realAvailable: true, version: "0.1.0" }),
      "GET api/diagram": DIAGRAM,
      "POST api/mode": (b) => {
        expect(b).toEqual({ source: "real" }); // exactly { source }
        source = b.source;
        return { source };
      },
    });
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    render(<App />);
    const toggle = await screen.findByTestId("mode-mock");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "true"));
    await userEvent.click(screen.getByTestId("mode-real"));
    await waitFor(() => expect(calls.some((c) => c.path === "api/mode" && c.method === "POST")).toBe(true));
    await waitFor(() => expect(reload).toHaveBeenCalled());
  });

  it("a 409 from POST /api/mode (Real lost its configuration between load and switch) surfaces the server's detail and the badge stays Mock", async () => {
    stubFetch({
      "GET api/info": { ...INFO, realAvailable: true },
      "GET api/diagram": DIAGRAM,
      "POST api/mode": { status: 409, body: { error: "real_not_configured", detail: "Real mode needs REAL_CIBA_ENV_ID (owner-run). Mock keeps working." } },
    });
    render(<App />);
    const toggle = await screen.findByTestId("mode-mock");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "true"));
    await userEvent.click(screen.getByTestId("mode-real"));
    await waitFor(() => expect(screen.getByText(/REAL_CIBA_ENV_ID/)).toBeTruthy());
    expect(screen.getByTestId("mode-badge").textContent).toBe("Mock");
  });

  it("when realAvailable is false the Real option is disabled, carries the how-to tooltip, and switching never reaches the server", async () => {
    const calls = stubFetch({ "GET api/info": INFO, "GET api/diagram": DIAGRAM });
    render(<App />);
    const toggle = await screen.findByTestId("mode-mock");
    const real = await screen.findByTestId("mode-real");
    await waitFor(() => expect(real).toHaveAttribute("aria-disabled", "true"));
    expect(real.title).toMatch(/REAL_CIBA_ENV_ID/);
    await userEvent.click(real);
    expect(calls.some((c) => c.path === "api/mode")).toBe(false);
  });
});
