/**
 * LAB-01W Field Scope 01 · CRT Internal Diagnostic Effects
 *
 * Pure Canvas 2D deterministic oscilloscope diagnostic animations for:
 * - 42 Hz  (1200 ms): Maintenance teletype printout (DIAG 042 / ANS=42 / CHECKSUM OK) + lower steady baseline
 * - 404 Hz (1300 ms): Carrier drop (ERR 404 / NO CARRIER), bounded RF noise floor, slow search dot & soft re-lock
 * - 440 Hz (1800 ms): Dual-trace A4 beat convergence (solid + dashed), tilt-coupled reference phase & hairline cursor, A4 REF LOCKED
 */

const TAU = Math.PI * 2;

const DURATION_BY_HZ = {
  42: 1200,
  404: 1300,
  440: 1800,
};

const MONO_FONT_STACK =
  '"JetBrains Mono", "Share Tech Mono", "Consolas", "SFMono-Regular", "Courier New", monospace';

function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  if (edge1 <= edge0) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function parseHexColor(hex) {
  if (typeof hex === 'string') {
    const clean = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
      };
    }
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return {
        r: parseInt(clean[0] + clean[0], 16),
        g: parseInt(clean[1] + clean[1], 16),
        b: parseInt(clean[2] + clean[2], 16),
      };
    }
  }
  // Default to --glow-phosphor (#33FF66)
  return { r: 0x33, g: 0xff, b: 0x66 };
}

function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return {
    r: Math.round(lerp(a.r, b.r, k)),
    g: Math.round(lerp(a.g, b.g, k)),
    b: Math.round(lerp(a.b, b.b, k)),
  };
}

function dimPhosphorRgb(rgb) {
  // Matches LAB-01W Design System ratio (#33FF66 -> #1A6B33 / #FFB000 -> #804A00)
  return {
    r: Math.round(rgb.r * 0.5),
    g: Math.round(rgb.g * 0.42),
    b: Math.round(rgb.b * 0.5),
  };
}

function corePhosphorRgb(rgb) {
  // Subtle warm-mint / warm-amber inner electron beam tint (never pure harsh white)
  const target = rgb.g >= rgb.r ? { r: 215, g: 255, b: 228 } : { r: 255, g: 228, b: 170 };
  return mixRgb(rgb, target, 0.36);
}

function rgba(rgb, alpha) {
  const a = clamp(alpha, 0, 1);
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a.toFixed(4)})`;
}

function extractGrid(grid) {
  if (Array.isArray(grid) && grid.length >= 4) {
    return [
      Number(grid[0]) || 0,
      Number(grid[1]) || 0,
      Number(grid[2]) || 0,
      Number(grid[3]) || 0,
    ];
  }
  if (grid && typeof grid === 'object') {
    return [
      Number(grid.x) || 0,
      Number(grid.y) || 0,
      Number(grid.w ?? grid.width) || 0,
      Number(grid.h ?? grid.height) || 0,
    ];
  }
  return [0, 0, 0, 0];
}

function invokeNormal(ctx, drawNormal, opacity) {
  if (typeof drawNormal !== 'function') return;
  const clamped = clamp(opacity, 0, 1);
  if (clamped <= 0.0005) return;
  ctx.save();
  drawNormal(clamped);
  ctx.restore();
}

/**
 * Draws a multi-pass CRT phosphor path (soft bloom + primary trace + optional fine core).
 */
function strokePhosphorPath(ctx, buildPath, palette, {
  alpha = 1,
  lineWidth = 1.8,
  glowBlur = 8,
  coreRatio = 0.25,
  dash = null,
} = {}) {
  const a = clamp(alpha, 0, 1);
  if (a <= 0.001) return;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (dash && dash.length) {
    ctx.setLineDash(dash);
  } else {
    ctx.setLineDash([]);
  }

  // Pass 1: Soft phosphor halation
  ctx.beginPath();
  buildPath(ctx);
  ctx.strokeStyle = rgba(palette.dim, a * 0.42);
  ctx.lineWidth = lineWidth * 2.15;
  ctx.shadowColor = rgba(palette.main, a * 0.55);
  ctx.shadowBlur = glowBlur;
  ctx.stroke();

  // Pass 2: Main electron trace
  ctx.beginPath();
  buildPath(ctx);
  ctx.strokeStyle = rgba(palette.main, a * 0.92);
  ctx.lineWidth = lineWidth;
  ctx.shadowColor = rgba(palette.main, a * 0.45);
  ctx.shadowBlur = glowBlur * 0.45;
  ctx.stroke();

  // Pass 3: Restrained inner beam filament
  if (coreRatio > 0.01) {
    ctx.beginPath();
    buildPath(ctx);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(palette.core, a * coreRatio);
    ctx.lineWidth = Math.max(0.75, lineWidth * 0.48);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Deterministic band-limited noise value in [-1, 1] without random state or frame counters.
 */
function deterministicNoise(u, timeSec, phaseSeed) {
  const s1 = Math.sin(u * 37.0 + timeSec * 19.3 + phaseSeed * 4.1);
  const s2 = Math.sin(u * 83.0 - timeSec * 31.7 + phaseSeed * 7.7) * 0.65;
  const s3 = Math.cos(u * 149.0 + timeSec * 47.1 - phaseSeed * 11.3) * 0.42;
  const s4 = Math.sin(u * 233.0 - timeSec * 61.9 + s1 * 1.6) * 0.28;
  return (s1 + s2 + s3 + s4) / 2.35;
}

/**
 * 42 Hz (1200 ms): Maintenance Teletype Printout
 * Two lines: "DIAG 042" and "ANS=42 / CHECKSUM OK", character-by-character typing
 * with CRT phosphor persistence decay, plus a steady lower reference baseline.
 */
function render42Hz(ctx, { elapsedMs, grid, palette, phaseCycles, drawNormal }) {
  const duration = DURATION_BY_HZ[42];
  const [gx, gy, gw, gh] = grid;

  const entryT = smoothstep(0, 175, elapsedMs);
  const exitT = smoothstep(930, duration, elapsedMs);
  const effectAlpha = entryT * (1 - exitT);
  const normalOpacity = clamp(1 - entryT + exitT, 0, 1);

  invokeNormal(ctx, drawNormal, normalOpacity);

  if (effectAlpha <= 0.001) {
    return 1;
  }

  const beamWidth = clamp(gh * 0.009, 1.25, 2.5);
  const padX = Math.max(10, gw * 0.06);
  const fontSize = Math.round(clamp(Math.min(gh * 0.112, (gw - padX * 2) / 14.2), 10, 22));

  const line1 = 'DIAG 042';
  const line2 = 'ANS=42 / CHECKSUM OK';

  const line1Start = 105;
  const line1End = 345;
  const line2Start = 410;
  const line2End = 830;

  // Determine active typing impulse for subtle baseline telegraph keying deflection
  let strikeImpulse = 0;
  const l1Step = (line1End - line1Start) / line1.length;
  const l2Step = (line2End - line2Start) / line2.length;

  if (elapsedMs >= line1Start && elapsedMs <= line1End + 45) {
    const localAge = (elapsedMs - line1Start) % l1Step;
    strikeImpulse = Math.exp(-Math.max(0, localAge) / 14);
  } else if (elapsedMs >= line2Start && elapsedMs <= line2End + 45) {
    const localAge = (elapsedMs - line2Start) % l2Step;
    strikeImpulse = Math.exp(-Math.max(0, localAge) / 13);
  }

  // 1. Lower steady diagnostic baseline + micro calibration ticks + keying micro-pulse
  const baseY = gy + gh * 0.73;
  const steps = Math.round(clamp(gw / 3.5, 72, 200));
  const carrierPhase = phaseCycles * TAU;
  const pulseAmp = gh * 0.028 * strikeImpulse;

  strokePhosphorPath(
    ctx,
    (c) => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = gx + u * gw;
        // Localized damped telegraph pulse traveling along the steady baseline
        const packetCenter = 0.18 + ((elapsedMs * 0.0014) % 0.68);
        const dist = (u - packetCenter) / 0.055;
        const packet = Math.exp(-dist * dist) * Math.sin(u * 46 - carrierPhase * 1.5);
        const microHum = Math.sin(u * TAU * 2 + carrierPhase) * (gh * 0.0025);
        const y = baseY + microHum + packet * pulseAmp;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
    },
    palette,
    {
      alpha: effectAlpha * 0.92,
      lineWidth: beamWidth,
      glowBlur: beamWidth * 4.2,
      coreRatio: 0.22,
    }
  );

  // Subtle baseline Vernier ticks
  ctx.save();
  ctx.strokeStyle = rgba(palette.dim, effectAlpha * 0.55);
  ctx.lineWidth = 1;
  const tickCount = 8;
  const tickH = clamp(gh * 0.026, 3, 7);
  ctx.beginPath();
  for (let i = 1; i < tickCount; i++) {
    const tx = gx + (gw * i) / tickCount;
    ctx.moveTo(tx, baseY - tickH * 0.5);
    ctx.lineTo(tx, baseY + tickH);
  }
  ctx.stroke();
  ctx.restore();

  // 2. Teletype character-by-character printing & phosphor persistence decay
  ctx.save();
  ctx.font = `600 ${fontSize}px ${MONO_FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const charAdvance = ctx.measureText('0').width * 1.03;
  const y1 = gy + gh * 0.30;
  const y2 = gy + gh * 0.48;
  const textOriginX = gx + padX;

  // Left diagnostic margin bracket
  const bracketAlpha = effectAlpha * (1 - smoothstep(900, 1140, elapsedMs)) * 0.55;
  if (bracketAlpha > 0.01) {
    const bx = Math.max(gx + 4, textOriginX - Math.max(6, fontSize * 0.48));
    const topY = y1 - fontSize * 0.62;
    const botY = y2 + fontSize * 0.62;
    ctx.strokeStyle = rgba(palette.dim, bracketAlpha);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx + 3, topY);
    ctx.lineTo(bx, topY);
    ctx.lineTo(bx, botY);
    ctx.lineTo(bx + 3, botY);
    ctx.stroke();
  }

  const drawTeletypeRow = (text, rowY, tStart, charStep, decayBaseMs) => {
    let cursorIndex = -1;
    for (let i = 0; i < text.length; i++) {
      const charAppearMs = tStart + i * charStep;
      if (elapsedMs < charAppearMs) break;
      cursorIndex = i;

      const ch = text[i];
      if (ch === ' ') continue;

      const age = elapsedMs - charAppearMs;
      // Warm phosphor strike bloom right as character hits screen
      const strikeBoost = Math.exp(-age / 65);
      // Staggered CRT persistence fade-out so characters evaporate via afterglow
      const decayStart = decayBaseMs + i * 5.5;
      const decayEnd = Math.min(duration - 15, decayStart + 255);
      const decayProgress = smoothstep(decayStart, decayEnd, elapsedMs);
      const persistenceAlpha = Math.pow(1 - decayProgress, 1.45) * effectAlpha;

      if (persistenceAlpha <= 0.004) continue;

      const cx = textOriginX + i * charAdvance;
      const glyphRgb = mixRgb(
        mixRgb(palette.main, palette.dim, decayProgress * 0.65),
        palette.core,
        strikeBoost * 0.42
      );

      ctx.shadowColor = rgba(palette.main, persistenceAlpha * (0.45 + strikeBoost * 0.35));
      ctx.shadowBlur = beamWidth * (3.2 + strikeBoost * 4.0 + decayProgress * 3.5);
      ctx.fillStyle = rgba(glyphRgb, clamp(persistenceAlpha * (0.86 + strikeBoost * 0.14), 0, 1));
      ctx.fillText(ch, cx, rowY);
    }
    return cursorIndex;
  };

  const idx1 = drawTeletypeRow(line1, y1, line1Start, l1Step, 855);
  const idx2 = drawTeletypeRow(line2, y2, line2Start, l2Step, 875);

  // Active teletype phosphor print-head cursor block
  if (elapsedMs >= 85 && elapsedMs <= 935) {
    const cursorFade =
      smoothstep(85, 115, elapsedMs) * (1 - smoothstep(875, 935, elapsedMs)) * effectAlpha;
    if (cursorFade > 0.01) {
      const onSecondRow = elapsedMs >= line1End + 30;
      const activeIdx = onSecondRow ? idx2 + 1 : idx1 + 1;
      const maxCols = onSecondRow ? line2.length : line1.length;
      const col = clamp(activeIdx, 0, maxCols);
      const curX = textOriginX + col * charAdvance + 1;
      const curY = onSecondRow ? y2 : y1;
      const curW = Math.max(4, charAdvance * 0.58);
      const curH = fontSize * 0.86;
      const blink = elapsedMs > line2End ? 0.55 + 0.45 * Math.sin(elapsedMs * 0.035) : 0.85;

      ctx.shadowColor = rgba(palette.main, cursorFade * 0.5);
      ctx.shadowBlur = beamWidth * 3;
      ctx.fillStyle = rgba(palette.main, cursorFade * 0.58 * blink);
      ctx.fillRect(curX, curY - curH * 0.5, curW, curH);
    }
  }

  ctx.restore();

  // Subtle diagnostic loopback telemetry dip on SIG bar, strictly 1 at 0ms and 1200ms
  const sigDip = 0.05 * effectAlpha * (0.5 + 0.5 * strikeImpulse);
  return clamp(1 - sigDip, 0, 1);
}

/**
 * 404 Hz (1300 ms): Lost Carrier (ERR 404 / NO CARRIER)
 * Signal bar drops to 0 briefly; waveform collapses into a bounded low-amplitude
 * noise floor with a slow scanning search dot; catches carrier packet and recovers softly.
 * Strictly zero bright screen flashes.
 */
function render404Hz(ctx, { elapsedMs, grid, palette, phaseCycles, drawNormal }) {
  const duration = DURATION_BY_HZ[404];
  const [gx, gy, gw, gh] = grid;

  const dropIn = smoothstep(0, 210, elapsedMs);
  const recoverOut = smoothstep(950, duration, elapsedMs);
  const normalOpacity = clamp(1 - dropIn + recoverOut, 0, 1);
  const diagnosticAlpha = dropIn * (1 - recoverOut);

  invokeNormal(ctx, drawNormal, normalOpacity);

  // SIG indicator bar envelope: drops smoothly to 0, holds 0 during carrier loss, recovers softly
  const sigDrop = smoothstep(0, 205, elapsedMs);
  const sigRecover = smoothstep(835, 1280, elapsedMs);
  const sigMultiplier = clamp(1 - sigDrop + sigRecover, 0, 1);

  if (diagnosticAlpha <= 0.001) {
    return sigMultiplier;
  }

  const midY = gy + gh * 0.52;
  const beamWidth = clamp(gh * 0.0085, 1.2, 2.35);
  const timeSec = elapsedMs * 0.001;
  const carrierPhase = phaseCycles * TAU;

  // Search dot horizontal sweep: scans slowly across the noise floor and locks onto a packet
  const searchMove = smoothstep(175, 880, elapsedMs);
  const dotNormX = lerp(0.16, 0.72, searchMove);
  const dotX = gx + gw * dotNormX;

  // Acquired signal wavelet envelope (blooms gently around the search dot at ~830ms, never flashes)
  const catchIn = smoothstep(815, 980, elapsedMs);
  const catchWidth = lerp(0.085, 0.48, smoothstep(830, 1180, elapsedMs));
  const noiseAmp = gh * lerp(0.08, 0.036, smoothstep(40, 220, elapsedMs)) * (1 - recoverOut * 0.65);
  const catchAmp = gh * 0.19 * catchIn * (1 - smoothstep(1150, duration, elapsedMs) * 0.35);

  const steps = Math.round(clamp(gw / 3, 84, 220));
  let dotY = midY;

  const sampleTraceY = (u) => {
    // Strictly bounded low-amplitude RF noise floor
    const rawNoise = deterministicNoise(u, timeSec, phaseCycles * 0.25);
    const boundedNoise = clamp(rawNoise, -0.95, 0.95) * noiseAmp;

    // Localized captured carrier wavelet expanding smoothly into recovery
    const dist = (u - dotNormX) / catchWidth;
    const gaussian = Math.exp(-dist * dist);
    const carrierWave = Math.sin(u * TAU * 3.0 - carrierPhase) * catchAmp * gaussian;

    return midY + boundedNoise + carrierWave;
  };

  dotY = sampleTraceY(dotNormX);

  // 1. Bounded RF noise floor + captured carrier packet trace
  const traceAlpha = diagnosticAlpha * lerp(0.54, 0.84, catchIn);
  strokePhosphorPath(
    ctx,
    (c) => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = gx + u * gw;
        const y = sampleTraceY(u);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
    },
    palette,
    {
      alpha: traceAlpha,
      lineWidth: beamWidth * 0.92,
      glowBlur: beamWidth * 3.4,
      coreRatio: 0.12 + catchIn * 0.14,
    }
  );

  // 2. Slow search dot + soft persistence comet trail + delicate open reticle ticks
  const dotEnvelope =
    smoothstep(155, 255, elapsedMs) * (1 - smoothstep(980, 1185, elapsedMs)) * diagnosticAlpha;

  if (dotEnvelope > 0.005) {
    ctx.save();

    // Persistence trail behind the scanning dot
    const trailSpan = gw * 0.11;
    const trailSteps = 14;
    for (let i = 0; i < trailSteps; i++) {
      const frac = i / trailSteps;
      const tx = dotX - (1 - frac) * trailSpan * smoothstep(180, 340, elapsedMs);
      if (tx < gx) continue;
      const tu = clamp((tx - gx) / gw, 0, 1);
      const ty = sampleTraceY(tu);
      const segAlpha = dotEnvelope * frac * frac * 0.34;
      ctx.fillStyle = rgba(palette.main, segAlpha);
      const r = beamWidth * lerp(0.55, 1.15, frac);
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, TAU);
      ctx.fill();
    }

    // Fine tuner reticle ticks framing the search dot (contracts gently on signal catch)
    const bracketHalfH = clamp(gh * lerp(0.085, 0.055, catchIn), 6, 18);
    const bracketHalfW = clamp(gw * 0.014, 3.5, 7);
    ctx.strokeStyle = rgba(palette.dim, dotEnvelope * 0.72);
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Upper tick
    ctx.moveTo(dotX - bracketHalfW, dotY - bracketHalfH);
    ctx.lineTo(dotX + bracketHalfW, dotY - bracketHalfH);
    ctx.moveTo(dotX, dotY - bracketHalfH);
    ctx.lineTo(dotX, dotY - bracketHalfH + 3);
    // Lower tick
    ctx.moveTo(dotX - bracketHalfW, dotY + bracketHalfH);
    ctx.lineTo(dotX + bracketHalfW, dotY + bracketHalfH);
    ctx.moveTo(dotX, dotY + bracketHalfH);
    ctx.lineTo(dotX, dotY + bracketHalfH - 3);
    ctx.stroke();

    // Focused search spot (restrained luminance, zero flash)
    const dotRadius = clamp(beamWidth * (1.45 + catchIn * 0.25), 2.0, 4.4);
    ctx.shadowColor = rgba(palette.main, dotEnvelope * 0.6);
    ctx.shadowBlur = beamWidth * 4.2;
    ctx.fillStyle = rgba(palette.main, dotEnvelope * 0.88);
    ctx.beginPath();
    ctx.arc(dotX, dotY, dotRadius, 0, TAU);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = rgba(palette.core, dotEnvelope * 0.42);
    ctx.beginPath();
    ctx.arc(dotX, dotY, dotRadius * 0.48, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  // 3. Diagnostic text readout: ERR 404 / NO CARRIER
  const textIn = smoothstep(185, 285, elapsedMs);
  const textOut = smoothstep(835, 1065, elapsedMs);
  const textAlpha = textIn * Math.pow(1 - textOut, 1.35) * diagnosticAlpha;

  if (textAlpha > 0.005) {
    const padX = Math.max(10, gw * 0.06);
    const fontSize = Math.round(clamp(Math.min(gh * 0.11, (gw - padX * 2) / 14.5), 10, 21));
    const labelY = gy + gh * 0.26;
    // Gentle carrier-starved breathing modulation (strictly non-flashing: 0.72..0.88)
    const calmPulse = 0.80 + 0.08 * Math.sin(elapsedMs * 0.014);

    ctx.save();
    ctx.font = `600 ${fontSize}px ${MONO_FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const finalAlpha = clamp(textAlpha * calmPulse, 0, 0.86);
    const labelRgb = mixRgb(palette.main, palette.dim, textOut * 0.55);
    ctx.shadowColor = rgba(palette.main, finalAlpha * 0.42);
    ctx.shadowBlur = beamWidth * (3.0 + textOut * 2.8);
    ctx.fillStyle = rgba(labelRgb, finalAlpha);
    ctx.fillText('ERR 404 / NO CARRIER', gx + padX, labelY);
    ctx.restore();
  }

  return sigMultiplier;
}

/**
 * 440 Hz (1800 ms): Calibration Loop (Dual-Trace Beat Convergence -> A4 REF LOCKED)
 * Solid primary sine wave + dashed reference sine wave with slowing beat frequency,
 * converging into one unified bright phosphor trace with "A4 REF LOCKED".
 * Tilt [-1, 1] visibly shifts reference wave phase and a hairline Vernier cursor before lock,
 * automatically returning to center in the tail segment. Deterministic by elapsedMs.
 */
function render440Hz(ctx, { elapsedMs, grid, palette, phaseCycles, tilt, drawNormal }) {
  const duration = DURATION_BY_HZ[440];
  const [gx, gy, gw, gh] = grid;

  const entryT = smoothstep(0, 220, elapsedMs);
  const exitT = smoothstep(1510, duration, elapsedMs);
  const effectAlpha = entryT * (1 - exitT);
  const normalOpacity = clamp(1 - entryT + exitT, 0, 1);

  invokeNormal(ctx, drawNormal, normalOpacity);

  if (effectAlpha <= 0.001) {
    return 1;
  }

  const clampedTilt = Number.isFinite(tilt) ? clamp(tilt, -1, 1) : 0;

  // Beat convergence progress: slows smoothly and locks at 1260ms
  const lockProgress = smoothstep(130, 1260, elapsedMs);
  const unlockFactor = 1 - lockProgress;
  const lockedState = smoothstep(1190, 1300, elapsedMs);

  // Tilt authority: ramps in smoothly after 0ms, full authority during tuning/hold,
  // and automatically centers to 0 in the lock tail segment (1010..1260ms)
  const tiltAuthority =
    smoothstep(0, 160, elapsedMs) * (1 - smoothstep(1010, 1260, elapsedMs));
  const effectiveTilt = clampedTilt * tiltAuthority;

  const midY = gy + gh * 0.50;
  const waveAmp = gh * 0.235;
  const beamWidth = clamp(gh * 0.009, 1.25, 2.5);
  const carrierPhase = phaseCycles * TAU;

  // Spatial cycles across CRT grid: primary = 3.0 cycles, reference detuned before lock
  const baseCycles = 3.0;
  const detuneCycles = 0.62 * unlockFactor;

  // Quadratic remaining-phase curve produces a progressively slowing beat frequency;
  // mild phaseCycles coupling keeps mid-segment holds organically alive while vanishing at lock
  const beatSlip =
    unlockFactor * unlockFactor * 5.6 +
    unlockFactor * Math.sin(carrierPhase * 0.24) * 0.42;

  // Tilt visibly shifts the dashed reference wave phase (±1.35π rad) and subtle dual-trace offset
  const tiltPhaseShift = effectiveTilt * Math.PI * 1.35;
  const totalPhaseDiff = beatSlip + tiltPhaseShift;
  const dualTraceOffsetY =
    unlockFactor * gh * 0.016 + effectiveTilt * gh * 0.032;

  const steps = Math.round(clamp(gw / 3, 90, 240));

  // 1. Dashed Reference Wave (fades seamlessly into the unified locked beam as lockedState -> 1)
  const refAlpha = effectAlpha * lerp(0.86, 0.0, smoothstep(1230, 1340, elapsedMs));
  if (refAlpha > 0.004) {
    const dashLen = clamp(gw * 0.022, 6, 15);
    const gapLen = clamp(gw * 0.014, 4, 10) * lerp(1, 0.2, lockedState);
    strokePhosphorPath(
      ctx,
      (c) => {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = gx + u * gw;
          const phase =
            u * TAU * (baseCycles + detuneCycles) -
            carrierPhase +
            totalPhaseDiff;
          const y = midY + dualTraceOffsetY + Math.sin(phase) * waveAmp;
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      },
      palette,
      {
        alpha: refAlpha,
        lineWidth: Math.max(1.05, beamWidth * 0.86),
        glowBlur: beamWidth * 3.2,
        coreRatio: 0.14,
        dash: [dashLen, gapLen],
      }
    );
  }

  // 2. Solid Primary Wave (intensifies cleanly into a single unified resonant trace on lock)
  strokePhosphorPath(
    ctx,
    (c) => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = gx + u * gw;
        const phase = u * TAU * baseCycles - carrierPhase;
        const y = midY - dualTraceOffsetY * 0.35 + Math.sin(phase) * waveAmp;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
    },
    palette,
    {
      alpha: effectAlpha * lerp(0.88, 0.98, lockedState),
      lineWidth: beamWidth * lerp(0.96, 1.16, lockedState),
      glowBlur: beamWidth * lerp(3.8, 5.4, lockedState),
      coreRatio: lerp(0.20, 0.38, lockedState),
    }
  );

  // 3. Hairline Phase Vernier Scale & Ultra-Fine Phase Cursor (bottom tuning zone)
  const cursorHudAlpha =
    effectAlpha *
    smoothstep(60, 210, elapsedMs) *
    (1 - smoothstep(1500, 1750, elapsedMs));

  if (cursorHudAlpha > 0.005) {
    const midX = gx + gw * 0.5;
    const railY = gy + gh * 0.86;
    const railHalfW = Math.min(gw * 0.27, 150);

    // Cursor position responds prominently to tilt before lock + slight beat pull, centering in tail
    const beatNudge = Math.sin(beatSlip) * unlockFactor * 0.16;
    const cursorNorm = clamp(effectiveTilt * 0.86 + beatNudge, -1, 1);
    const cursorX = midX + cursorNorm * railHalfW;

    ctx.save();

    // Baseline Vernier rail & micro graduation ticks (1px hairline precision)
    ctx.strokeStyle = rgba(palette.dim, cursorHudAlpha * 0.58);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX - railHalfW, railY);
    ctx.lineTo(midX + railHalfW, railY);

    const gradSteps = 8;
    for (let i = -gradSteps; i <= gradSteps; i++) {
      const tx = midX + (i / gradSteps) * railHalfW;
      const isCenter = i === 0;
      const isMajor = i % 4 === 0;
      const th = isCenter ? 5.5 : isMajor ? 3.5 : 2.0;
      ctx.moveTo(tx, railY - th);
      ctx.lineTo(tx, railY + (isCenter ? th : 1.5));
    }
    ctx.stroke();

    // Hairline vertical phase cursor needle (1px crisp phosphor line)
    const needleHalfH = clamp(gh * 0.036, 4.5, 8.5);
    const cursorColor = mixRgb(palette.main, palette.core, lockedState * 0.35);
    ctx.shadowColor = rgba(palette.main, cursorHudAlpha * 0.55);
    ctx.shadowBlur = beamWidth * 2.8;
    ctx.strokeStyle = rgba(cursorColor, cursorHudAlpha * 0.94);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cursorX, railY - needleHalfH);
    ctx.lineTo(cursorX, railY + needleHalfH);
    ctx.stroke();

    // Subtle 1px lock pip at center zero when phase locks
    if (lockedState > 0.02) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rgba(palette.main, cursorHudAlpha * lockedState * 0.68);
      ctx.beginPath();
      ctx.arc(midX, railY, 2.5, 0, TAU);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 4. Phase-lock confirmation readout: A4 REF LOCKED
  const labelIn = smoothstep(1180, 1305, elapsedMs);
  const labelOut = smoothstep(1520, 1765, elapsedMs);
  const labelAlpha = labelIn * Math.pow(1 - labelOut, 1.35) * effectAlpha;

  if (labelAlpha > 0.005) {
    const padX = Math.max(10, gw * 0.06);
    const fontSize = Math.round(clamp(Math.min(gh * 0.112, (gw - padX * 2) / 13.5), 10, 22));
    const labelY = gy + gh * 0.24;
    const labelRgb = mixRgb(
      mixRgb(palette.main, palette.core, (1 - labelOut) * 0.18),
      palette.dim,
      labelOut * 0.55
    );

    ctx.save();
    ctx.font = `600 ${fontSize}px ${MONO_FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.shadowColor = rgba(palette.main, labelAlpha * 0.5);
    ctx.shadowBlur = beamWidth * (3.4 + labelOut * 2.6);
    ctx.fillStyle = rgba(labelRgb, labelAlpha * 0.92);
    ctx.fillText('A4 REF LOCKED', gx + padX, labelY);
    ctx.restore();
  }

  // SIG multiplier reflects phase coherence before lock, locking solidly to 1.0
  const phaseAlignment = 0.5 + 0.5 * Math.cos(totalPhaseDiff);
  const tuningSig = lerp(0.82, 0.97, phaseAlignment);
  const rawSig = lerp(tuningSig, 1.0, lockedState);
  return clamp(lerp(1.0, rawSig, effectAlpha), 0, 1);
}

/**
 * Sole exported entry point for LAB-01W CRT diagnostic animations.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} options
 * @param {number} options.hz - Diagnostic preset frequency (42, 404, 440)
 * @param {number} options.elapsedMs - Deterministic elapsed milliseconds (>= 0)
 * @param {number[]} options.grid - Logical CRT waveform area [x, y, w, h]
 * @param {string} options.color - Active phosphor hex color ('#33ff66' | '#ffb000')
 * @param {number} options.phaseCycles - Continuously accumulating normal waveform phase cycles
 * @param {number} options.tilt - Processed screen tilt coefficient [-1, 1] (used only by 440 Hz)
 * @param {(opacity: number) => void} options.drawNormal - Callback drawing normal waveform at [0..1] opacity
 * @returns {number} SIG indicator bar multiplier in [0, 1]
 */
export function drawDiagnosticEffect(ctx, options = {}) {
  if (!ctx) return 1;

  const {
    hz,
    elapsedMs = 0,
    grid,
    color = '#33ff66',
    phaseCycles = 0,
    tilt = 0,
    drawNormal,
  } = options || {};

  const rect = extractGrid(grid);
  const [gx, gy, gw, gh] = rect;
  if (!(gw > 0 && gh > 0)) {
    return 1;
  }

  const presetHz = Number(hz);
  const duration = DURATION_BY_HZ[presetHz];
  const tMs = Number.isFinite(elapsedMs) ? elapsedMs : 0;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(gx, gy, gw, gh);
    ctx.clip();

    // Strict 0ms and end-frame continuity: draw untouched normal waveform at 1.0 opacity
    if (!duration || tMs <= 0 || tMs >= duration) {
      invokeNormal(ctx, drawNormal, 1);
      return 1;
    }

    const mainRgb = parseHexColor(color);
    const palette = {
      main: mainRgb,
      dim: dimPhosphorRgb(mainRgb),
      core: corePhosphorRgb(mainRgb),
    };

    const safePhase = Number.isFinite(phaseCycles) ? phaseCycles : 0;

    if (presetHz === 42) {
      return render42Hz(ctx, {
        elapsedMs: tMs,
        grid: rect,
        palette,
        phaseCycles: safePhase,
        drawNormal,
      });
    }

    if (presetHz === 404) {
      return render404Hz(ctx, {
        elapsedMs: tMs,
        grid: rect,
        palette,
        phaseCycles: safePhase,
        drawNormal,
      });
    }

    if (presetHz === 440) {
      return render440Hz(ctx, {
        elapsedMs: tMs,
        grid: rect,
        palette,
        phaseCycles: safePhase,
        tilt,
        drawNormal,
      });
    }

    invokeNormal(ctx, drawNormal, 1);
    return 1;
  } finally {
    ctx.restore();
  }
}
