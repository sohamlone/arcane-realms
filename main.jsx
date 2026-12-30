import { Setup, Game, Graphics } from "./game/Game";
import { realms } from "./environment";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  BookOpen,
  Hand,
  Settings,
  Volume2,
  VolumeX,
  Camera,
  Play,
  ArrowRight,
  ChevronRight,
  Search,
  X,
  Swords,
  ScanLine,
} from "lucide-react";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import Training, { Sign } from "./training";
import { techniques } from "./engine";
import { unlock } from "./effects";
import "./style.css";
function Star() {
  return (
    <svg
      width="43"
      height="43"
      viewBox="-24 -24 48 48"
      fill="currentColor"
      aria-hidden="true"
    >
      {[0, 90, 180, 270].map((a) => (
        <path
          key={a}
          transform={"rotate(" + a + ")"}
          d="M-6 -5L5 -23Q4 -12 11 -8L4 -2Q0 -7 -6 -5"
        />
      ))}
      <circle r="6" stroke="currentColor" strokeWidth="4" fill="#080815" />
    </svg>
  );
}
const nav = [
  ["home", LayoutGrid, "Main menu"],
  ["library", BookOpen, "ABILITY ARCHIVE"],
  ["train", Hand, "Mirror Studio"],
];
function Card({ t, full, go }) {
  const art = <div className={"art a" + t.art} />;
  return (
    <article className="card" style={{ "--accent": t.color }}>
      <button
        className="cover"
        onClick={() => go(full ? "setup" : "detail", t)}
      >
        {art}
        <span className={"badge " + (t.category === "Flame" ? "n" : "j")}>
          {t.category}
        </span>
        <div className="caption">
          <div>
            <h3>{t.name}</h3>
            <small>
              <i className={"bars " + t.level}>
                <i />
                <i />
                <i />
              </i>
              {t.level}
            </small>
          </div>
          <span className="circle">
            <ChevronRight size={17} />
          </span>
        </div>
      </button>
      {full && (
        <div className="details">
          <div className="flex gap-3 flex-wrap">
            {t.steps.map((s, i) => (
              <Sign name={s} key={i} />
            ))}
          </div>
          <p>{t.description}</p>
          <p>
            {t.cost} energy · {t.cooldown}s cooldown
          </p>
          <p>Environment · {realms[t.art]}</p>
          <div className="flex gap-2">
            <button className="btn grow" onClick={() => go("train", t)}>
              Mirror Studio
            </button>
            <button className="btn ghost" onClick={() => go("setup", t)}>
              Play 3D
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
function App() {
  const [config, update] = useState({ mode: 0, hero: 0, enemy: 5 }),
    [quality, setQuality] = useState(1);
  const [page, setPage] = useState("home"),
    [modal, show] = useState(""),
    [t, select] = useState(techniques[0]),
    [mute, muteSound] = useState(false),
    [seconds, windowSize] = useState(20),
    [query, search] = useState(""),
    [category, filter] = useState("All");
  function go(p, j = t) {
    select(j);
    show("");
    if (p === "detail") {
      show(p);
      return;
    }
    if (p === "train" || p === "game") unlock();
    setPage(p);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") show("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const results = techniques.filter(
    (j) =>
      (category === "All" || j.category === category) &&
      [j.name, j.category, j.level, ...j.steps, j.description]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  if (page === "game")
    return <Game {...{ config, quality, go, t, mute, seconds }} />;
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <button className="brand" onClick={() => go("home")}>
            <Star />
            ARCANE<span>REALMS</span>
          </button>
          <nav>
            {nav.map(([p, Icon, name]) => (
              <button
                key={p}
                className={page === p ? "selected" : ""}
                onClick={() => go(p)}
              >
                <Icon size={17} />
                {name}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-4 tools">
            <button
              aria-label={mute ? "Enable sound" : "Mute sound"}
              title={mute ? "Sound off" : "Sound on"}
              onClick={() => {
                unlock();
                muteSound(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            <span />
            <button aria-label="Settings" onClick={() => show("settings")}>
              <Settings />
            </button>
          </div>
        </div>
      </header>
      {page === "setup" ? (
        <Setup {...{ config, update, quality, setQuality, go, t, select }} />
      ) : page === "home" ? (
        <main>
          <section className="hero">
            <div className="sparks">
              {Array.from({ length: 40 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 37) % 100) + "%",
                    top: ((i * 19) % 100) + "%",
                    animationDelay: -i * 0.37 + "s",
                  }}
                />
              ))}
            </div>
            <div className="wrap relative">
              <div className="eyebrow">
                <i />
                OPEN WORLD <span>✦</span> THE SHATTERED VALE
              </div>
              <h1>
                ARCANE
                <br />
                <span>REALMS</span>
              </h1>
              <p>
                Explore the valley. Challenge the Warden.
                <br />
                Awaken ten abilities with real hand signs.
              </p>
              <div className="actions flex gap-4">
                <button className="btn" onClick={() => go("setup")}>
                  <Play size={18} fill="white" />
                  Enter world
                </button>
                <button className="btn ghost" onClick={() => go("train")}>
                  <Hand size={20} />
                  Mirror Studio
                </button>
              </div>
              <div className="devices">
                <Camera /> Camera <i /> Off <span />
                <Hand size={16} /> Hand signs only
              </div>
            </div>
          </section>
          <section className="wrap featured">
            <div className="flex justify-between items-center mb-6">
              <h2>
                <Swords />
                Featured abilities
              </h2>
              <button className="link" onClick={() => go("library")}>
                View archive <ArrowRight size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {techniques.slice(0, 4).map((j) => (
                <Card key={j.id} t={j} go={go} />
              ))}
            </div>
          </section>
        </main>
      ) : page === "library" ? (
        <main className="wrap library">
          <h2>
            <BookOpen />
            ABILITY ARCHIVE
          </h2>
          <div className="flex flex-wrap items-center gap-3 my-7">
            <div className="search grow">
              <Search size={18} />
              <input
                placeholder="Search abilities or seals"
                aria-label="Search library"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            {["All", ...new Set(techniques.map((a) => a.category))].map((c) => (
              <button
                key={c}
                className={"filter " + (category === c ? "chosen" : "")}
                onClick={() => filter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {results.map((j) => (
              <Card key={j.id} t={j} full go={go} />
            ))}
          </div>
          {!results.length && (
            <p>No matching techniques. Try a different name or seal.</p>
          )}
        </main>
      ) : (
        <Training
          key={page + t.id + seconds}
          {...{ go, t, select, seconds }}
          muted={mute}
        />
      )}
      {modal && (
        <div className="overlay" onClick={() => show("")}>
          <section
            role="dialog"
            aria-modal="true"
            className="relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              aria-label="Close"
              onClick={() => show("")}
            >
              <X />
            </button>
            {modal === "detail" ? (
              <Card t={t} full go={go} />
            ) : (
              <div className="panel controls">
                <h2>Settings</h2>
                <Graphics {...{ quality, setQuality }} />
                <label>ACTIVATION WINDOW · {seconds}s</label>
                <input
                  className="w-full"
                  type="range"
                  aria-label="Activation window"
                  min="5"
                  max="60"
                  step="5"
                  value={seconds}
                  onChange={(e) => windowSize(+e.target.value)}
                />
                <p>
                  Starts on your first correct seal. Changing this resets
                  training.
                </p>
                <button className="btn ghost" onClick={() => muteSound(!mute)}>
                  Sound effects {mute ? "off" : "on"}
                </button>
                <label>HOW TO TRAIN</label>
                <p>
                  Use the illustrated webcam-friendly seals. Match fingers from
                  index to pinky. Thumb position is free. The match score
                  estimates pose clarity.
                </p>
                <p>
                  Video stays on your device. Complete a sequence to awaken your
                  selected ability. A camera is required for all abilities.
                </p>
                <button className="btn w-full" onClick={() => show("")}>
                  Done
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
class Recovery extends React.Component {
  static getDerivedStateFromError(error) {
    return { error: error.message || "Unexpected error" };
  }
  render() {
    return this.state?.error ? (
      <section
        className="panel"
        style={{ margin: "12vh auto", maxWidth: 520, padding: 32 }}
      >
        <h2>Game interrupted</h2>
        <p>{this.state.error}</p>
        <button className="btn" onClick={() => location.reload()}>
          Return to main menu
        </button>
      </section>
    ) : (
      <App />
    );
  }
}
createRoot(document.getElementById("root")).render(<Recovery />);
