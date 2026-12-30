import { Vector3 } from "three";
const tau = Math.PI * 2;
// Unit-space paths are centered on the palm. Every technique has its own silhouette.
export function paint(c, id, color, t, glow) {
  const line = (points, width, ink = color) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.stroke();
  };
  const ring = (radius, angle = 0, sweep = tau, width = 0.035, ink = color) => {
    c.beginPath();
    c.arc(0, 0, radius, angle, angle + sweep);
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke();
  };
  const spoke = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const loop = (n, fn) => {
    for (let i = 0; i < n; i++) fn(i);
  };
  c.lineJoin = "round";
  c.lineCap = "round";
  glow(0, 0, 2.35, [color + "ca", color + "35", color + "00"]);
  if (id === 1 || id === 9 || id === 10) {
    // Spinning wind sphere, gravitational lens and colliding energy cores.
    if (id === 9) {
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#07051f";
      c.beginPath();
      c.arc(0, 0, 0.77, 0, tau);
      c.fill();
      c.globalCompositeOperation = "lighter";
      ring(0.8, 0, tau, 0.07, "#dbedff");
    } else if (id === 10) {
      for (const side of [-1, 1])
        glow(
          side * 0.48 * Math.cos(t * 3),
          side * 0.3 * Math.sin(t * 3),
          0.87,
          [side > 0 ? "#ff235e" : "#377bff", "#8011dd00"],
        );
    } else glow(0, 0, 0.95, ["#eaffff", "#21cbff88", "#21cbff00"]);
    loop(18, (i) => {
      const points = [];
      for (let j = 0; j < 32; j++) {
        const a = j * 0.12 + t * 3 + i;
        const p = new Vector3(Math.cos(a), Math.sin(a), 0).applyAxisAngle(
          new Vector3(1, 0, 0),
          id === 9 ? 1.44 + i * 0.006 : i * 0.71 + t,
        );
        p.applyAxisAngle(new Vector3(0, 0, 1), id === 9 ? -0.28 : i + t * 0.42);
        const scale = (id === 9 ? 1.48 + i * 0.023 : 0.94) + p.z * 0.09;
        points.push([p.x * scale, p.y * scale]);
      }
      line(points, 0.018, i % 3 ? color : "#ffffff");
    });
  } else if ([2, 7, 8].includes(id)) {
    c.save();
    c.rotate(t * 0.44);
    ring(1.35);
    ring(1.25);
    ring(0.87);
    loop(36, (i) => {
      const a = (i * tau) / 36;
      line([spoke(a, 0.94), spoke(a, 1.15)], 0.035, i % 3 ? color : "#ffffff");
    });
    if (id !== 8)
      loop(id === 2 ? 3 : 2, (i) =>
        line(
          Array.from({ length: 4 }, (_, j) =>
            spoke((j * tau) / 3 + i * 0.74, 0.85),
          ),
          0.036,
        ),
      );
    c.restore();
    if (id === 8) {
      line(
        [
          [-0.81, -0.62],
          [0, -0.47],
          [0.81, -0.62],
        ],
        0.11,
      );
      line(
        [
          [-0.7, -0.23],
          [0.7, -0.23],
        ],
        0.075,
      );
      for (const d of [-1, 1])
        line(
          [
            [d * 0.4, -0.55],
            [d * 0.48, 0.66],
          ],
          0.115,
        );
    }
    if (id === 2) loop(5, (i) => ring(1.5 + i * 0.09, -t * 2 + i, 1.6, 0.025));
  } else if (id === 4) {
    for (const side of [-1, 1, 0]) {
      c.save();
      c.translate(side * 0.87, 0.1 * Math.sin(t * 4 + side));
      c.scale(0.69, 0.82);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#120e22";
      c.strokeStyle = color;
      c.lineWidth = 0.045;
      c.beginPath();
      c.arc(0, -0.35, 0.39, 0, tau);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-0.62, 0.8);
      c.quadraticCurveTo(-0.49, -0.53, 0.38, 0.16);
      c.lineTo(0.62, 0.8);
      c.fill();
      c.stroke();
      line(
        [
          [-0.24, -0.34],
          [-0.07, -0.31],
        ],
        0.055,
        "#fff2a6",
      );
      line(
        [
          [0.24, -0.34],
          [0.07, -0.31],
        ],
        0.055,
        "#fff2a6",
      );
      c.restore();
    }
  } else if (id === 5) {
    loop(45, (i) => {
      const a = t * 2.5 - i * 0.113;
      const [x, y] = spoke(a, 1 - i * 0.012);
      glow(x, y, 0.5 - i * 0.008, ["#dcffff", "#238fffaa", "#005aff00"]);
    });
    c.save();
    c.rotate(t * 2.5);
    c.translate(1, 0);
    line(
      [
        [-0.36, -0.44],
        [-0.21, 0.29],
        [0, 0.74],
        [0.23, 0.25],
        [0.39, -0.48],
        [0, -0.1],
        [-0.36, -0.44],
      ],
      0.09,
    );
    line(
      [
        [-0.13, 0.1],
        [0.14, 0.1],
      ],
      0.09,
      "#ffffff",
    );
    c.restore();
  } else {
    // Jagged lightning, impact shards and twin shock waves.
    loop(id === 6 ? 16 : 10, (i) => {
      const a = (i * tau) / (id === 6 ? 16 : 10) + 0.2 * Math.sin(i + t);
      const points = Array.from({ length: 8 }, (_, k) =>
        spoke(
          a + 0.15 * Math.sin(i * 101 + k * 7 + Math.floor(t * 16)),
          0.14 + k * (0.15 + 0.085 * Math.cos(i + t)),
        ),
      );
      line(points, id === 3 ? 0.125 : 0.05, color);
      line(points, 0.018, "#ffffff");
    });
    if (id === 11)
      loop(2, (i) => ring(0.35 + ((t + i * 0.5) % 1) * 1.1, 0, tau, 0.07));
    if (id === 3) {
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#0b0410";
      c.beginPath();
      c.arc(0, 0, 0.44, 0, tau);
      c.fill();
      c.globalCompositeOperation = "lighter";
      ring(0.44);
    } else glow(0, 0, 0.77, ["#ffffff", color, color + "00"]);
  }
}
