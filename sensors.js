import { recognize } from "./engine.js";
export function startCamera(video, report, status, options = {}) {
  let stopped = false,
    stream,
    model,
    frame,
    inFlight;
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((t) => t.stop());
    // Never tear down a graph during inference or detach a newer stream.
    if (model)
      Promise.resolve(inFlight)
        .catch(() => {})
        .then(() => model.close())
        .catch(() => {});
    if (video.srcObject === stream) video.srcObject = null;
  }
  function fail(e) {
    if (stopped) return;
    stop();
    status(
      e.name === "NotAllowedError"
        ? "Camera blocked. Allow access in site settings and retry."
        : e.name === "NotFoundError"
          ? "No camera found."
          : "Camera or hand tracker unavailable. Check webcam access and WebGL.",
    );
  }
  async function run() {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) {
      status(
        "WebGL unavailable. Enable graphics acceleration and restart your browser for camera tracking.",
      );
      return;
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    status("Requesting camera…");
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: 640, height: 480 },
      audio: false,
    });
    if (stopped) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    stream.getVideoTracks()[0].onended = () => fail(new Error());
    video.srcObject = stream;
    await video.play();
    if (stopped) return;
    status("Loading hand tracker…");
    model = new window.Hands({ locateFile: (file) => "/hands/" + file });
    model.setOptions({
      maxNumHands: 2,
      modelComplexity: options.lite ? 0 : 1,
      minDetectionConfidence: 0.65,
      minTrackingConfidence: 0.6,
    });
    model.onResults((result) => {
      if (!stopped)
        report(
          // Keep the landmarks in video coordinates for the mirrored overlay.
          recognize(
            result.multiHandLandmarks || [],
            video.videoWidth / video.videoHeight,
          ),
          result.multiHandLandmarks || [],
        );
    });
    let last = -Infinity,
      videoTime = -1;
    async function tick() {
      const now = performance.now();
      if (stopped) return;
      if (
        document.hidden ||
        options.paused?.() ||
        videoTime === video.currentTime ||
        now - last < 1000 / (options.fps || 22)
      ) {
        frame = requestAnimationFrame(tick);
        return;
      }
      videoTime = video.currentTime;
      last = now;
      if (stopped) return;
      try {
        inFlight = model.send({ image: video });
        await inFlight;
        if (!stopped) {
          status("Live");
          frame = requestAnimationFrame(tick);
        }
      } catch (e) {
        fail(e);
      }
    }
    tick();
  }
  run().catch(fail);
  return stop;
}
