// Measurements use camera-height units so sensitivity doesn't depend on screen size.
export function throwDetector() {
  let fistSince = null,
    armed = false,
    previous,
    samples = [],
    opened = null;
  function clear() {
    fistSince = null;
    armed = false;
    samples = [];
    opened = null;
    previous = null;
  }
  return function update(p, now) {
    if (!p) {
      clear();
      return { status: "Show your hand again" };
    }
    if (
      previous &&
      (now - previous.time > 220 ||
        Math.hypot(p.x - previous.x, p.y - previous.y) > 0.32)
    )
      clear();
    previous = { ...p, time: now };
    if (!armed) {
      if (p.pose !== "Fist") {
        fistSince = null;
        return { status: "Make a fist to aim" };
      }
      fistSince ??= now;
      if (now - fistSince < 230) return { status: "Hold your fist" };
      armed = true;
    }
    samples = samples.filter((s) => now - s.time <= 320);
    samples.push(previous);
    if (p.pose === "Fist") opened = null;
    else opened ??= now;
    if (opened !== null && now - opened > 410) {
      clear();
      return { status: "Make a fist to aim" };
    }
    if (p.pose === "Palm") {
      for (const start of samples) {
        const dt = (now - start.time) / 1000;
        if (dt < 0.075 || start.pose !== "Fist") continue;
        const dx = p.x - start.x,
          dy = p.y - start.y,
          d = Math.hypot(dx, dy);
        if (d > 0.14 && d / dt > 0.78)
          return { direction: { x: dx / d, y: dy / d }, status: "Thrown" };
        if (p.depth > start.depth * 1.34 && p.depth - start.depth > 0.045)
          return { direction: { x: 0, y: 0 }, status: "Thrown" };
      }
    }
    return { status: "Ready · flick and open" };
  };
}
