export const realms = [
  "Volcanic Rift",
  "Tempest Canyon",
  "Astral Cathedral",
  "Crimson Ruins",
  "Amber Bamboo Grove",
  "Storm Tide",
  "Thunder Peak",
  "Spirit Forest",
  "Flooded Shrine",
  "Event Horizon",
  "Fractured Sky",
  "Phantom Dojo",
];

// Keep the mask canvas local. Sampling at 15 fps leaves room for hand tracking.
export function trackPerson(video) {
  const mask = document.createElement("canvas");
  const pen = mask.getContext("2d");
  let running = true,
    model,
    timer,
    last = 0,
    working = false;
  function close() {
    model?.close()?.catch(() => {});
    model = null;
  }
  async function step() {
    if (!running) return;
    if (video.readyState < 2) {
      timer = setTimeout(step, 120);
      return;
    }
    working = true;
    try {
      await model.send({ image: video });
      if (running) timer = setTimeout(step, 48);
    } catch {
      running = false;
    } finally {
      working = false;
      if (!running) close();
    }
  }
  if (window.SelfieSegmentation) {
    model = new window.SelfieSegmentation({
      locateFile: (file) => "/person/" + file,
    });
    model.setOptions({ modelSelection: 0, selfieMode: false });
    model.onResults(({ segmentationMask }) => {
      if (!running || !segmentationMask) return;
      if (
        mask.width !== video.videoWidth ||
        mask.height !== video.videoHeight
      ) {
        mask.width = video.videoWidth;
        mask.height = video.videoHeight;
      }
      pen.clearRect(0, 0, mask.width, mask.height);
      pen.drawImage(segmentationMask, 0, 0, mask.width, mask.height);
      last = performance.now();
    });
    step();
  }
  return {
    get frame() {
      return last && performance.now() - last < 500 ? mask : null;
    },
    stop() {
      running = false;
      clearTimeout(timer);
      if (!working) close();
    },
  };
}

const tau = Math.PI * 2;
const frac = (n) => n - Math.floor(n);
const seed = (i) => frac(Math.sin(i * 17.13 + 13) * 43758.54);
export function scenery(c, id) {
  const clone = id === 4 ? document.createElement("canvas") : null;
  const image = new Image();
  image.src = "/realm-" + id + ".webp";
  const rain = [3, 5, 6].includes(id),
    space = [2, 9, 10].includes(id);
  return ({ w, h, x, y, t, burst, flight, color, person, video }) => {
    const enter = Math.min(1, t * 1.55),
      exit = Math.min(1, (1 - burst) * 2.6);
    const intensity = enter * exit;
    const mask = person?.frame;
    c.save();
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = intensity * (mask ? 1 : 0.34);
    const impact = Math.sin(burst * Math.PI) * (1 - burst) ** 3;
    const focal = Math.max(w, h);
    if (image.naturalWidth) {
      const zoom =
        Math.max(w / image.width, h / image.height) *
        (1.04 + 0.1 * (1 - enter) ** 2 + 0.06 * impact);
      const width = image.width * zoom,
        height = image.height * zoom;
      const offset = (0.5 - x / w) * w * 0.025;
      c.drawImage(
        image,
        (w - width) / 2 + offset + impact * 15 * Math.sin(t * 70),
        (h - height) / 2 + impact * 10 * Math.cos(t * 63),
        width,
        height,
      );
    } else {
      c.fillStyle = color + "66";
      c.fillRect(0, 0, w, h);
    }
    // Rear layer. Rain, orbiting debris, leaves, sparks and energy streams.
    c.globalCompositeOperation = "screen";
    c.globalAlpha = intensity * 0.48;
    for (let i = 0; i < 95; i++) {
      const a = seed(i),
        b = seed(i + 101),
        speed = 0.42 + seed(i + 203),
        z = 0.45 + speed;
      let px = w * frac(a + t * 0.012),
        py = h * frac(b - speed * t * 0.15);
      c.fillStyle = i % 3 ? color : "#ffecca";
      if (rain) {
        py = h * frac(b + speed * t * 1.12);
        px = w * frac(a - (py / w) * 0.23);
        c.strokeStyle = i % 4 ? color : "#ffffff";
        c.lineWidth = 0.65 * z;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px - 3 * z, py + 13 * z);
        c.stroke();
      } else if (space || id === 1) {
        const angle = a * tau + t * (id === 1 ? 0.85 : 0.15) * speed;
        const radius = frac(b + t * (id === 9 ? -0.07 : 0.04));
        px = w * 0.5 + Math.cos(angle) * radius * w * 0.74;
        py = h * 0.45 + Math.sin(angle) * radius * h * 0.7;
        c.globalAlpha = intensity * (0.4 + 0.35 * Math.sin(i + t * 2));
        c.beginPath();
        c.arc(px, py, z * 0.85, 0, tau);
        c.fill();
      } else {
        if (id === 4 || id === 8) {
          py = h * frac(b + speed * t * 0.115);
          px += 20 * Math.sin(t * 1.8 + i);
        }
        c.beginPath();
        c.ellipse(
          px,
          py,
          z * (id === 4 ? 3 : 1.5),
          z * 0.75,
          t + a * 10,
          0,
          tau,
        );
        c.fill();
      }
    }
    if ([3, 6].includes(id)) {
      const charge = Math.max(0, Math.sin(t * 2.1)) ** 12;
      c.globalAlpha = intensity * charge * 0.6;
      c.strokeStyle = color;
      c.lineWidth = 2;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(x, y);
        for (let i = 1; i <= 20; i++)
          c.lineTo(
            x + side * w * i * 0.042,
            y - y * i * 0.055 + (seed(i + Math.floor(t * 10)) - 0.5) * h * 0.12,
          );
        c.stroke();
      }
    }
    if (mask) {
      // Punch out the mirrored silhouette to reveal the real camera under this layer.
      const scale = Math.min(w / mask.width, h / mask.height);
      const mw = mask.width * scale,
        mh = mask.height * scale;
      if (clone && video?.readyState >= 2) {
        if (clone.width !== mask.width || clone.height !== mask.height) {
          clone.width = mask.width;
          clone.height = mask.height;
        }
        const ink = clone.getContext("2d");
        ink.globalCompositeOperation = "copy";
        ink.drawImage(video, 0, 0, mask.width, mask.height);
        ink.globalCompositeOperation = "destination-in";
        ink.drawImage(mask, 0, 0);
        c.save();
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 0.74 * intensity;
        c.translate(w / 2, h);
        c.scale(-0.86, 0.86);
        for (const side of [-1, 1])
          c.drawImage(clone, -mw / 2 + side * mw * 0.38, -mh, mw, mh);
        c.restore();
      }
      c.save();
      c.translate((w + mw) / 2, (h - mh) / 2);
      c.scale(-1, 1);
      c.globalCompositeOperation = "destination-out";
      c.globalAlpha = 1;
      c.drawImage(mask, 0, 0, mw, mh);
      c.restore();
    }
    // Cast colored light on the user, strongest around the hand.
    c.globalCompositeOperation = "screen";
    c.globalAlpha = intensity * (0.36 + 0.055 * Math.sin(t * 9) + 0.4 * impact);
    const light = c.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      focal * (0.48 + flight * 0.23),
    );
    light.addColorStop(0, color);
    light.addColorStop(0.45, color + "68");
    light.addColorStop(1, color + "00");
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = intensity;
    const vignette = c.createRadialGradient(
      w / 2,
      h / 2,
      0,
      w / 2,
      h / 2,
      Math.hypot(w, h) * 0.54,
    );
    vignette.addColorStop(0.42, "#02020a00");
    vignette.addColorStop(1, "#02020ab5");
    c.fillStyle = vignette;
    c.fillRect(0, 0, w, h);
    c.restore();
  };
}
