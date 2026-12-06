import { useCallback, useEffect, useState } from "react";
import FlowTab from "./components/FlowTab.jsx";
import TalkTrack from "./components/TalkTrack.jsx";
import TopMenu, { applyFontSize } from "./top-menu/TopMenu";
import ModeModal from "./mode-modal/ModeModal.jsx";
import { getInfo, getTalkTrack, resetLab, setMode } from "./api";
import { TALK } from "./talkTrack";

export const TABS = [
  { id: "flow", label: "Sequence diagram" },
  { id: "talk", label: "Talk track" },
];

// The Real-or-mock modal (shared mode-modal) replaces the old simulation banner. While /api/info has not answered (or failed) the modal shows nothing
// (mode null): the page's own error says what failed. Real here only means the server holds Real-mode settings: nothing is wired to them yet (server/src/config.js),
// and the netguard refuses every outbound call, so the REAL line says that nothing real is called.
const MODEL = "The ten lifelines are a model, not live traffic.";
export const MODE_LINES = {
  mock: `Simulated: mock tokens (teaching values only), a mock approval service and a mock flight API. No real identity provider, gateway or API is called. ${MODEL}`,
  real: `This server holds Real-mode settings, but nothing is wired to them yet: no real identity provider, gateway or API is called, and everything shown is still the modelled sequence with its example wire data. ${MODEL}`,
};

const THEMES = ["auto", "light", "dark"];
const POSTMAN = { repo: "curtismu7/ciba-approval-sequence-LAB", slug: "ciba-approval-sequence-lab" };
const downloadPostman = async () => {
  const base = `https://raw.githubusercontent.com/${POSTMAN.repo}/main/postman`;
  for (const file of [`${POSTMAN.slug}.postman_collection.json`, `${POSTMAN.slug}.live.environment.example.json`]) {
    const res = await fetch(`${base}/${file}`);
    if (!res.ok) continue;
    const blob = new Blob([await res.text()], { type: "application/json" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = file;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(anchor.href);
  }
};

const hashParts = () => {
  const h = window.location.hash.replace("#", "");
  return TABS.some((t) => t.id === h) ? h : "flow";
};

export default function App() {
  const [info, setInfo] = useState(undefined); // undefined = loading, null = failed
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(hashParts());
  const [presenter, setPresenter] = useState(false);
  const [theme, setTheme] = useState(() => { try { const t = window.localStorage.getItem("cibalab.theme"); return THEMES.includes(t) ? t : "auto"; } catch { return "auto"; } });
  const [fontStep, setFontStep] = useState(() => { try { const f = window.localStorage.getItem("cibalab.font"); return ["S", "M", "L"].includes(f) ? f : "M"; } catch { return "M"; } });
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const [talk, setTalk] = useState(TALK); // the raw data until the server answers with the cast-filled text
  const [brand, setBrand] = useState(""); // the cast brand of the story (the shared airline brand by default), from /api/talk-track

  useEffect(() => { getInfo().then(setInfo, (e) => { setInfo(null); setError(e.message); }); }, []);
  useEffect(() => { getTalkTrack().then((j) => { setTalk(j.talk || TALK); setBrand(typeof j.cast?.castBrand === "string" ? j.cast.castBrand : ""); }, () => setTalk(TALK)); }, []);
  useEffect(() => {
    const on = () => setTab(hashParts());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const select = (id) => { setTab(id); try { window.history.replaceState(null, "", `#${id}`); } catch { /* ignore */ } };

  useEffect(() => {
    const on = (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "p" || e.key === "P") setPresenter((v) => !v);
      else if (e.key === "Escape") setPresenter(false);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", theme);
    try { window.localStorage.setItem("cibalab.theme", theme); } catch { /* storage blocked */ }
  }, [theme]);
  useEffect(() => {
    applyFontSize(fontStep);
    try { window.localStorage.setItem("cibalab.font", fontStep); } catch { /* storage blocked */ }
  }, [fontStep]);

  const closeMenuOnTab = (event) => {
    const link = event.target.closest(".sheet > .shell-bar__nav a");
    if (!link || !event.currentTarget.contains(link)) return;
    const menu = event.currentTarget.querySelector('[data-testid="menu-button"]');
    if (menu?.getAttribute("aria-expanded") === "true") menu.click();
  };

  const reset = useCallback(async () => {
    const ok = await resetLab();
    setNoticeError(!ok);
    setNotice(ok ? "Reset: the lab is back to its default state." : "Reset failed on the server.");
  }, []);

  const labelSqueezedTools = useCallback(() => {
    document.querySelectorAll(".top-menu > .top-menu__row > .tbtn--squeeze[title]").forEach((button) => {
      const label = button.querySelector(".tbtn__label")?.textContent;
      if (label) button.setAttribute("aria-label", label);
    });
  }, []);
  useEffect(() => {
    const header = document.querySelector(".shell-bar");
    if (!header) return;
    labelSqueezedTools();
    const observer = new MutationObserver(labelSqueezedTools);
    observer.observe(header, { attributes: true, attributeFilter: ["title"], childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [labelSqueezedTools]);

  const real = info ? Boolean(info.mode === "real" || info.source === "real") : false;
  return (
    <div className={`app${presenter ? " app--presenter" : ""}`}>
      <header className="shell-bar" onClick={closeMenuOnTab}>
        <span className="shell-brand">
          <span className="shell-logo" aria-hidden="true">CA</span>
          <span className="shell-brand__text"><h1>CIBA Approval Sequence Lab</h1></span>
        </span>
        <TopMenu
          postman={POSTMAN}
          mode={{ value: real ? "real" : "mock", onChange: async (target) => {
            if (real === (target === "real")) return;
            const res = await setMode(target).catch(() => ({ ok: false, body: {} }));
            if (res.ok) { window.location.reload(); }
            else { setNoticeError(true); setNotice(res.body?.detail || "Could not switch mode."); }
          }, realAvailable: info ? Boolean(info.realAvailable) : null, realHint: info?.realAvailable ? undefined : "Real is not configured: set REAL_CIBA_ENV_ID, REAL_CIBA_CLIENT_ID and REAL_CIBA_CLIENT_SECRET in the lab's .env (owner-run). Mock keeps working." }}
          theme={{ value: theme, onChange: setTheme }}
          fontSize={{ value: fontStep, onChange: setFontStep }}
          present={{ active: presenter, onToggle: () => setPresenter((v) => !v) }}
          talkTrack={{ active: tab === "talk", onToggle: () => select("talk") }}
          shelf
          help={{ href: "https://github.com/curtismu7/ciba-approval-sequence-LAB#readme" }}
          version={info?.version || null}
          onReset={reset}
        >
          <nav className="shell-bar__nav sheet__nav" aria-label="Lab sections">
            {TABS.map((t) => (
              <a key={t.id} href={`#${t.id}`} aria-current={tab === t.id ? "page" : undefined}
                onClick={(e) => { e.preventDefault(); select(t.id); }}>{t.label}</a>
            ))}
            {brand && <span className="shell-cast" data-testid="cast-brand">{brand}</span>}
            <span className={`mode-chip${real ? " mode-chip--real" : ""}`} data-mode={real ? "real" : "mock"} data-testid="mode-badge">{real ? "Real" : "Mock"}</span>
            <button type="button" className="tbtn app-postman hide-sm" title="Download this lab's Postman collection and its variables file" onClick={downloadPostman}>Postman</button>
          </nav>
        </TopMenu>
      </header>
      <main className="page">
        {info === null && <p className="app-error" role="alert">Could not load the lab ({error}). Is the server running?</p>}
        <p className="operation-notice" data-testid="operation-notice" data-error={noticeError} role="status" aria-live="polite">{notice}</p>
        <div id={`panel-${tab}`}>
          {tab === "flow" && <FlowTab />}
          {tab === "talk" && <TalkTrack talk={talk} />}
        </div>
      </main>
      <ModeModal mode={info ? (real ? "real" : "mock") : null} lines={MODE_LINES} storageKey="cas-mode" />
    </div>
  );
}
