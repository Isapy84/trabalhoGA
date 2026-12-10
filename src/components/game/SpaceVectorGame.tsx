import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Crosshair,
  Eye,
  Heart,
  Play,
  RotateCcw,
  ShieldAlert,
  Square,
  Trophy,
  Zap,
} from "lucide-react";
import {
  type Vector3D,
  anguloEntreVetores,
  formatarNum,
  multiplicarPorEscalar,
  norma,
  normalizar,
  produtoEscalar,
  produtoVetorial,
  somarVetores,
  subtrairVetores,
} from "../../utils/vectorMath";
import {
  ALIEN_GREEN_SPRITE,
  ALIEN_PINK_SPRITE,
  ALIEN_RED_SPRITE,
  DECOR_METEOR_SPRITE,
  DECOR_SHIP_SPRITE,
  DECOR_UFO_SPRITE,
  PLAYER_SHIP_SPRITE,
  type PixelMatrix,
  drawPixelSprite,
} from "./sprites";

const CANVAS_W = 480;
const CANVAS_H = 640;

type AlienType = "red" | "pink" | "green";
type ScreenMode = "start" | "warp" | "playing";

interface Star {
  x: number;
  y: number;
  size: number;
  color: string;
  phase: number;
  speed: number;
}

interface Laser {
  pos: Vector3D;
  dir: Vector3D;
  speed: number;
}

interface Alien {
  id: number;
  type: AlienType;
  sprite: PixelMatrix;
  pos: Vector3D;
  homePos: Vector3D;
  dir: Vector3D;
  state: "formation" | "diving";
  diveSpeed: number;
  points: number;
}

interface Particle {
  pos: Vector3D;
  vel: Vector3D;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface TelemetryState {
  started: boolean;
  screenMode: ScreenMode;
  score: number;
  lives: number;
  wave: number;
  gameOver: boolean;
  shipPos: Vector3D;
  shipVel: Vector3D;
  hasDiver: boolean;
  diverU: Vector3D;
  diverV: Vector3D;
  dotUV: number;
  angleDeg: number;
  crossZ: number;
  targetLocked: boolean;
}

function createStars(): Star[] {
  const colors = [
    "#ffffff",
    "#22d3ee",
    "#e879f9",
    "#facc15",
    "#4ade80",
    "#f87171",
  ];
  return Array.from({ length: 75 }, () => ({
    x: Math.random() * CANVAS_W,
    y: Math.random() * CANVAS_H,
    size: Math.random() < 0.25 ? 2.5 : 1.5,
    color: colors[Math.floor(Math.random() * colors.length)],
    phase: Math.random() * Math.PI * 2,
    speed: 1.5 + Math.random() * 3,
  }));
}

function createFleet(): Alien[] {
  const aliens: Alien[] = [];
  let id = 1;

  const rows: {
    type: AlienType;
    sprite: PixelMatrix;
    count: number;
    y: number;
    points: number;
  }[] = [
    { type: "red", sprite: ALIEN_RED_SPRITE, count: 6, y: 74, points: 150 },
    { type: "pink", sprite: ALIEN_PINK_SPRITE, count: 8, y: 120, points: 100 },
    { type: "green", sprite: ALIEN_GREEN_SPRITE, count: 9, y: 166, points: 60 },
    { type: "green", sprite: ALIEN_GREEN_SPRITE, count: 9, y: 210, points: 60 },
  ];

  rows.forEach((row) => {
    const spacing = 42;
    const totalW = (row.count - 1) * spacing;
    const startX = CANVAS_W / 2 - totalW / 2;
    for (let i = 0; i < row.count; i++) {
      const home = { x: startX + i * spacing, y: row.y, z: 0 };
      aliens.push({
        id: id++,
        type: row.type,
        sprite: row.sprite,
        pos: { ...home },
        homePos: { ...home },
        dir: { x: 0, y: 1, z: 0 },
        state: "formation",
        diveSpeed: 155,
        points: row.points,
      });
    }
  });

  return aliens;
}

/** Desenha uma seta vetorial sobre o Canvas para o Modo Raio-X Vetorial. */
function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  origin: Vector3D,
  vec: Vector3D,
  scale: number,
  color: string,
  label: string,
) {
  const len = norma(vec);
  if (len < 1e-4) return;

  const tip = somarVetores(origin, multiplicarPorEscalar(scale, vec));
  const angle = Math.atan2(tip.y - origin.y, tip.x - origin.x);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;

  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();

  // Ponta da seta
  const headLen = 8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(
    tip.x - headLen * Math.cos(angle - Math.PI / 6),
    tip.y - headLen * Math.sin(angle - Math.PI / 6),
  );
  ctx.lineTo(
    tip.x - headLen * Math.cos(angle + Math.PI / 6),
    tip.y - headLen * Math.sin(angle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();

  // Rótulo
  ctx.shadowBlur = 0;
  ctx.font = 'bold 11px "Montserrat", sans-serif';
  ctx.fillText(label, tip.x + 6, tip.y - 4);
  ctx.restore();
}

export const SpaceVectorGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [xrayMode, setXrayMode] = useState<boolean>(true);
  const [pressedBtn, setPressedBtn] = useState<string | null>(null);
  const [hiScore, setHiScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem("space_vector_hiscore")) || 12300;
    } catch {
      return 12300;
    }
  });
  const xrayRef = useRef<boolean>(true);

  const [telemetry, setTelemetry] = useState<TelemetryState>({
    started: false,
    screenMode: "start",
    score: 0,
    lives: 3,
    wave: 1,
    gameOver: false,
    shipPos: { x: CANVAS_W / 2, y: CANVAS_H - 54, z: 0 },
    shipVel: { x: 0, y: 0, z: 0 },
    hasDiver: false,
    diverU: { x: 0, y: 0, z: 0 },
    diverV: { x: 0, y: 0, z: 0 },
    dotUV: 0,
    angleDeg: 0,
    crossZ: 0,
    targetLocked: false,
  });

  // Mutable game state inside ref for 60fps loop
  const gameRef = useRef({
    shipPos: { x: CANVAS_W / 2, y: CANVAS_H - 54, z: 0 } as Vector3D,
    shipDir: { x: 0, y: 0, z: 0 } as Vector3D,
    shipSpeed: 280,
    lasers: [] as Laser[],
    aliens: createFleet(),
    particles: [] as Particle[],
    stars: createStars(),
    keys: new Set<string>(),
    fireCooldown: 0,
    diveTimer: 1.4,
    formationTime: 0,
    score: 0,
    lives: 3,
    wave: 1,
    started: false,
    screenMode: "start" as ScreenMode,
    warpTimer: 0,
    gameOver: false,
    gameOverTimer: 0,
    invulnTimer: 0,
    mousePos: { x: CANVAS_W / 2, y: CANVAS_H / 2 },
    followerPos: { x: CANVAS_W * 0.72, y: CANVAS_H * 0.76 },
    decorShips: [
      { x: 60, y: 88, speed: 58 },
      { x: 380, y: 470, speed: -72 },
    ],
    meteors: [
      { x: 40, y: 185, vx: 38, vy: 22 },
      { x: 395, y: 95, vx: -42, vy: 28 },
    ],
  });

  useEffect(() => {
    xrayRef.current = xrayMode;
  }, [xrayMode]);

  const startGame = useCallback(() => {
    const g = gameRef.current;
    if (g.screenMode !== "start") return;
    g.screenMode = "warp";
    g.warpTimer = 0.6;
    g.started = true;
    g.gameOver = false;
    g.gameOverTimer = 0;
    setTelemetry((prev) => ({
      ...prev,
      started: true,
      screenMode: "warp",
      gameOver: false,
    }));
  }, []);

  const resetGameState = useCallback((started: boolean) => {
    const g = gameRef.current;
    g.shipPos = { x: CANVAS_W / 2, y: CANVAS_H - 54, z: 0 };
    g.shipDir = { x: 0, y: 0, z: 0 };
    g.lasers = [];
    g.aliens = createFleet();
    g.particles = [];
    g.fireCooldown = 0;
    g.diveTimer = 1.4;
    g.formationTime = 0;
    g.score = 0;
    g.lives = 3;
    g.wave = 1;
    g.started = started;
    g.screenMode = started ? "playing" : "start";
    g.warpTimer = 0;
    g.gameOver = false;
    g.gameOverTimer = 0;
    g.invulnTimer = 0;
    setTelemetry((prev) => ({
      ...prev,
      started,
      screenMode: started ? "playing" : "start",
      score: 0,
      lives: 3,
      wave: 1,
      gameOver: false,
      hasDiver: false,
      targetLocked: false,
    }));
  }, []);

  const restartGame = useCallback(() => {
    resetGameState(true);
  }, [resetGameState]);

  const stopGame = useCallback(() => {
    resetGameState(false);
  }, [resetGameState]);

  const setVirtualKey = useCallback((key: string, active: boolean) => {
    if (active) {
      gameRef.current.keys.add(key);
      setPressedBtn(key);
    } else {
      gameRef.current.keys.delete(key);
      setPressedBtn((prev) => (prev === key ? null : prev));
    }
  }, []);

  // Keyboard handlers (Arrows / A-D / Space / V for X-Ray)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", "Space", " "].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "v" || e.key === "V") {
        setXrayMode((prev) => !prev);
        return;
      }
      if (
        gameRef.current.screenMode === "start" &&
        (e.key === "Enter" || e.key === " ")
      ) {
        startGame();
        return;
      }
      gameRef.current.keys.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      gameRef.current.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [startGame]);

  // Main Game Loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    let uiSyncAccum = 0;

    const spawnExplosion = (pos: Vector3D, baseColor: string) => {
      const g = gameRef.current;
      const colors = [baseColor, "#facc15", "#fb923c", "#ffffff"];
      for (let i = 0; i < 20; i++) {
        const ang = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.3;
        const spd = 60 + Math.random() * 140;
        g.particles.push({
          pos: { ...pos },
          vel: { x: Math.cos(ang) * spd, y: Math.sin(ang) * spd, z: 0 },
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color: colors[i % colors.length],
          size: 2 + Math.random() * 2.5,
        });
      }
    };

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;

      // Warp transition countdown (0.6s -> enters playing)
      if (g.screenMode === "warp") {
        g.warpTimer -= dt;
        if (g.warpTimer <= 0) {
          g.screenMode = "playing";
        }
      }

      // Game Over -> auto-return to Start screen after 1.6s
      if (g.gameOver && g.screenMode === "playing") {
        g.gameOverTimer -= dt;
        if (g.gameOverTimer <= 0) {
          g.shipPos = { x: CANVAS_W / 2, y: CANVAS_H - 54, z: 0 };
          g.shipDir = { x: 0, y: 0, z: 0 };
          g.lasers = [];
          g.aliens = createFleet();
          g.particles = [];
          g.score = 0;
          g.lives = 3;
          g.wave = 1;
          g.started = false;
          g.gameOver = false;
          g.screenMode = "start";
        }
      }

      // 1. Update Input & Ship Movement via somarVetores + multiplicarPorEscalar
      let moveX = 0;
      if (g.keys.has("arrowleft") || g.keys.has("a")) moveX -= 1;
      if (g.keys.has("arrowright") || g.keys.has("d")) moveX += 1;
      g.shipDir = { x: moveX, y: 0, z: 0 };

      if (g.screenMode === "playing" && !g.gameOver) {
        g.shipPos = somarVetores(
          g.shipPos,
          multiplicarPorEscalar(g.shipSpeed * dt, g.shipDir),
        );
        g.shipPos.x = Math.max(28, Math.min(CANVAS_W - 28, g.shipPos.x));

        // Fire laser
        g.fireCooldown = Math.max(0, g.fireCooldown - dt);
        if (g.keys.has(" ") && g.fireCooldown <= 0) {
          g.lasers.push({
            pos: { x: g.shipPos.x, y: g.shipPos.y - 22, z: 0 },
            dir: { x: 0, y: -1, z: 0 },
            speed: 520,
          });
          g.fireCooldown = 0.22;
        }
      }

      if (g.invulnTimer > 0) g.invulnTimer -= dt;

      // 2. Update Lasers via somarVetores + multiplicarPorEscalar
      g.lasers = g.lasers
        .map((l) => ({
          ...l,
          pos: somarVetores(l.pos, multiplicarPorEscalar(l.speed * dt, l.dir)),
        }))
        .filter((l) => l.pos.y > -30);

      // 3. Formation sway & Dive trigger (Subtraction + Normalization)
      g.formationTime += dt;
      const swayX = Math.sin(g.formationTime * 1.6) * 26;

      g.diveTimer -= dt;
      if (g.screenMode === "playing" && !g.gameOver && g.diveTimer <= 0) {
        const formationAliens = g.aliens.filter((a) => a.state === "formation");
        const currentDivers = g.aliens.filter(
          (a) => a.state === "diving",
        ).length;
        if (formationAliens.length > 0 && currentDivers < 2) {
          const chosen =
            formationAliens[Math.floor(Math.random() * formationAliens.length)];
          chosen.state = "diving";
          // Subtração + Normalização até o jogador
          chosen.dir = normalizar(subtrairVetores(g.shipPos, chosen.pos));
        }
        g.diveTimer = Math.max(1.1, 2.4 - g.wave * 0.15);
      }

      // 4. Update Aliens & Pursuit Curve (2D Cross Product + Dot Product)
      let activeDiver: Alien | null = null;
      let diverV: Vector3D = { x: 0, y: 0, z: 0 };
      let diverDot = 0;
      let diverAngle = 0;
      let diverCrossZ = 0;

      for (const alien of g.aliens) {
        if (alien.state === "formation") {
          alien.pos = {
            x: alien.homePos.x + swayX,
            y:
              alien.homePos.y +
              Math.sin(g.formationTime * 3 + alien.homePos.x * 0.05) * 3,
            z: 0,
          };
        } else {
          // Vetor normalizado do alien até a nave
          const toPlayer = normalizar(subtrairVetores(g.shipPos, alien.pos));
          // Produto Vetorial 2D (componente Z indica curva à esquerda/direita)
          const cross = produtoVetorial(alien.dir, toPlayer);
          const turnRate = 2.1 * dt;
          const steerAngle =
            Math.sign(cross.vetor.z) *
            Math.min(turnRate, Math.abs(cross.vetor.z) * turnRate * 2);

          // Rotacionar direção suavemente e renormalizar
          const cosA = Math.cos(steerAngle);
          const sinA = Math.sin(steerAngle);
          alien.dir = normalizar({
            x: alien.dir.x * cosA - alien.dir.y * sinA,
            y: alien.dir.x * sinA + alien.dir.y * cosA,
            z: 0,
          });

          // Movimento via somarVetores + multiplicarPorEscalar
          alien.pos = somarVetores(
            alien.pos,
            multiplicarPorEscalar(alien.diveSpeed * dt, alien.dir),
          );

          if (!activeDiver) {
            activeDiver = alien;
            diverV = toPlayer;
            diverDot = produtoEscalar(alien.dir, toPlayer);
            diverAngle = anguloEntreVetores(alien.dir, toPlayer).graus;
            diverCrossZ = cross.vetor.z;
          }

          // Return to top if passes bottom
          if (alien.pos.y > CANVAS_H + 30) {
            alien.pos = { x: alien.homePos.x + swayX, y: -20, z: 0 };
            alien.state = "formation";
            alien.dir = { x: 0, y: 1, z: 0 };
          }
        }
      }

      // 5. Collisions: Lasers vs Aliens
      const survivingAliens: Alien[] = [];
      const hitLasers = new Set<number>();

      for (const alien of g.aliens) {
        let hit = false;
        for (let li = 0; li < g.lasers.length; li++) {
          if (hitLasers.has(li)) continue;
          const dist = norma(subtrairVetores(g.lasers[li].pos, alien.pos));
          if (dist < 20) {
            hit = true;
            hitLasers.add(li);
            g.score += alien.points;
            if (g.score > hiScore) {
              setHiScore(g.score);
              try {
                localStorage.setItem("space_vector_hiscore", String(g.score));
              } catch {
                // ignore storage errors
              }
            }
            const burstColor =
              alien.type === "red"
                ? "#ef4444"
                : alien.type === "pink"
                  ? "#ff1493"
                  : "#a3e635";
            spawnExplosion(alien.pos, burstColor);
            break;
          }
        }
        if (!hit) {
          survivingAliens.push(alien);
        }
      }
      g.aliens = survivingAliens;
      g.lasers = g.lasers.filter((_, idx) => !hitLasers.has(idx));

      // Collisions: Diving Aliens vs Player
      if (!g.gameOver && g.invulnTimer <= 0) {
        for (const alien of g.aliens) {
          if (alien.state === "diving") {
            const dist = norma(subtrairVetores(alien.pos, g.shipPos));
            if (dist < 24) {
              g.lives -= 1;
              g.invulnTimer = 1.6;
              spawnExplosion(g.shipPos, "#22d3ee");
              alien.state = "formation";
              alien.pos = { x: alien.homePos.x + swayX, y: -20, z: 0 };
              if (g.lives <= 0) {
                g.gameOver = true;
                g.gameOverTimer = 1.6;
              }
              break;
            }
          }
        }
      }

      // Next wave if all aliens cleared
      if (g.aliens.length === 0 && !g.gameOver) {
        g.wave += 1;
        g.aliens = createFleet();
        g.aliens.forEach((a) => {
          a.diveSpeed = 155 + g.wave * 14;
        });
      }

      // Update Particles
      g.particles = g.particles
        .map((p) => ({
          ...p,
          pos: somarVetores(p.pos, multiplicarPorEscalar(dt, p.vel)),
          life: p.life - dt,
        }))
        .filter((p) => p.life > 0);

      // ================= RENDER =================
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = "#050711";
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          const tSec = now / 1000;
          const motionScale = reducedMotion ? 0.15 : 1;

          // 1. Twinkling parallax starfield (warp stretches stars vertically!)
          const isWarp = g.screenMode === "warp";
          const parallaxX =
            g.screenMode === "start"
              ? ((g.mousePos.x - CANVAS_W / 2) / CANVAS_W) * 14 * motionScale
              : 0;
          const parallaxY =
            g.screenMode === "start"
              ? ((g.mousePos.y - CANVAS_H / 2) / CANVAS_H) * 10 * motionScale
              : 0;

          for (const star of g.stars) {
            if (isWarp) {
              star.y += 950 * dt;
              if (star.y > CANVAS_H) {
                star.y = -20;
                star.x = Math.random() * CANVAS_W;
              }
            }
            const alpha =
              0.35 + 0.65 * Math.abs(Math.sin(tSec * star.speed + star.phase));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = star.color;
            const sx = Math.round(star.x - parallaxX * (star.size * 0.5));
            const sy = Math.round(star.y - parallaxY * (star.size * 0.5));
            if (isWarp) {
              ctx.fillRect(sx, sy, Math.ceil(star.size), 24);
            } else {
              ctx.fillRect(sx, sy, Math.ceil(star.size), Math.ceil(star.size));
              // Occasional 4-point pixel sparkle for larger stars
              if (star.size > 2 && alpha > 0.88) {
                ctx.fillRect(sx - 2, sy, 6, 1);
                ctx.fillRect(sx, sy - 2, 1, 6);
              }
            }
          }
          ctx.globalAlpha = 1;

          if (g.screenMode === "start" || g.screenMode === "warp") {
            // Update decorative ships & meteors in start mode
            for (const ship of g.decorShips) {
              ship.x += ship.speed * dt * motionScale;
              if (ship.speed > 0 && ship.x > CANVAS_W + 40) ship.x = -40;
              if (ship.speed < 0 && ship.x < -40) ship.x = CANVAS_W + 40;
              // Exhaust trail
              const trailDir = ship.speed > 0 ? -1 : 1;
              for (let ti = 1; ti <= 5; ti++) {
                ctx.globalAlpha = 1 - ti * 0.17;
                ctx.fillStyle = ti % 2 === 0 ? "#fb923c" : "#facc15";
                ctx.fillRect(
                  Math.round(ship.x + trailDir * (14 + ti * 6)),
                  Math.round(ship.y - 1),
                  4,
                  3,
                );
              }
              ctx.globalAlpha = 1;
              drawPixelSprite(ctx, DECOR_SHIP_SPRITE, ship.x, ship.y, 2);
            }

            // Flaming meteors
            for (const m of g.meteors) {
              m.x += m.vx * dt * motionScale;
              m.y += m.vy * dt * motionScale;
              if (m.y > 540 || m.x < -30 || m.x > CANVAS_W + 30) {
                m.y = 40 + Math.random() * 120;
                m.x = m.vx > 0 ? -20 : CANVAS_W + 20;
              }
              for (let ti = 1; ti <= 4; ti++) {
                ctx.globalAlpha = 0.85 - ti * 0.18;
                ctx.fillStyle = ti % 2 === 0 ? "#ef4444" : "#fb923c";
                ctx.fillRect(
                  Math.round(m.x - m.vx * 0.08 * ti),
                  Math.round(m.y - m.vy * 0.08 * ti),
                  4,
                  4,
                );
              }
              ctx.globalAlpha = 1;
              drawPixelSprite(ctx, DECOR_METEOR_SPRITE, m.x, m.y, 2);
            }

            // 2 Floating Aliens (bobbing + hover wiggle)
            const alien1Pos = {
              x: 78,
              y: 425 + Math.sin(tSec * 2.2) * 8 * motionScale,
            };
            const alien2Pos = {
              x: 402,
              y: 122 + Math.cos(tSec * 2.0) * 8 * motionScale,
            };
            const hover1 =
              Math.hypot(
                g.mousePos.x - alien1Pos.x,
                g.mousePos.y - alien1Pos.y,
              ) < 42;
            const hover2 =
              Math.hypot(
                g.mousePos.x - alien2Pos.x,
                g.mousePos.y - alien2Pos.y,
              ) < 42;

            drawPixelSprite(
              ctx,
              DECOR_UFO_SPRITE,
              alien1Pos.x + (hover1 ? Math.sin(tSec * 24) * 4 : 0),
              alien1Pos.y,
              3,
            );
            drawPixelSprite(
              ctx,
              ALIEN_RED_SPRITE,
              alien2Pos.x + (hover2 ? Math.sin(tSec * 24) * 4 : 0),
              alien2Pos.y,
              2.5,
            );

            // Mouse-following decorative parallax ship
            g.followerPos.x +=
              (g.mousePos.x - g.followerPos.x) * Math.min(1, 3.2 * dt);
            g.followerPos.y +=
              (g.mousePos.y - g.followerPos.y) * Math.min(1, 3.2 * dt);
            drawPixelSprite(
              ctx,
              PLAYER_SHIP_SPRITE,
              g.followerPos.x,
              Math.min(545, Math.max(320, g.followerPos.y)),
              2,
            );

            // Pixel-art Planet Ground & Mountain Silhouette at Bottom
            const groundY = 588;
            const peaks = [
              [0, 588],
              [32, 576],
              [64, 588],
              [108, 568],
              [148, 588],
              [210, 582],
              [250, 588],
              [312, 564],
              [358, 588],
              [412, 574],
              [480, 588],
            ];
            ctx.fillStyle = "#d97706";
            ctx.beginPath();
            ctx.moveTo(0, CANVAS_H);
            for (const [px, py] of peaks) {
              ctx.lineTo(px, py);
            }
            ctx.lineTo(CANVAS_W, CANVAS_H);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#f59e0b";
            ctx.fillRect(0, groundY, CANVAS_W, 18);
            ctx.fillStyle = "#fbbf24";
            ctx.fillRect(0, groundY + 18, CANVAS_W, 16);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(0, groundY + 34, CANVAS_W, 18);

            // Draw click-burst particles on start screen too
            for (const p of g.particles) {
              ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
              ctx.fillStyle = p.color;
              ctx.fillRect(
                Math.round(p.pos.x),
                Math.round(p.pos.y),
                p.size,
                p.size,
              );
            }
            ctx.globalAlpha = 1;
          } else {
            // Draw Aliens
            for (const alien of g.aliens) {
              drawPixelSprite(ctx, alien.sprite, alien.pos.x, alien.pos.y, 2.3);
            }

            // Draw Lasers (elongated yellow neon)
            for (const laser of g.lasers) {
              ctx.save();
              ctx.shadowColor = "#facc15";
              ctx.shadowBlur = 14;
              ctx.fillStyle = "#fef08a";
              ctx.fillRect(laser.pos.x - 2, laser.pos.y - 16, 4, 28);
              ctx.strokeStyle = "#facc15";
              ctx.lineWidth = 1.5;
              ctx.strokeRect(laser.pos.x - 2, laser.pos.y - 16, 4, 28);
              ctx.restore();
            }

            // Draw Particles
            for (const p of g.particles) {
              ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
              ctx.fillStyle = p.color;
              ctx.fillRect(p.pos.x, p.pos.y, p.size, p.size);
            }
            ctx.globalAlpha = 1;

            // Draw Player Ship
            if (
              !g.gameOver &&
              (g.invulnTimer <= 0 || Math.floor(now / 90) % 2 === 0)
            ) {
              drawPixelSprite(
                ctx,
                PLAYER_SHIP_SPRITE,
                g.shipPos.x,
                g.shipPos.y,
                2.7,
              );
            }

            // MODO RAIO-X VETORIAL
            if (xrayRef.current) {
              // Subtle telemetry grid
              ctx.strokeStyle = "rgba(34, 211, 238, 0.06)";
              ctx.lineWidth = 1;
              for (let gx = 40; gx < CANVAS_W; gx += 40) {
                ctx.beginPath();
                ctx.moveTo(gx, 0);
                ctx.lineTo(gx, CANVAS_H);
                ctx.stroke();
              }
              for (let gy = 40; gy < CANVAS_H; gy += 40) {
                ctx.beginPath();
                ctx.moveTo(0, gy);
                ctx.lineTo(CANVAS_W, gy);
                ctx.stroke();
              }

              // Ship velocity vector
              if (Math.abs(g.shipDir.x) > 0) {
                drawVectorArrow(
                  ctx,
                  g.shipPos,
                  g.shipDir,
                  55,
                  "#22d3ee",
                  "v_nave",
                );
              }

              // Laser direction vectors
              for (const laser of g.lasers) {
                drawVectorArrow(
                  ctx,
                  laser.pos,
                  laser.dir,
                  42,
                  "#facc15",
                  "v_tiro",
                );
              }

              // Diving alien vectors (u = current dir, v = vector to player)
              if (activeDiver) {
                drawVectorArrow(
                  ctx,
                  activeDiver.pos,
                  activeDiver.dir,
                  68,
                  "#e879f9",
                  "u (dir)",
                );
                drawVectorArrow(
                  ctx,
                  activeDiver.pos,
                  diverV,
                  68,
                  "#4ade80",
                  "v (alvo)",
                );
              }
            }

            // Game Over Overlay
            if (g.gameOver) {
              ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
              ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
              ctx.textAlign = "center";
              ctx.fillStyle = "#ef4444";
              ctx.font = 'bold 24px "Press Start 2P", monospace';
              ctx.fillText("GAME OVER", CANVAS_W / 2, CANVAS_H / 2 - 12);
              ctx.fillStyle = "#cbd5e1";
              ctx.font = '12px "Inter", sans-serif';
              ctx.fillText(
                "Voltando para a tela inicial...",
                CANVAS_W / 2,
                CANVAS_H / 2 + 24,
              );
            }
          }
        }
      }

      // Sync React telemetry ~15fps so UI stays crisp without React overhead
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.066) {
        uiSyncAccum = 0;
        setTelemetry({
          started: g.started,
          screenMode: g.screenMode,
          score: g.score,
          lives: g.lives,
          wave: g.wave,
          gameOver: g.gameOver,
          shipPos: { ...g.shipPos },
          shipVel: multiplicarPorEscalar(g.shipSpeed, g.shipDir),
          hasDiver: Boolean(activeDiver),
          diverU: activeDiver ? { ...activeDiver.dir } : { x: 0, y: 0, z: 0 },
          diverV: { ...diverV },
          dotUV: diverDot,
          angleDeg: diverAngle,
          crossZ: diverCrossZ,
          targetLocked: Boolean(activeDiver) && diverAngle < 15,
        });
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      gameRef.current.mousePos = {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    [],
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const g = gameRef.current;
      if (g.screenMode !== "start") return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
      const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
      const colors = ["#38bdf8", "#f472b6", "#facc15", "#fb923c", "#34d399"];
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
        const spd = 45 + Math.random() * 110;
        g.particles.push({
          pos: { x, y, z: 0 },
          vel: { x: Math.cos(ang) * spd, y: Math.sin(ang) * spd, z: 0 },
          life: 0.4 + Math.random() * 0.25,
          maxLife: 0.65,
          color: colors[i % colors.length],
          size: 3,
        });
      }
    },
    [],
  );

  return (
    <div className="flex flex-col gap-4 lg:h-full lg:min-h-0 lg:flex-row">
      {/* CONSOLE RETRÔ CINZA COM TELA + CONTROLES FUNCIONAIS */}
      <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 shadow-[var(--shadow-card)] lg:min-h-0">
        <div className="relative flex flex-col items-center rounded-3xl border border-slate-500/35 bg-gradient-to-b from-[#343C4F] to-[#232937] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_40px_-12px_rgba(0,0,0,0.75)] sm:p-4">
          {/* 4 Parafusos nos cantos do console */}
          <span className="absolute left-3 top-3 h-2.5 w-2.5 rounded-full border border-slate-700 bg-slate-400/50 shadow-inner" />
          <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full border border-slate-700 bg-slate-400/50 shadow-inner" />
          <span className="absolute bottom-3 left-3 h-2.5 w-2.5 rounded-full border border-slate-700 bg-slate-400/50 shadow-inner" />
          <span className="absolute bottom-3 right-3 h-2.5 w-2.5 rounded-full border border-slate-700 bg-slate-400/50 shadow-inner" />

          {/* Moldura da telinha */}
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#161B26] bg-black p-1.5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onMouseMove={handleCanvasMouseMove}
              onClick={handleCanvasClick}
              className="pixelated block max-h-[calc(100dvh-285px)] min-h-[280px] w-auto cursor-crosshair rounded-xl bg-black"
            />

            {/* Scanlines sutis e vinheta de vidro */}
            <div className="arcade-scanlines pointer-events-none absolute inset-1.5 rounded-xl opacity-35" />
            <div
              className="pointer-events-none absolute inset-1.5 rounded-xl"
              style={{
                boxShadow: "inset 0 0 36px rgba(0, 0, 0, 0.55)",
              }}
            />

            {/* Overlay de Texto da Tela Inicial (permite clicar no fundo para partículas) */}
            {telemetry.screenMode === "start" && (
              <div className="pointer-events-none absolute inset-1.5 flex flex-col items-center justify-between px-4 pb-16 pt-4 text-center">
                {/* Hi-Score no topo */}
                <div className="flex w-full items-center justify-between px-1">
                  <span className="font-pixel text-[9px] text-[#FACC15] drop-shadow-[0_2px_0_#000] sm:text-[10px]">
                    HI-SCORE {Math.max(hiScore, telemetry.score)}
                  </span>
                  <div className="flex items-center gap-1 text-[#F472B6]">
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    <Heart className="h-3.5 w-3.5 fill-current" />
                  </div>
                </div>

                {/* Título Pixelado com Gradiente */}
                <div className="my-auto flex flex-col items-center">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-white/80" />
                    <span className="font-pixel text-[9px] tracking-widest text-white drop-shadow-[0_2px_0_#000] sm:text-[11px]">
                      GEOMETRIA
                    </span>
                    <span className="h-0.5 w-5 bg-white/80" />
                  </div>

                  <div
                    className="font-pixel bg-gradient-to-b from-[#FEF08A] via-[#F97316] to-[#DC2626] bg-clip-text text-3xl tracking-wider text-transparent sm:text-4xl"
                    style={{
                      filter:
                        "drop-shadow(0 3px 0 #450a0a) drop-shadow(0 0 12px rgba(249, 115, 22, 0.35))",
                    }}
                  >
                    ARCADE
                  </div>

                  {/* Botão piscante [ CLICK TO GO ] */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startGame();
                    }}
                    className="pointer-events-auto mt-7 animate-pulse rounded-md px-3 py-2 font-pixel text-[10px] tracking-wider text-[#FACC15] drop-shadow-[0_2px_0_#000] transition hover:scale-105 hover:text-white sm:text-xs"
                  >
                    [ CLICK TO GO ]
                  </button>
                </div>

                {/* Linha de crédito */}
                <div className="font-pixel text-[7px] tracking-wide text-slate-300/80 drop-shadow-[0_1px_0_#000] sm:text-[8px]">
                  © 2026 GEOMETRIA ANALÍTICA · FEITO POR ISA
                </div>
              </div>
            )}

            {/* Badge de Mira Travada sobre o Arcade */}
            {telemetry.targetLocked &&
              telemetry.screenMode === "playing" &&
              !telemetry.gameOver && (
                <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 animate-pulse rounded-full border border-rose-400/50 bg-rose-500/90 px-3 py-1 font-mono text-xs font-semibold text-white shadow-md">
                  Mira travada (θ = {formatarNum(telemetry.angleDeg, 1)}°)
                </div>
              )}
          </div>

          {/* Deck de Controles do Console (D-Pad à esquerda + 2 Botões à direita) */}
          <div className="mt-3 flex w-full items-center justify-between gap-4 px-2 sm:px-4">
            {/* D-Pad Direcional */}
            <div className="relative grid h-[88px] w-[88px] grid-cols-3 grid-rows-3 select-none">
              <div className="col-start-2 row-start-1 rounded-t-md border-x border-t border-slate-600 bg-[#1B202C]" />
              <button
                type="button"
                aria-label="Mover para a esquerda"
                onPointerDown={() => setVirtualKey("arrowleft", true)}
                onPointerUp={() => setVirtualKey("arrowleft", false)}
                onPointerLeave={() => setVirtualKey("arrowleft", false)}
                onPointerCancel={() => setVirtualKey("arrowleft", false)}
                className={`col-start-1 row-start-2 flex items-center justify-center rounded-l-md border border-slate-600 text-xs font-bold transition ${
                  pressedBtn === "arrowleft"
                    ? "translate-y-[1px] bg-[var(--vec-u)] text-slate-950 shadow-[0_0_12px_var(--vec-u)]"
                    : "bg-[#1B202C] text-slate-300 hover:bg-slate-700"
                }`}
              >
                ◀
              </button>
              <div className="col-start-2 row-start-2 flex items-center justify-center bg-[#1B202C]">
                <span className="h-3 w-3 rounded-full bg-slate-700/80" />
              </div>
              <button
                type="button"
                aria-label="Mover para a direita"
                onPointerDown={() => setVirtualKey("arrowright", true)}
                onPointerUp={() => setVirtualKey("arrowright", false)}
                onPointerLeave={() => setVirtualKey("arrowright", false)}
                onPointerCancel={() => setVirtualKey("arrowright", false)}
                className={`col-start-3 row-start-2 flex items-center justify-center rounded-r-md border border-slate-600 text-xs font-bold transition ${
                  pressedBtn === "arrowright"
                    ? "translate-y-[1px] bg-[var(--vec-u)] text-slate-950 shadow-[0_0_12px_var(--vec-u)]"
                    : "bg-[#1B202C] text-slate-300 hover:bg-slate-700"
                }`}
              >
                ▶
              </button>
              <div className="col-start-2 row-start-3 rounded-b-md border-x border-b border-slate-600 bg-[#1B202C]" />
            </div>

            {/* Centro: Dica rápida de teclado */}
            <div className="hidden flex-col items-center gap-1 text-[10px] text-slate-300/75 sm:flex">
              <span className="font-mono uppercase tracking-widest text-slate-400">
                SPACE VECTOR
              </span>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <kbd className="rounded border border-slate-600 bg-[#1B202C] px-1.5 py-0.5 font-mono">
                  ← →
                </kbd>
                <kbd className="rounded border border-slate-600 bg-[#1B202C] px-1.5 py-0.5 font-mono">
                  Espaço
                </kbd>
                <kbd className="rounded border border-slate-600 bg-[#1B202C] px-1.5 py-0.5 font-mono">
                  V
                </kbd>
              </div>
            </div>

            {/* 2 Botões Redondos de Ação (FIRE e RAIO-X) */}
            <div className="flex items-center gap-3 select-none">
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  aria-label="Ativar ou desativar Raio-X Vetorial"
                  onClick={() => setXrayMode((prev) => !prev)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-[0_4px_0_#0f172a] transition active:translate-y-0.5 active:shadow-none ${
                    xrayMode
                      ? "border-sky-300 bg-[#38BDF8] text-slate-950 shadow-[0_4px_0_#0369a1,0_0_12px_rgba(56,189,248,0.45)]"
                      : "border-slate-500 bg-slate-600 text-slate-200"
                  }`}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <span className="font-mono text-[9px] font-semibold text-slate-300">
                  RAIO-X
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  aria-label="Disparar ou Iniciar"
                  onPointerDown={() => {
                    if (gameRef.current.screenMode === "start") {
                      startGame();
                    } else {
                      setVirtualKey(" ", true);
                    }
                  }}
                  onPointerUp={() => setVirtualKey(" ", false)}
                  onPointerLeave={() => setVirtualKey(" ", false)}
                  onPointerCancel={() => setVirtualKey(" ", false)}
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-2 border-rose-300/80 bg-[#F43F5E] text-white transition ${
                    pressedBtn === " "
                      ? "translate-y-0.5 shadow-[0_0_14px_rgba(244,63,94,0.7)]"
                      : "shadow-[0_4px_0_#881337] hover:brightness-110"
                  }`}
                >
                  <Zap className="h-4 w-4 fill-current" />
                </button>
                <span className="font-mono text-[9px] font-semibold text-slate-300">
                  TIRO
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PAINEL LATERAL DE TELEMETRIA MATEMÁTICA */}
      <aside className="flex min-h-0 flex-col gap-3 lg:w-[400px] xl:w-[420px] lg:shrink-0 lg:overflow-y-auto lg:pr-1">
        {/* Botão Modo Raio-X Vetorial */}
        <button
          onClick={() => setXrayMode((prev) => !prev)}
          className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition duration-150 ${
            xrayMode
              ? "border-[var(--vec-u)]/50 bg-[var(--vec-u)]/10 text-[var(--text-primary)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
          }`}
        >
          <div className="flex items-center gap-3">
            <Eye
              className={`h-5 w-5 shrink-0 ${
                xrayMode ? "text-[var(--vec-u)]" : "text-[var(--text-muted)]"
              }`}
            />
            <div>
              <div className="text-sm font-semibold">
                {xrayMode
                  ? "Modo Raio-X Vetorial ativo"
                  : "Ativar Modo Raio-X Vetorial"}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Vetores em tempo real no Canvas (tecla V)
              </div>
            </div>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
              xrayMode
                ? "bg-[var(--vec-u)] text-slate-950"
                : "bg-[var(--bg-input)] text-[var(--text-muted)]"
            }`}
          >
            {xrayMode ? "ON" : "OFF"}
          </span>
        </button>

        {/* Placar, Vidas, Parar e Reiniciar */}
        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 shadow-[var(--shadow-card)] sm:grid-cols-4">
          <div className="rounded-xl bg-[var(--bg-input)] p-2.5">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Trophy className="h-3.5 w-3.5 text-[var(--vec-w)]" /> Score
            </div>
            <div className="mt-1 font-mono text-xl font-bold leading-none text-[var(--vec-w)]">
              {telemetry.score}
            </div>
          </div>

          <div className="rounded-xl bg-[var(--bg-input)] p-2.5">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Heart className="h-3.5 w-3.5 text-[var(--vec-v)]" /> Vidas
            </div>
            <div className="mt-1 font-mono text-xl font-bold leading-none text-[var(--vec-v)]">
              {telemetry.lives}{" "}
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                W{telemetry.wave}
              </span>
            </div>
          </div>

          <button
            onClick={stopGame}
            disabled={!telemetry.started}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2 text-xs font-medium transition duration-150 ${
              telemetry.started
                ? "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--vec-v)] hover:border-[var(--vec-v)]/60 hover:bg-[var(--vec-v)]/10"
                : "cursor-not-allowed border-transparent bg-[var(--bg-input)]/40 text-[var(--text-muted)] opacity-50"
            }`}
          >
            <Square className="h-4 w-4 fill-current" />
            Parar
          </button>

          <button
            onClick={restartGame}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2 text-xs font-medium text-[var(--vec-u)] transition duration-150 hover:border-[var(--vec-u)]/60 hover:bg-[var(--vec-u)]/10"
          >
            {telemetry.gameOver ? (
              <Play className="h-4 w-4" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}
            Reiniciar
          </button>
        </div>

        {/* Telemetria em Tempo Real de vectorMath.ts */}
        <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Zap className="h-3.5 w-3.5 text-[var(--vec-w)]" /> Telemetria
              vectorMath.ts
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
              60 FPS
            </span>
          </div>

          {/* Nave */}
          <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs leading-relaxed">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">
                Posição da Nave:
              </span>
              <span className="text-[var(--vec-u)]">
                ({formatarNum(telemetry.shipPos.x, 0)},{" "}
                {formatarNum(telemetry.shipPos.y, 0)})
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-[var(--text-secondary)]">
                Velocidade (v_nave):
              </span>
              <span className="text-[var(--vec-w)]">
                ({formatarNum(telemetry.shipVel.x, 0)},{" "}
                {formatarNum(telemetry.shipVel.y, 0)}) px/s
              </span>
            </div>
          </div>

          {/* Alien em Mergulho */}
          <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs leading-relaxed">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-sans text-xs font-semibold text-[var(--text-primary)]">
                <Crosshair className="h-3.5 w-3.5 text-[var(--vec-v)]" /> Alien
                em Mergulho
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-sans text-[11px] font-medium ${
                  telemetry.hasDiver
                    ? "bg-[var(--vec-v)]/15 text-[var(--vec-v)]"
                    : "bg-[var(--bg-card)] text-[var(--text-muted)]"
                }`}
              >
                {telemetry.hasDiver ? "Mergulho" : "Formação"}
              </span>
            </div>

            {telemetry.hasDiver ? (
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">
                    u (direção atual):
                  </span>
                  <span className="text-[var(--vec-v)]">
                    ({formatarNum(telemetry.diverU.x)},{" "}
                    {formatarNum(telemetry.diverU.y)})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">
                    v (alvo normalizado):
                  </span>
                  <span className="text-[var(--vec-res)]">
                    ({formatarNum(telemetry.diverV.x)},{" "}
                    {formatarNum(telemetry.diverV.y)})
                  </span>
                </div>
                <div className="mt-1 flex justify-between border-t border-[var(--border-subtle)] pt-1.5">
                  <span className="text-[var(--text-secondary)]">
                    Prod. Escalar (u · v):
                  </span>
                  <span className="text-[var(--vec-u)]">
                    {formatarNum(telemetry.dotUV, 3)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">
                    Ângulo de Mira (θ):
                  </span>
                  <span
                    className={
                      telemetry.targetLocked
                        ? "text-rose-400"
                        : "text-[var(--vec-w)]"
                    }
                  >
                    {formatarNum(telemetry.angleDeg, 1)}°
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">
                    Prod. Vetorial (u × v)_z:
                  </span>
                  <span
                    className={
                      telemetry.crossZ > 0.01
                        ? "text-[var(--vec-res)]"
                        : telemetry.crossZ < -0.01
                          ? "text-[var(--vec-w)]"
                          : "text-[var(--text-secondary)]"
                    }
                  >
                    {formatarNum(telemetry.crossZ, 3)}{" "}
                    {telemetry.crossZ > 0.01
                      ? "(Esq)"
                      : telemetry.crossZ < -0.01
                        ? "(Dir)"
                        : "(Alinhado)"}
                  </span>
                </div>

                {telemetry.targetLocked && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 font-sans text-xs text-rose-300">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>
                      <strong>Mira travada!</strong> θ &lt; 15° (u · v ≈ 1)
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="font-sans text-xs text-[var(--text-muted)]">
                Aguardando próximo inimigo iniciar mergulho de ataque...
              </p>
            )}
          </div>

          {/* Legenda didática */}
          <div className="rounded-xl bg-[var(--bg-input)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">
              Vetores na lógica do jogo:
            </strong>
            <ul className="mt-1.5 list-inside list-disc space-y-1">
              <li>
                <span className="text-[var(--vec-u)]">Adição + Escalar</span>{" "}
                atualizam posições a cada frame.
              </li>
              <li>
                <span className="text-[var(--vec-res)]">
                  Subtração + Normalização
                </span>{" "}
                apontam o mergulho.
              </li>
              <li>
                <span className="text-[var(--vec-v)]">Prod. Vetorial (Z)</span>{" "}
                define curva à esquerda ou direita.
              </li>
              <li>
                <span className="text-[var(--vec-w)]">Prod. Escalar</span> mede
                o alinhamento da mira (θ).
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
};
