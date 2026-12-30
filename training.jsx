import React, { useState, useRef, useEffect } from "react";
import { realms } from "./environment";
import {
  Maximize,
  Minimize,
  Camera,
  RotateCcw,
  Check,
  ArrowLeft,
  Hand,
} from "lucide-react";
import { techniques, poses, seals, advance, empty } from "./engine";
import { startCamera } from "./sensors";
import Cast from "./cast";
import { unlock } from "./effects";
export function Sign({ name }) {
  return (
    <span className="inline-flex flex-col items-center gap-1">
      <span className="flex">
        {seals[name].map((p, k) => (
          <svg
            key={k}
            width="32"
            height="40"
            viewBox="0 0 36 46"
            style={{ transform: k ? "scaleX(-1)" : "" }}
            stroke="currentColor"
            strokeWidth="1.7"
            fill="#171837"
            aria-label={p}
          >
            <rect x="7" y="21" width="27" height="22" rx="9" />
            {[...poses[p]].map((bit, i) => (
              <rect
                key={i}
                x={7 + i * 7}
                y={bit === "1" ? [6, 2, 5, 11][i] : 20}
                width="6"
                height={bit === "1" ? [20, 24, 21, 15][i] : 9}
                rx="3"
              />
            ))}
            <path d="M10 39L2 27Q0 20 6 22L16 31" />
          </svg>
        ))}
      </span>
      {name}
    </span>
  );
}
export default function Training({ t, select, go, seconds, muted }) {
  const [wide, expand] = useState(false);
  useEffect(() => {
    function escape(e) {
      if (e.key === "Escape") expand(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  const video = useRef(),
    hand = useRef(),
    hold = useRef({}),
    ready = useRef(false);
  const [cam, setCam] = useState(""),
    [current, detect] = useState({}),
    [calibrated, calibrate] = useState(false),
    [retry, retryCam] = useState(0);
  const [progress, set] = useState(empty),
    [now, time] = useState(Date.now()),
    [expired, expire] = useState(false);
  const { step, active, until } = progress;
  function input(event) {
    const at = Date.now();
    time(at);
    expire(false);
    set((s) => (s.active ? s : advance(s, t, event, at, seconds)));
  }
  function reset() {
    set(empty);
    expire(false);
    hold.current = {};
  }
  useEffect(() => {
    return startCamera(
      video.current,
      (sign, points) => {
        // Keep the same palm when the detector changes the order of two hands.
        const last = hand.current?.points?.[9];
        const distance = (p) =>
          last ? Math.hypot(p[9].x - last.x, p[9].y - last.y) : 0;
        const chosen = points
          .slice()
          .sort((a, b) => distance(a) - distance(b))[0];
        hand.current = {
          points: chosen,
          time: performance.now(),
          single: points.length === 1,
        };
        detect(sign);
        const at = performance.now();
        if (sign.name !== hold.current.name || sign.score < 65)
          hold.current = { name: sign.name, since: at };
        const h = hold.current;
        if (!h.sent && at - h.since > 450 && sign.name) {
          h.sent = true;
          if (!ready.current) {
            if (sign.name === "Palm") {
              ready.current = true;
              calibrate(true);
              hold.current = {};
            }
          } else input({ sign: sign.name });
        }
      },
      setCam,
    );
  }, [retry]);
  useEffect(() => {
    if (active || !until) return;
    const id = setInterval(() => {
      const at = Date.now();
      time(at);
      if (at >= until) {
        set(empty);
        expire(true);

        hold.current = {};
      }
    }, 100);
    return () => clearInterval(id);
  }, [until, active]);
  const error = cam && !cam.endsWith("…") && cam !== "Live";
  return (
    <main className="wrap training">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <button className="link" onClick={() => go("home")}>
          <ArrowLeft size={18} /> Dashboard
        </button>
        <button className="link" onClick={() => go("setup")}>
          Enter 3D world
        </button>{" "}
      </div>
      <div className="grid lg:grid-cols-[1.35fr_1fr] gap-6">
        <div
          className={"stage panel " + (wide ? "cinema" : "")}
          style={{ "--accent": t.color }}
        >
          <>
            {" "}
            <video muted autoPlay playsInline ref={video} />
            <span hidden={active && !error} className="status">
              <Camera size={16} />
              {cam}
            </span>
            {error && (
              <div className="demo">
                <button className="btn" onClick={() => retryCam(retry + 1)}>
                  Retry camera
                </button>
                <button className="btn ghost" onClick={() => go("library")}>
                  ABILITY ARCHIVE
                </button>
              </div>
            )}
            {cam === "Live" && !active && (
              <div className="tracking">
                {current.name
                  ? current.name + " · " + current.score + "% match"
                  : "Show your hand"}
              </div>
            )}
          </>{" "}
          <button
            className="expand"
            aria-label={wide ? "Exit expanded view" : "Expand camera view"}
            onClick={() => expand(!wide)}
          >
            {wide ? <Minimize size={19} /> : <Maximize size={19} />}
          </button>
          {active && <Cast {...{ t, hand, video, muted, reset }} />}
        </div>
        <section className="panel controls">
          <label>{calibrated ? "MIRROR STUDIO" : "CAMERA CALIBRATION"}</label>
          <select
            aria-label="Ability"
            value={t.id}
            onChange={(e) => select(techniques[e.target.value])}
          >
            {techniques.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name}
              </option>
            ))}
          </select>
          <div
            className="realmCard"
            style={{
              backgroundImage:
                "linear-gradient(90deg,#060712ef,transparent),url(/realm-" +
                t.art +
                ".webp)",
            }}
          >
            <span>ENVIRONMENT</span>
            <strong>{realms[t.art]}</strong>
          </div>
          {!calibrated ? (
            <div className="my-5">
              <Sign name="Palm" />
              <h3>Hold up one open palm</h3>
              <p>
                Face your palm toward the camera. Keep your wrist and fingertips
                in view and hold still for half a second to check tracking.
              </p>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center">
                <label>
                  HAND SEALS · {step}/{t.steps.length}
                </label>
                <button aria-label="Reset" onClick={reset}>
                  <RotateCcw size={18} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 my-4">
                {t.steps.map((s, i) => (
                  <button
                    key={i}
                    disabled
                    className={
                      "seal " + (i < step ? "done" : step === i ? "next" : "")
                    }
                  >
                    <Sign name={s} />
                    {i < step && <Check size={14} />}
                  </button>
                ))}
              </div>
              <p>
                Hold each pose for half a second. Use two hands only when shown.
                After awakening, hold a fist until Ready, then flick and open
                your palm to throw.
              </p>{" "}
              <label>
                {active
                  ? "ABILITY AWAKENING"
                  : expired
                    ? "TIME EXPIRED · TRY AGAIN"
                    : until
                      ? Math.max(0, Math.ceil((until - now) / 1000)) + "s LEFT"
                      : seconds + "s WINDOW"}{" "}
                · {Math.round((step / t.steps.length) * 100)}%
              </label>
              <progress value={step} max={t.steps.length} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
