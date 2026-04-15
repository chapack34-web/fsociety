"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CLASS_ES: Record<string, string> = {
  person: "Persona",
  bicycle: "Bicicleta",
  car: "Auto",
  motorcycle: "Moto",
  airplane: "Avion",
  bus: "Autobus",
  train: "Tren",
  truck: "Camion",
  boat: "Barco",
  "traffic light": "Semaforo",
  "fire hydrant": "Hidrante",
  "stop sign": "Alto",
  "parking meter": "Parquimetro",
  bench: "Banco",
  bird: "Ave",
  cat: "Gato",
  dog: "Perro",
  horse: "Caballo",
  sheep: "Oveja",
  cow: "Vaca",
  elephant: "Elefante",
  bear: "Oso",
  zebra: "Cebra",
  giraffe: "Jirafa",
  backpack: "Mochila",
  umbrella: "Paraguas",
  handbag: "Bolso",
  tie: "Corbata",
  suitcase: "Maleta",
  frisbee: "Frisbee",
  skis: "Esquis",
  snowboard: "Snowboard",
  "sports ball": "Balon",
  kite: "Cometa",
  "baseball bat": "Bate",
  "baseball glove": "Guante",
  skateboard: "Patineta",
  surfboard: "Tabla surf",
  "tennis racket": "Raqueta",
  bottle: "Botella",
  "wine glass": "Copa",
  cup: "Taza",
  fork: "Tenedor",
  knife: "Cuchillo",
  spoon: "Cuchara",
  bowl: "Bowl",
  banana: "Banana",
  apple: "Manzana",
  sandwich: "Sandwich",
  orange: "Naranja",
  broccoli: "Brocoli",
  carrot: "Zanahoria",
  "hot dog": "Hot dog",
  pizza: "Pizza",
  donut: "Donut",
  cake: "Pastel",
  chair: "Silla",
  couch: "Sofa",
  "potted plant": "Planta",
  bed: "Cama",
  "dining table": "Mesa",
  toilet: "WC",
  tv: "TV",
  laptop: "Laptop",
  mouse: "Mouse",
  remote: "Control",
  keyboard: "Teclado",
  "cell phone": "Telefono",
  microwave: "Microondas",
  oven: "Horno",
  toaster: "Tostadora",
  sink: "Lavabo",
  refrigerator: "Refri",
  book: "Libro",
  clock: "Reloj",
  vase: "Florero",
  scissors: "Tijeras",
  "teddy bear": "Peluche",
  "hair drier": "Secador",
  toothbrush: "Cepillo"
};

type Detected = { class: string; score: number; bbox: [number, number, number, number] };

export function VisionLab({ playUiTone }: { playUiTone?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const modelRef = useRef<{ detect: (v: HTMLVideoElement) => Promise<Detected[]> } | null>(null);

  const [status, setStatus] = useState("Listo. Lee el aviso y pulsa Iniciar.");
  const [running, setRunning] = useState(false);
  const [urbanHud, setUrbanHud] = useState(true);
  const [fps, setFps] = useState(0);
  const [lastCount, setLastCount] = useState(0);
  const urbanHudRef = useRef(urbanHud);
  urbanHudRef.current = urbanHud;
  const lastDetectRef = useRef(0);
  const lastPredsRef = useRef<Detected[]>([]);

  const stopAll = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    modelRef.current = null;
    setRunning(false);
    setStatus("Detenido. El video no se envia a ningun servidor.");
    const v = videoRef.current;
    if (v) v.srcObject = null;
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, c.width, c.height);
    }
    lastPredsRef.current = [];
  }, []);

  useEffect(() => {
    return () => stopAll();
  }, [stopAll]);

  useEffect(() => {
    if (!running) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!video?.videoWidth || !canvas || !ctx) return;
    drawBoxes(ctx, canvas, video, lastPredsRef.current);
  }, [urbanHud, running]);

  function drawUrbanHud(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.save();
    ctx.strokeStyle = "rgba(0, 255, 200, 0.15)";
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(0, 200, 255, 0.35)";
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "rgba(0, 200, 255, 0.5)";
    ctx.font = "11px monospace";
    ctx.fillText("CAPA URBANA SIMULADA (no clasifica edificios reales)", 14, 26);
    ctx.restore();
  }

  function drawBoxes(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    video: HTMLVideoElement,
    predictions: Detected[]
  ) {
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    canvas.width = cw;
    canvas.height = ch;
    ctx.clearRect(0, 0, cw, ch);
    if (urbanHudRef.current) drawUrbanHud(ctx, cw, ch);

    const scaleX = cw / vw;
    const scaleY = ch / vh;
    ctx.strokeStyle = "#00ffaa";
    ctx.lineWidth = 2;
    ctx.font = "bold 13px monospace";
    for (const p of predictions) {
      const [x, y, w, h] = p.bbox;
      const sx = x * scaleX;
      const sy = y * scaleY;
      const sw = w * scaleX;
      const sh = h * scaleY;
      ctx.strokeStyle = p.class === "person" ? "#66ff99" : "#55ccff";
      ctx.strokeRect(sx, sy, sw, sh);
      const labelEs = CLASS_ES[p.class] || p.class;
      const text = `${labelEs} ${(p.score * 100).toFixed(0)}%`;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(sx, sy - 18, Math.min(text.length * 8 + 8, cw - sx), 18);
      ctx.fillStyle = "#ccffee";
      ctx.fillText(text, sx + 4, sy - 4);
    }
  }

  const loop = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !modelRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let lastFrame = performance.now();
    const tick = async () => {
      if (!modelRef.current || !video.videoWidth) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const now = performance.now();
      if (now - lastDetectRef.current > 150) {
        lastDetectRef.current = now;
        try {
          const preds = await modelRef.current.detect(video);
          lastPredsRef.current = preds;
          setLastCount(preds.length);
          drawBoxes(ctx, canvas, video, preds);
        } catch {
          /* skip */
        }
      }
      setFps(Math.round(1000 / Math.max(1, now - lastFrame)));
      lastFrame = now;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  async function handleStart() {
    playUiTone?.();
    setStatus("Cargando modelo COCO-SSD (solo en tu navegador)...");
    try {
      const coco = await import("@tensorflow-models/coco-ssd");
      await import("@tensorflow/tfjs");
      const model = await coco.load({ base: "mobilenet_v2" });
      modelRef.current = model as { detect: (v: HTMLVideoElement) => Promise<Detected[]> };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
      }
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      setRunning(true);
      setStatus("Analisis local activo. Nada se sube a internet.");
      void loop();
    } catch (e) {
      setStatus(
        e instanceof Error ? `Error: ${e.message}` : "No se pudo acceder a la camara o cargar el modelo."
      );
      stopAll();
    }
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div
        style={{
          border: "1px solid #2a6a5a",
          borderRadius: 8,
          padding: 10,
          background: "rgba(0,40,30,0.35)",
          color: "#a8ffe0",
          fontSize: 12
        }}
      >
        <strong>Privacidad y etica</strong>
        <p style={{ margin: "6px 0 0" }}>
          El video se procesa <strong>solo en tu equipo</strong> (TensorFlow.js en el navegador). No lo
          enviamos a Fsociety ni a terceros. Usa solo en espacios donde tengas derecho a grabar y con
          consentimiento de personas presentes cuando aplique.
        </p>
        <p style={{ margin: "6px 0 0", opacity: 0.95 }}>
          <strong>Edificios:</strong> el modelo COCO-SSD detecta personas, vehiculos y muchos objetos
          cotidianos; <strong>no</strong> incluye clase &quot;edificio&quot;. La rejilla verde es un HUD
          de entorno urbano <em>simulado</em> para estetica de laboratorio, no reconocimiento real de
          estructuras.
        </p>
      </div>

      <div
        style={{
          position: "relative",
          borderRadius: 10,
          overflow: "hidden",
          border: "1px solid #3b6a9a",
          minHeight: running ? 200 : undefined,
          maxHeight: 400,
          background: "#000"
        }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          style={{
            width: "100%",
            height: "auto",
            maxHeight: 360,
            display: running ? "block" : "none",
            verticalAlign: "top"
          }}
        />
        <canvas
          ref={canvasRef}
          style={{
            position: running ? "absolute" : "relative",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            display: running ? "block" : "none"
          }}
        />
        {!running && (
          <div
            style={{
              minHeight: 200,
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(180deg,#0a1528,#050a14)",
              color: "#8ab4ff"
            }}
          >
            Vista previa apagada — pulsa Iniciar
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <button
          type="button"
          onClick={() => void handleStart()}
          disabled={running}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1px solid #2a8a6a",
            background: running ? "#1a3030" : "#0d4a3a",
            color: "#dff",
            cursor: running ? "not-allowed" : "pointer"
          }}
        >
          {running ? "Activo" : "Iniciar camara + IA local"}
        </button>
        <button
          type="button"
          onClick={() => {
            playUiTone?.();
            stopAll();
          }}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1px solid #8a3a3a",
            background: "#3a1515",
            color: "#fcc",
            cursor: "pointer"
          }}
        >
          Detener y liberar camara
        </button>
        <label style={{ display: "flex", gap: 6, alignItems: "center", color: "#9cf", cursor: "pointer" }}>
          <input type="checkbox" checked={urbanHud} onChange={(e) => setUrbanHud(e.target.checked)} />
          HUD urbano simulado
        </label>
      </div>

      <div style={{ fontFamily: "monospace", fontSize: 12, color: "#9db8ff" }}>
        Estado: {status} · Objetos en frame: {lastCount} · ~FPS: {fps}
      </div>
    </div>
  );
}
