import { scenery, trackPerson, realms } from "./environment";
import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { recognize, projectPalm } from "./engine";
import { throwDetector } from "./motion";
import { sound } from "./effects";
import { paint } from "./visuals";
export default function Cast({
  hand,
  video,
  muted,
  reset,

  t: technique,
}) {
  const surface = useRef(),
    pointer = useRef({ x: 0.36, y: 0.49 }),
    release = useRef(),
    silent = useRef(muted);
  silent.current = muted;
  const [status, show] = useState("Make a fist to aim");
  const [phase, change] = useState("held");
  const tint = technique.color;
  useEffect(() => {
    const canvas = surface.current,
      c = canvas.getContext("2d"),
      start = performance.now(),
      tau = Math.PI * 2;
    const update = throwDetector(),
      ease = gsap.parseEase("power2.in");
    const world = scenery(c, technique.art);
    const person = trackPerson(video.current);
    let frame, origin, lastSample, shot;
    if (!silent.current) sound(technique.art);
    function glow(x, y, r, colors) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      colors.forEach((color, i) =>
        g.addColorStop(i / (colors.length - 1), color),
      );
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function draw(now) {
      const t = (now - start) / 1000,
        w = canvas.clientWidth,
        h = canvas.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio);
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);

      if (!w || !h) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const small = Math.min(w, h);
      if (!shot) {
        const sample = hand.current,
          v = video.current;
        let target;
        if (v?.videoHeight && sample?.points) {
          const aspect = v.videoWidth / v.videoHeight;
          target = projectPalm(sample.points, aspect, w, h);
          if (lastSample !== sample) {
            const p = projectPalm(sample.points, aspect, aspect, 1);
            const wrist = sample.points[0],
              base = sample.points[9];
            const depth = Math.hypot(
              (wrist.x - base.x) * aspect,
              wrist.y - base.y,
            );
            const sign = recognize([sample.points], aspect);
            const result = update(
              sample.single
                ? { ...p, depth, pose: sign.score >= 60 ? sign.name : "" }
                : null,
              sample.time,
            );
            show(sample.single ? result.status : "Keep one hand in view");
            if (result.direction) release.current = result.direction;
          }
        } else if (lastSample !== sample) {
          show(update(null, now).status);
        }
        lastSample = sample;
        if (!origin)
          origin = target || { x: w / 2, y: h / 2, size: small * 0.15 };
        else if (target)
          for (const key of ["x", "y", "size"])
            origin[key] += (target[key] - origin[key]) * 0.38;
        if (release.current) {
          const { x: dx, y: dy } = release.current;
          const forward = !dx && !dy;
          const travel =
            Math.min(
              dx > 0 ? (w - origin.x) / dx : dx < 0 ? -origin.x / dx : Infinity,
              dy > 0 ? (h - origin.y) / dy : dy < 0 ? -origin.y / dy : Infinity,
            ) * 0.91;
          shot = {
            time: now,
            dx: forward ? 0 : dx * travel,
            dy: forward ? 0 : dy * travel,
            forward,
          };
          change("flying");
          if (!silent.current) sound(technique.art);
        }
      }
      const elapsed = shot ? (now - shot.time) / 1000 : 0;
      if (elapsed > 1.45) {
        person?.stop();
        change("done");
        return;
      }
      const flight = ease(Math.min(1, elapsed / 0.65)),
        burst = Math.max(0, (elapsed - 0.65) / 0.8);
      const x = origin.x + (shot?.dx || 0) * flight,
        y = origin.y + (shot?.dy || 0) * flight;
      const dir = shot?.dx < 0 ? -1 : 1;
      const size = Math.max(0.085 * small, Math.min(0.17 * small, origin.size));
      const r =
        size *
        Math.min(1, 0.08 + t * 2.5) *
        (1 +
          0.035 * Math.sin(t * 19) +
          flight * (shot?.forward ? 1.85 : 0.2) +
          burst * 0.8);
      world({
        w,
        h,
        x,
        y,
        t,
        flight,
        burst,
        color: tint,
        person,

        video: video.current,
      });
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = (1 - burst) ** 2;
      if (shot && !shot.forward && flight) {
        for (let i = 1; i < 8; i++)
          glow(
            x - shot.dx * flight * i * 0.049,
            y - shot.dy * flight * i * 0.049,
            r * (1 - i * 0.08),
            [tint + "77", tint + "00"],
          );
      }
      if (technique.art === 0) {
        glow(x, y, r * 3.6, ["#ff9c40d9", "#fc380043", "#ff220000"]);
        // Tapered flame ribbons and a white-hot core.
        c.save();
        c.translate(x, y);
        c.scale(dir, 1);
        for (let i = 0; i < 48; i++) {
          const a = i * 2.4 + t * 2,
            b = a + 0.33;
          const dx = Math.cos(a) * r,
            dy = Math.sin(a) * r;
          const length =
            r *
            (0.3 +
              0.25 * Math.sin(i * 43 + t * 11) +
              0.4 * Math.sin(i * 13 + t * 6) ** 2);
          c.beginPath();
          c.moveTo(dx * 0.6, dy * 0.6);
          c.quadraticCurveTo(
            dx * 1.2,
            dy * 1.2,
            dx - length * (0.32 + flight * 3.7),
            dy - length,
          );
          c.quadraticCurveTo(
            Math.cos(b) * r,
            Math.sin(b) * r,
            Math.cos(b) * r * 0.63,
            Math.sin(b) * r * 0.63,
          );
          c.fillStyle = i % 3 ? "#ff3d0045" : "#ff990075";
          c.fill();
        }
        c.restore();
        glow(x, y, r * 1.15, [
          "#ffffee",
          "#fffca8",
          "#ffb000",
          "#ff4300c0",
          "#ff240000",
        ]);
      } else {
        c.save();
        c.translate(x, y);
        c.scale(r, r);
        paint(c, technique.art, tint, t, glow);
        c.restore();
      }
      for (let i = 0; i < 100; i++) {
        const a = i * 2.4 + t * 0.6,
          u = (t * 0.89 + i * 0.617) % 1;
        const distance = r * (0.74 + u * 1.6 + burst * 4);
        const px = x + Math.cos(a) * distance - dir * flight * r * u * 2;
        const py = y + Math.sin(a) * distance - u * r;
        c.globalAlpha = (1 - u) * (1 - burst);
        c.beginPath();
        c.arc(px, py, 0.6 + (i % 5) * 0.41, 0, tau);
        c.fillStyle = i % 2 ? tint : "#fffedd";
        c.fill();
      }
      if (burst > 0) {
        c.globalAlpha = (1 - burst) ** 3;
        c.lineWidth = 5;
        c.strokeStyle = tint;
        c.beginPath();
        c.arc(x, y, size * (1 + burst * 4), 0, tau);
        c.stroke();
      }

      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      person?.stop();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <>
      <canvas
        ref={surface}
        aria-label={technique.name}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      {phase !== "done" && (
        <div className="realmName">{realms[technique.art]}</div>
      )}
      <div className="tracking flex items-center gap-3 flex-wrap">
        <strong>
          {phase === "held"
            ? status
            : phase === "flying"
              ? "Thrown"
              : technique.name + " · Complete"}
        </strong>
        {phase === "done" && (
          <button className="link" onClick={reset}>
            Train again
          </button>
        )}
      </div>
    </>
  );
}
