import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { drawDiagnosticEffect } from '../lib/diagnosticEffects'
import {
  CHARGE_BUGLE_NOTES,
  SPY_MORSE_PULSES,
  playChargeBugle,
  playSpyMorse700Hz,
  type ActiveAudioHandle,
} from '../lib/radioEasterEggs'

const waveLabels = ['SINE', 'SQR', 'PULSE'] as const

type EasterEggId = '42' | '50' | '100' | '233' | '256' | '404' | '440' | '466' | '700'

interface ActiveEasterEgg {
  id: EasterEggId
  startedAt: number
  durationMs: number
  label: string
}

const EGG_META: Record<
  EasterEggId,
  { durationMs: number; label: string; hz: number; readout: string; tooltip: string }
> = {
  '42': {
    durationMs: 2400,
    label: 'DIAG 042 · ANS=42 · CHECKSUM OK',
    hz: 42,
    readout: '42.0 Hz',
    tooltip: '校准频点 42 Hz',
  },
  '50': {
    durationMs: 2300,
    label: '50.0 Hz 市电锁定 · 去吃白米饭了',
    hz: 50,
    readout: '50.0 Hz',
    tooltip: '校准频点 50 Hz · 市电工频',
  },
  '100': {
    durationMs: 2500,
    label: '100 Hz 全波整流纹波 · 丞相，起峰了！',
    hz: 100,
    readout: '100.0 Hz',
    tooltip: '校准频点 100 Hz · 整流纹波',
  },
  '233': {
    durationMs: 2400,
    label: '233 Hz 谐波连跳 · 受不了，直接投降',
    hz: 233,
    readout: '233.0 Hz',
    tooltip: '校准频点 233 Hz',
  },
  '256': {
    durationMs: 2400,
    label: '256 Hz (2^8) 科学C4 · Lean 已验',
    hz: 256,
    readout: '256.0 Hz',
    tooltip: '校准频点 256 Hz',
  },
  '404': {
    durationMs: 2600,
    label: 'ERR 404 · NO CARRIER · 搜寻信号',
    hz: 404,
    readout: '404.0 Hz',
    tooltip: '校准频点 404 Hz · 载波丢失',
  },
  '440': {
    durationMs: 3200,
    label: '440 Hz A4 REF · 划过CRT微调锁相',
    hz: 440,
    readout: '440.0 Hz',
    tooltip: '校准频点 440 Hz · 标准音 A4',
  },
  '466': {
    durationMs: 6550,
    label: '466 Hz 8-BIT 军号 · 全军出击！',
    hz: 466,
    readout: '466.2 Hz',
    tooltip: '466 Hz · 8-bit 电子冲锋号（有声彩蛋）',
  },
  '700': {
    durationMs: 5000,
    label: '700 Hz CW 密电 · 深海呼叫，速撤！',
    hz: 700,
    readout: '700.0 Hz',
    tooltip: '700 Hz · 谍战短波 CW 摩斯电码（有声彩蛋）',
  },
}

const DIAG_CYCLE: EasterEggId[] = ['42', '50', '100', '233', '256', '404', '440', '466', '700']

const KNOB_FREQ_PRESETS: { hz: number; angle: number; eggId?: EasterEggId }[] = [
  { hz: 80, angle: -110 },
  { hz: 220, angle: -55 },
  { hz: 466, angle: 0, eggId: '466' },
  { hz: 560, angle: 55 },
  { hz: 700, angle: 110, eggId: '700' },
]

/** 圆润一字小铆钉（Q 萌微立体四角装饰） */
function CuteRivet({ className, angle }: { className: string; angle: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={`pointer-events-none absolute h-2.5 w-2.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)] ${className}`}
    >
      <circle cx="6" cy="6" r="5" fill="#2a3126" />
      <circle cx="6" cy="5.6" r="4.1" fill="#637059" />
      <path d="M3.2 4.2 A3.3 3.3 0 0 1 8.4 3.4" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1" strokeLinecap="round" />
      <g transform={`rotate(${angle} 6 6)`}>
        <line x1="3.4" y1="6" x2="8.6" y2="6" stroke="#23291f" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** 迷你矢量波形图标 */
function MiniWaveIcon({ waveIdx, color }: { waveIdx: 0 | 1 | 2; color: string }) {
  return (
    <svg viewBox="0 0 24 14" className="h-3.5 w-6" aria-hidden="true">
      {waveIdx === 0 && (
        <path
          d="M2 7 C5 1.5, 9 1.5, 12 7 C15 12.5, 19 12.5, 22 7"
          fill="none"
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {waveIdx === 1 && (
        <path
          d="M2 10 H6 V3 H13 V10 H18 V3 H22"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {waveIdx === 2 && (
        <path
          d="M2 10 H6 L8 2.5 L10 10 H15 L17 2.5 L19 10 H22"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

/**
 * LAB-01W Pocket · 立体平面 Q 萌原子朋克废土示波终端（纯连续 20–760 Hz + 9 个频率彩蛋）
 */
export function AtompunkOscilloscope() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const eggAudioRef = useRef<ActiveAudioHandle | null>(null)
  const holdTimerRef = useRef<number | null>(null)
  const didHoldRef = useRef(false)
  const tiltRef = useRef(0)

  const [paletteIdx, setPaletteIdx] = useState<0 | 1>(0) // 0: #33FF66 磷光绿, 1: #FFB000 琥珀橙
  const [waveIdx, setWaveIdx] = useState<0 | 1 | 2>(0) // 0: SINE, 1: SQR, 2: PULSE
  const [knobStep, setKnobStep] = useState<number>(1) // 0..4 对应 KNOB_FREQ_PRESETS
  const [tunerHz, setTunerHz] = useState<number>(120) // 20..760 Hz 连续频谱
  const [soundOn, setSoundOn] = useState<boolean>(false)
  const [sigBars, setSigBars] = useState<number>(6)
  const [diagCycleIdx, setDiagCycleIdx] = useState<number>(0)
  const [activeEgg, setActiveEgg] = useState<ActiveEasterEgg | null>(null)

  const activeEggRef = useRef<ActiveEasterEgg | null>(null)
  activeEggRef.current = activeEgg

  const phosphorHex = paletteIdx === 0 ? '#33FF66' : '#FFB000'
  const coreHex = paletteIdx === 0 ? '#E8FFEF' : '#FFF4D4'
  const dimHex = paletteIdx === 0 ? '#1A6B33' : '#804A00'
  const isPlayingSpecialAudio = activeEgg?.id === '466' || activeEgg?.id === '700'

  const stopEggAudio = () => {
    if (eggAudioRef.current) {
      eggAudioRef.current.stop()
      eggAudioRef.current = null
    }
  }

  const triggerEasterEgg = (id: EasterEggId) => {
    stopEggAudio()
    const meta = EGG_META[id]
    setTunerHz(meta.hz)
    setActiveEgg({
      id,
      startedAt: performance.now(),
      durationMs: meta.durationMs,
      label: meta.label,
    })

    // 466 Hz 解放军冲锋号 & 700 Hz 谍战 CW 摩斯电码：切到即直接奏响！
    if (id === '466') {
      eggAudioRef.current = playChargeBugle()
    } else if (id === '700') {
      eggAudioRef.current = playSpyMorse700Hz()
    }
  }

  useEffect(() => {
    return () => {
      stopEggAudio()
    }
  }, [])

  useEffect(() => {
    if (!activeEgg) return
    const timer = window.setTimeout(() => {
      setActiveEgg((curr) => (curr?.startedAt === activeEgg.startedAt ? null : curr))
      if (activeEgg.id === '466' || activeEgg.id === '700') {
        stopEggAudio()
      }
    }, activeEgg.durationMs + 150)
    return () => window.clearTimeout(timer)
  }, [activeEgg])

  // 真实对应 Hz 音频合成
  useEffect(() => {
    if (!soundOn) {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.04)
      }
      const timer = window.setTimeout(() => {
        try {
          oscRef.current?.stop()
          oscRef.current?.disconnect()
          gainRef.current?.disconnect()
          audioCtxRef.current?.close()
        } catch {
          // ignore
        }
        oscRef.current = null
        gainRef.current = null
        audioCtxRef.current = null
      }, 100)
      return () => window.clearTimeout(timer)
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = waveIdx === 1 ? 'square' : waveIdx === 2 ? 'sawtooth' : 'sine'
    osc.frequency.value = Math.max(55, tunerHz)
    gain.gain.value = waveIdx === 1 ? 0.013 : 0.024

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()

    audioCtxRef.current = ctx
    oscRef.current = osc
    gainRef.current = gain

    return () => {
      try {
        osc.stop()
        osc.disconnect()
        gain.disconnect()
        ctx.close()
      } catch {
        // ignore
      }
    }
  }, [soundOn, waveIdx])

  useEffect(() => {
    if (soundOn && oscRef.current && gainRef.current && audioCtxRef.current) {
      const isSpecialAudio = activeEgg?.id === '466' || activeEgg?.id === '700'
      const targetGain = isSpecialAudio ? 0.0001 : waveIdx === 1 ? 0.013 : 0.024
      gainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.03)
      const audibleHz = tunerHz < 55 ? tunerHz * 2 : tunerHz
      oscRef.current.frequency.setTargetAtTime(audibleHz, audioCtxRef.current.currentTime, 0.05)
    }
  }, [tunerHz, soundOn, activeEgg, waveIdx])

  // 60fps CRT 主渲染循环（带柔光电子束光点与真实荧光层次）
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let phaseCycles = 0
    let lastTime = performance.now()
    let lastSigUpdate = 0

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr)
        canvas.height = Math.floor(h * dpr)
      }

      ctx.save()
      ctx.scale(dpr, dpr)

      // 1. 深邃曲面 CRT 玻璃荧光底色
      const bgGrad = ctx.createRadialGradient(w * 0.48, h * 0.46, 6, w * 0.5, h * 0.5, w * 0.72)
      bgGrad.addColorStop(0, paletteIdx === 0 ? '#0d2616' : '#221709')
      bgGrad.addColorStop(0.75, paletteIdx === 0 ? '#07160c' : '#130d05')
      bgGrad.addColorStop(1, '#040a06')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      // 2. 精密示波器圆润刻度网格 + 中轴小十字刻度
      const padX = 9
      const padY = 7
      const gw = w - padX * 2
      const gh = h - padY * 2
      ctx.strokeStyle = paletteIdx === 0 ? 'rgba(51, 255, 102, 0.12)' : 'rgba(255, 176, 0, 0.12)'
      ctx.lineWidth = 1
      for (let i = 1; i < 8; i++) {
        const x = Math.round(padX + (gw / 8) * i) + 0.5
        ctx.beginPath()
        ctx.moveTo(x, padY)
        ctx.lineTo(x, padY + gh)
        ctx.stroke()
      }
      for (let j = 1; j < 4; j++) {
        const y = Math.round(padY + (gh / 4) * j) + 0.5
        ctx.beginPath()
        ctx.moveTo(padX, y)
        ctx.lineTo(padX + gw, y)
        ctx.stroke()
      }
      // 中轴线与细微标尺短刻度
      const cx = Math.round(padX + gw * 0.5) + 0.5
      const cy = Math.round(padY + gh * 0.5) + 0.5
      ctx.strokeStyle = paletteIdx === 0 ? 'rgba(51, 255, 102, 0.24)' : 'rgba(255, 176, 0, 0.24)'
      ctx.beginPath()
      ctx.moveTo(padX, cy)
      ctx.lineTo(padX + gw, cy)
      ctx.moveTo(cx, padY)
      ctx.lineTo(cx, padY + gh)
      for (let t = 1; t < 16; t++) {
        const tx = padX + (gw / 16) * t
        ctx.moveTo(tx, cy - 2.5)
        ctx.lineTo(tx, cy + 2.5)
      }
      ctx.stroke()

      const freqSpeed = 0.65 + knobStep * 0.42 + (tunerHz / 760) * 1.45
      phaseCycles += dt * freqSpeed

      const drawNormal = (opacity: number) => {
        if (opacity <= 0.005) return
        ctx.save()
        const midY = padY + gh * 0.5
        const amp = gh * 0.31
        const cycles = 1.6 + (tunerHz / 120) * 1.4

        const sampleY = (u: number) => {
          const angle = (u * cycles + phaseCycles) * Math.PI * 2
          let val = 0
          if (waveIdx === 0) {
            val = Math.sin(angle)
          } else if (waveIdx === 1) {
            val = Math.tanh(Math.sin(angle) * 6.5)
          } else {
            const frac = ((u * cycles + phaseCycles) % 1 + 1) % 1
            val = frac < 0.14 ? Math.sin((frac / 0.14) * Math.PI) * 1.15 : -0.18
          }
          return midY - val * amp
        }

        const buildTrace = () => {
          ctx.beginPath()
          for (let px = 0; px <= gw; px += 2) {
            const x = padX + px
            const y = sampleY(px / gw)
            if (px === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
        }

        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        // 外层柔和磷光余辉
        buildTrace()
        ctx.strokeStyle = phosphorHex
        ctx.lineWidth = 4.5
        ctx.shadowColor = phosphorHex
        ctx.shadowBlur = 12
        ctx.globalAlpha = opacity * 0.28
        ctx.stroke()

        // 中层饱满荧光体
        buildTrace()
        ctx.lineWidth = 2.2
        ctx.shadowBlur = 5
        ctx.globalAlpha = opacity * 0.92
        ctx.stroke()

        // 中心高光电子束亮芯
        buildTrace()
        ctx.strokeStyle = coreHex
        ctx.lineWidth = 0.95
        ctx.shadowBlur = 0
        ctx.globalAlpha = opacity * 0.82
        ctx.stroke()

        // Q 萌动态电子束游标小光点（顺滑扫过波形）
        const dotU = (phaseCycles * 0.36) % 1
        const dotX = padX + dotU * gw
        const dotY = sampleY(dotU)
        ctx.beginPath()
        ctx.fillStyle = coreHex
        ctx.shadowColor = phosphorHex
        ctx.shadowBlur = 10
        ctx.globalAlpha = opacity * 0.95
        ctx.arc(dotX, dotY, 2.5, 0, Math.PI * 2)
        ctx.fill()

        ctx.restore()
      }

      // 3. 渲染 9 个频率彩蛋
      let sigMultiplier = 1
      const egg = activeEggRef.current
      if (egg) {
        const elapsed = now - egg.startedAt
        if (egg.id === '42' || egg.id === '404' || egg.id === '440') {
          const baseDur = egg.id === '42' ? 1200 : egg.id === '404' ? 1300 : 1800
          const scaledElapsed = Math.min(baseDur - 1, (elapsed / egg.durationMs) * baseDur)
          sigMultiplier = drawDiagnosticEffect(ctx, {
            hz: Number(egg.id),
            elapsedMs: scaledElapsed,
            grid: [padX, padY, gw, gh],
            color: phosphorHex,
            phaseCycles,
            tilt: tiltRef.current,
            drawNormal,
          })
        } else if (egg.id === '50') {
          drawNormal(0.95)
          ctx.font = '600 9.5px "JetBrains Mono", monospace'
          ctx.fillStyle = phosphorHex
          ctx.fillText('MAINS 50.0 Hz · SYNC LOCKED', padX + 6, padY + 13)
          sigMultiplier = 1
        } else if (egg.id === '100') {
          const baseY = padY + gh * 0.76
          const amp = gh * 0.5
          ctx.beginPath()
          ctx.strokeStyle = '#FFB000'
          ctx.lineWidth = 2.2
          ctx.shadowColor = '#FFB000'
          ctx.shadowBlur = 8
          for (let px = 0; px <= gw; px += 2) {
            const u = px / gw
            const dome = Math.abs(Math.sin((u * 4 + phaseCycles * 0.65) * Math.PI))
            const ripple = Math.pow(dome, 0.7) * amp
            const y = baseY - ripple
            if (px === 0) ctx.moveTo(padX + px, y)
            else ctx.lineTo(padX + px, y)
          }
          ctx.stroke()
          ctx.shadowBlur = 0
          ctx.font = '600 9.5px "JetBrains Mono", monospace'
          ctx.fillStyle = '#FFB000'
          ctx.fillText('100 Hz RIPPLE (2x50Hz) · PEAK!', padX + 6, padY + 13)
          sigMultiplier = 0.85
        } else if (egg.id === '233') {
          const midY = padY + gh * 0.52
          ctx.beginPath()
          ctx.strokeStyle = phosphorHex
          ctx.lineWidth = 2
          ctx.shadowColor = phosphorHex
          ctx.shadowBlur = 7
          for (let px = 0; px <= gw; px += 2) {
            const u = px / gw
            const burst = Math.sin((u * 3 + phaseCycles * 0.8) * Math.PI * 2) > 0 ? 1 : 0.25
            const carrier = Math.sin((u * 14 + phaseCycles * 2.2) * Math.PI * 2)
            const y = midY - carrier * burst * gh * 0.34
            if (px === 0) ctx.moveTo(padX + px, y)
            else ctx.lineTo(padX + px, y)
          }
          ctx.stroke()
          ctx.shadowBlur = 0
          ctx.font = '600 9.5px "JetBrains Mono", monospace'
          ctx.fillStyle = phosphorHex
          ctx.fillText('CH-233 Hz · GG SURRENDER', padX + 6, padY + 13)
          sigMultiplier = 1
        } else if (egg.id === '256') {
          const bits = [1, 0, 0, 0, 0, 0, 0, 0]
          const stepW = gw / bits.length
          const hiY = padY + gh * 0.26
          const loY = padY + gh * 0.72
          const shift = Math.floor(phaseCycles * 2) % bits.length

          ctx.beginPath()
          ctx.strokeStyle = phosphorHex
          ctx.lineWidth = 2.1
          ctx.shadowColor = phosphorHex
          ctx.shadowBlur = 7
          for (let i = 0; i < bits.length; i++) {
            const bit = bits[(i + shift) % bits.length]
            const y = bit ? hiY : loY
            const x0 = padX + i * stepW
            const x1 = x0 + stepW
            if (i === 0) ctx.moveTo(x0, y)
            else ctx.lineTo(x0, y)
            ctx.lineTo(x1, y)
          }
          ctx.stroke()
          ctx.shadowBlur = 0
          ctx.font = '600 9.5px "JetBrains Mono", monospace'
          ctx.fillStyle = phosphorHex
          ctx.fillText('256 Hz = 0b10000000 · C4 OK', padX + 6, padY + 13)
          sigMultiplier = 1
        } else if (egg.id === '466') {
          const tSec = elapsed / 1000
          let activeNote: (typeof CHARGE_BUGLE_NOTES)[number] | null = null
          let rhythmText = ''
          for (const n of CHARGE_BUGLE_NOTES) {
            if (tSec >= n.startSec) {
              rhythmText += n.sym
              if (tSec <= n.startSec + n.durSec) {
                activeNote = n
              }
            }
          }
          const noteAmp = activeNote ? gh * 0.34 : gh * 0.055
          const noteCycles = activeNote ? 3.2 + (activeNote.freq / 240) * 1.45 : 2.6
          const midY = padY + gh * 0.58

          ctx.beginPath()
          ctx.strokeStyle = activeNote ? '#FFB000' : phosphorHex
          ctx.lineWidth = activeNote ? 2.1 : 1.3
          ctx.shadowColor = activeNote ? '#ff5533' : phosphorHex
          ctx.shadowBlur = activeNote ? 10 : 4
          let prevY = midY
          for (let px = 0; px <= gw; px += 4) {
            const u = px / gw
            const win = 0.45 + 0.55 * Math.sin(u * Math.PI)
            const frac = ((u * noteCycles + phaseCycles * 2.2) % 1 + 1) % 1
            const rawPulse = frac < 0.25 ? 1 : -0.68
            const quantized = Math.round(rawPulse * win * 4) / 4
            const y = midY - quantized * noteAmp
            if (px === 0) {
              ctx.moveTo(padX + px, y)
            } else {
              ctx.lineTo(padX + px, prevY)
              ctx.lineTo(padX + px, y)
            }
            prevY = y
          }
          ctx.stroke()

          ctx.shadowBlur = 0
          ctx.font = '600 9px "JetBrains Mono", monospace'
          ctx.fillStyle = '#FFB000'
          const shownRhythm = rhythmText.slice(-18)
          ctx.fillText(
            `8-BIT BUGLE ${activeNote ? `${Math.round(activeNote.freq)}Hz` : 'READY'}  ${shownRhythm}`,
            padX + 6,
            padY + 12,
          )

          const titlePulse = activeNote ? 1 : 0.72
          ctx.save()
          ctx.font = '900 18px "Microsoft YaHei", "PingFang SC", sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.shadowColor = '#ff3b2f'
          ctx.shadowBlur = activeNote ? 14 : 6
          ctx.fillStyle = `rgba(255, 198, 64, ${titlePulse})`
          ctx.fillText('全军出击！', padX + gw * 0.5, padY + gh * 0.44)
          ctx.restore()

          sigMultiplier = activeNote ? 1 : 0.45
        } else if (egg.id === '700') {
          const tSec = elapsed / 1000
          let keyDown = false
          let codeStream = ''
          let lastChar = ''
          for (const p of SPY_MORSE_PULSES) {
            if (tSec >= p.startSec) {
              if (lastChar && lastChar !== p.char) {
                codeStream += p.char === 'S' && lastChar === 'Q' ? ' / ' : ' '
              }
              codeStream += p.sym === '.' ? '·' : '—'
              lastChar = p.char
              if (tSec <= p.startSec + p.durSec) {
                keyDown = true
              }
            }
          }

          const midY = padY + gh * 0.56
          const envAmp = keyDown ? gh * 0.31 : gh * 0.032

          ctx.beginPath()
          ctx.strokeStyle = phosphorHex
          ctx.lineWidth = keyDown ? 2.1 : 1.2
          ctx.shadowColor = phosphorHex
          ctx.shadowBlur = keyDown ? 9 : 3
          for (let px = 0; px <= gw; px += 2) {
            const u = px / gw
            const rfNoise =
              (Math.sin(u * 91 + tSec * 37) + Math.cos(u * 157 - tSec * 53)) * 0.5
            const cwWave = Math.sin((u * 18 + phaseCycles * 3.4) * Math.PI * 2)
            const y = midY - (keyDown ? cwWave * envAmp : rfNoise * envAmp)
            if (px === 0) ctx.moveTo(padX + px, y)
            else ctx.lineTo(padX + px, y)
          }
          ctx.stroke()

          ctx.shadowBlur = 0
          ctx.font = '600 9.5px "JetBrains Mono", monospace'
          ctx.fillStyle = keyDown ? '#ff5c4d' : '#9aa893'
          ctx.fillText(keyDown ? '● TX 700Hz' : '○ RX 700Hz', padX + 6, padY + 12)

          ctx.fillStyle = phosphorHex
          ctx.fillText(codeStream.slice(-22), padX + 76, padY + 12)

          const plain = '密电破译：深海呼叫，速撤！'
          const revealCount = Math.min(
            plain.length,
            Math.max(0, Math.floor(((tSec - 0.9) / 2.8) * plain.length)),
          )
          if (revealCount > 0) {
            ctx.save()
            ctx.font = '700 12px "Microsoft YaHei", "PingFang SC", sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.shadowColor = phosphorHex
            ctx.shadowBlur = 8
            ctx.fillStyle = '#e7ffef'
            ctx.fillText(plain.slice(0, revealCount), padX + gw * 0.5, padY + gh * 0.42)
            ctx.restore()
          }

          sigMultiplier = keyDown ? 1 : 0.35
        }
      } else {
        drawNormal(1)
      }

      if (now - lastSigUpdate > 120) {
        lastSigUpdate = now
        setSigBars(Math.max(1, Math.round(sigMultiplier * 6)))
      }

      ctx.restore()
      animId = window.requestAnimationFrame(drawFrame)
    }

    animId = window.requestAnimationFrame(drawFrame)
    return () => window.cancelAnimationFrame(animId)
  }, [paletteIdx, waveIdx, knobStep, tunerHz, phosphorHex, coreHex])

  // FREQ 旋钮：短按依次切 80 / 220 / 466(冲锋号) / 560 / 700(摩斯电码)，长按 0.4s 巡检全部 9 个彩蛋
  const handleKnobPointerDown = () => {
    didHoldRef.current = false
    holdTimerRef.current = window.setTimeout(() => {
      didHoldRef.current = true
      const nextEgg = DIAG_CYCLE[diagCycleIdx % DIAG_CYCLE.length]
      setDiagCycleIdx((i) => (i + 1) % DIAG_CYCLE.length)
      triggerEasterEgg(nextEgg)
    }, 420)
  }

  const handleKnobPointerUp = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
    if (!didHoldRef.current) {
      const nextStep = (knobStep + 1) % KNOB_FREQ_PRESETS.length
      setKnobStep(nextStep)
      const preset = KNOB_FREQ_PRESETS[nextStep]
      if (preset.eggId) {
        triggerEasterEgg(preset.eggId)
      } else {
        stopEggAudio()
        setTunerHz(preset.hz)
        setActiveEgg(null)
      }
    }
  }

  const handleKnobPointerLeave = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
  }

  const handleTunerChange = (val: number) => {
    setTunerHz(val)
    const hitRules: { id: EasterEggId; target: number; tol: number }[] = [
      { id: '42', target: 42, tol: 3 },
      { id: '50', target: 50, tol: 3 },
      { id: '100', target: 100, tol: 4 },
      { id: '233', target: 233, tol: 5 },
      { id: '256', target: 256, tol: 5 },
      { id: '404', target: 404, tol: 6 },
      { id: '440', target: 440, tol: 6 },
      { id: '466', target: 466, tol: 8 },
      { id: '700', target: 700, tol: 10 },
    ]
    for (const rule of hitRules) {
      if (Math.abs(val - rule.target) <= rule.tol) {
        if (activeEgg?.id !== rule.id) {
          triggerEasterEgg(rule.id)
        }
        return
      }
    }
    if (activeEgg && (activeEgg.id === '466' || activeEgg.id === '700')) {
      stopEggAudio()
      setActiveEgg(null)
    }
  }

  const displayFreq = activeEgg ? EGG_META[activeEgg.id].readout : `${tunerHz.toFixed(1)} Hz`
  const sliderPct = Math.max(0, Math.min(100, ((tunerHz - 20) / (760 - 20)) * 100))
  const knobAngle = KNOB_FREQ_PRESETS[knobStep % KNOB_FREQ_PRESETS.length]?.angle ?? 0

  return (
    <div className="osc-chassis sticky-note relative w-full select-none rounded-[24px] border-2 border-[#232a1f] p-3.5 text-[#d7dfd1] sm:rotate-[0.45deg] sm:p-3">
      {/* 四角圆润 Q 萌小铆钉 */}
      <CuteRivet className="top-2 left-2" angle={-22} />
      <CuteRivet className="top-2 right-2" angle={34} />
      <CuteRivet className="bottom-2 left-2" angle={18} />
      <CuteRivet className="right-2 bottom-2" angle={-40} />

      {/* 顶部铭牌条：圆角警示章 + 型号丝印 + 迷你气孔 + 信号胶囊灯 + 果冻珠状态灯 */}
      <div className="mb-2.5 flex items-center justify-between gap-2 px-2.5">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-6 shrink-0 rounded-[5px] border border-[#1d231a] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_2px_rgba(0,0,0,0.4)]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, #e3b229 0 3.5px, #1f241d 3.5px 7px)',
            }}
          />
          <span className="rounded-md bg-[#242b20]/70 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.11em] text-[#e7efe0] shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
            LAB-01W
          </span>
          {/* 复古掌机迷你扬声器开孔装饰 */}
          <span className="hidden items-center gap-[3px] sm:inline-flex" aria-hidden="true">
            <span className="h-2.5 w-[3px] rounded-full bg-[#1e241b] shadow-[inset_0_1px_1px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.12)]" />
            <span className="h-2.5 w-[3px] rounded-full bg-[#1e241b] shadow-[inset_0_1px_1px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.12)]" />
            <span className="h-2.5 w-[3px] rounded-full bg-[#1e241b] shadow-[inset_0_1px_1px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.12)]" />
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* 嵌入式 6 格圆润信号格 */}
          <div
            className="flex items-center gap-1 rounded-full bg-[#1d241b] px-2 py-1 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.7),0_1px_0_rgba(255,255,255,0.1)]"
            title="SIG 载波锁定强度"
          >
            <span className="font-mono text-[8.5px] font-semibold text-[#96a48e]">SIG</span>
            <div className="flex items-center gap-[2.5px]">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className="h-2 w-1 rounded-full transition-all duration-150"
                  style={{
                    backgroundColor: i < sigBars ? phosphorHex : '#2c3529',
                    boxShadow: i < sigBars ? `0 0 5px ${phosphorHex}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* 晶莹立体果冻玻璃珠运行灯 */}
          <span
            title={activeEgg ? '频率彩蛋激活' : '运行待机'}
            className="relative inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#1a2018] shadow-[inset_0_-1.5px_2px_rgba(0,0,0,0.5),0_1px_2px_rgba(0,0,0,0.45)] transition-all"
            style={{
              background: activeEgg
                ? 'radial-gradient(circle at 35% 32%, #ffb3a8 0%, #ff4b3a 48%, #a61b12 100%)'
                : 'radial-gradient(circle at 35% 32%, #e07268 0%, #a8332a 55%, #5c1612 100%)',
              boxShadow: activeEgg
                ? '0 0 10px rgba(255, 75, 58, 0.85), inset 0 -1.5px 2px rgba(0,0,0,0.45)'
                : 'inset 0 -1.5px 2px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.45)',
            }}
          >
            <span className="pointer-events-none absolute top-[2px] left-[3px] h-1 w-1 rounded-full bg-white/85" />
          </span>
        </div>
      </div>

      {/* 主体：手机端上下舒展分层，桌面端 7:5 平衡机箱 */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:gap-2.5">
        {/* 左侧（手机上层）：深凹曲面 CRT 屏幕 + 立体机械推子滑条 */}
        <div className="flex flex-col sm:col-span-7">
          <div className="osc-bezel rounded-[18px] p-[5px]">
            <div
              className="osc-crt-glass relative overflow-hidden rounded-[13px] bg-[#06120a]"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
                tiltRef.current = Math.max(-1, Math.min(1, nx))
              }}
              onMouseLeave={() => {
                tiltRef.current = 0
              }}
            >
              <canvas
                ref={canvasRef}
                className="block h-[108px] w-full cursor-crosshair sm:h-[98px]"
              />

              {/* 精致纯矢量玻璃反光弧 + 极细 CRT 扫描线（彻底告别糊掉的 PNG） */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[13px]"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 26%, rgba(255,255,255,0) 44%), radial-gradient(circle at 50% 50%, transparent 56%, rgba(0,0,0,0.48) 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 left-2.5 h-2 w-12 rounded-full bg-white/14 blur-[1.5px]"
              />
              <div
                aria-hidden="true"
                className="crt-scanlines pointer-events-none absolute inset-0 opacity-45"
              />

              {/* 底部屏幕内胶囊状态读数 */}
              <div
                className="pointer-events-none absolute right-2 bottom-1.5 left-2 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[9.5px]"
                style={{ color: phosphorHex, textShadow: `0 0 6px ${dimHex}` }}
              >
                <span className="truncate rounded-full bg-black/40 px-2 py-[1px] font-semibold backdrop-blur-[1px]">
                  {activeEgg ? activeEgg.label : `${waveLabels[waveIdx]} · ${displayFreq}`}
                </span>
                {(soundOn || isPlayingSpecialAudio) && (
                  <span className="flex shrink-0 items-end gap-[2px] rounded-full bg-black/45 px-1.5 py-0.5">
                    <span
                      className="h-1.5 w-[2px] animate-pulse rounded-full"
                      style={{ backgroundColor: phosphorHex }}
                    />
                    <span
                      className="h-2.5 w-[2px] animate-bounce rounded-full"
                      style={{ backgroundColor: phosphorHex }}
                    />
                    <span
                      className="h-2 w-[2px] animate-pulse rounded-full"
                      style={{ backgroundColor: phosphorHex }}
                    />
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 立体机械推子滑条（自定义胶囊推帽 + 内嵌 LCD 频显） */}
          <div className="osc-deck mt-2 rounded-[14px] px-2.5 py-2 sm:mt-2 sm:px-2 sm:py-1.5">
            <div className="flex items-center gap-2.5 sm:gap-2">
              <span className="font-mono text-[9.5px] font-bold tracking-wider text-[#9cab95] sm:text-[9px]">
                TUNE
              </span>

              {/* 自定义视觉滑轨 + 胖墩墩立体推子帽 */}
              <div className="relative flex h-6 flex-1 items-center">
                {/* 凹陷滑槽 */}
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#121712] shadow-[inset_0_2px_3px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.08)]">
                  <div
                    className="h-full rounded-full transition-[width] duration-75"
                    style={{
                      width: `${sliderPct}%`,
                      background: `linear-gradient(90deg, ${dimHex}, ${phosphorHex})`,
                      boxShadow: `0 0 8px ${phosphorHex}`,
                    }}
                  />
                </div>

                {/* 轨道下方细微刻度小点 */}
                <div className="pointer-events-none absolute right-1 -bottom-[1px] left-1 flex justify-between px-0.5">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-[3px] w-[2px] rounded-full bg-[#525f4b]/75"
                    />
                  ))}
                </div>

                {/* 胖墩墩奶油灰白立体推子帽 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 flex h-5 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[6px] border border-[#1d231b] transition-[left] duration-75"
                  style={{
                    left: `calc(${sliderPct}% + ${(50 - sliderPct) * 0.16}px)`,
                    background: 'linear-gradient(180deg, #f3f0e4 0%, #d4d1c2 68%, #b3b0a0 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 0 #1c2219, 0 3px 6px rgba(0,0,0,0.45)',
                  }}
                >
                  <span
                    className="h-2.5 w-[2px] rounded-full"
                    style={{ backgroundColor: phosphorHex, boxShadow: `0 0 4px ${phosphorHex}` }}
                  />
                </div>

                {/* 透明原生 range 覆盖层，保证手指拖拽和键盘控制零延迟 */}
                <input
                  type="range"
                  min={20}
                  max={760}
                  value={tunerHz}
                  onChange={(e) => handleTunerChange(Number(e.target.value))}
                  aria-label="20 至 760 Hz 连续调频刻度尺"
                  className="osc-fader-input absolute inset-0 h-full w-full cursor-grab opacity-0 active:cursor-grabbing"
                />
              </div>

              {/* 嵌入式小型数字频率窗 */}
              <span
                className="w-[62px] shrink-0 rounded-md bg-[#0a140d] px-1.5 py-0.5 text-right font-mono text-[10px] font-bold shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.85)] sm:text-[9.5px]"
                style={{ color: phosphorHex, textShadow: `0 0 6px ${dimHex}` }}
              >
                {displayFreq}
              </span>
            </div>
          </div>
        </div>

        {/* 右侧（手机下层）：矢量立体操控台（胖旋钮 + 拨片 + 8 颗统一配色 Q 萌机械键帽） */}
        <div className="osc-deck flex flex-col justify-between gap-2.5 rounded-[16px] p-2.5 sm:col-span-5 sm:gap-1.5 sm:p-2">
          {/* 上排：圆润大旋钮 + 立体拨片开关组 */}
          <div className="flex items-center justify-around gap-2 sm:justify-between sm:gap-1.5">
            {/* 胖墩墩真实旋转大旋钮（FREQ） */}
            <button
              type="button"
              onPointerDown={handleKnobPointerDown}
              onPointerUp={handleKnobPointerUp}
              onPointerLeave={handleKnobPointerLeave}
              onContextMenu={(e) => e.preventDefault()}
              title="短按旋转切换频段（含 466/700Hz），长按 0.4s 巡检全部 9 个频率彩蛋"
              className="group touch-none flex flex-col items-center rounded-xl px-1.5 py-0.5 active:translate-y-[1px] sm:px-0.5"
            >
              <div className="relative flex h-[52px] w-[52px] items-center justify-center sm:h-[48px] sm:w-[48px]">
                {/* 外围 5 档亮灯圆点刻度环 */}
                {KNOB_FREQ_PRESETS.map((preset, idx) => {
                  const rad = ((preset.angle - 90) * Math.PI) / 180
                  const r = 22
                  const active = knobStep % KNOB_FREQ_PRESETS.length === idx
                  return (
                    <span
                      key={preset.hz}
                      className="pointer-events-none absolute h-[4.5px] w-[4.5px] rounded-full transition-all duration-200"
                      style={{
                        left: `calc(50% + ${Math.cos(rad) * r}px - 2.25px)`,
                        top: `calc(50% + ${Math.sin(rad) * r}px - 2.25px)`,
                        backgroundColor: active ? phosphorHex : '#4b5745',
                        boxShadow: active ? `0 0 6px ${phosphorHex}` : 'none',
                      }}
                    />
                  )
                })}

                {/* 可真实顺滑旋转的立体旋钮本体 */}
                <div
                  className="osc-knob-cap relative flex h-10 w-10 items-center justify-center rounded-full border border-[#1b2119] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-active:scale-95 sm:h-8.5 sm:w-8.5"
                  style={{ transform: `rotate(${knobAngle}deg)` }}
                >
                  {/* 内圈柔和倒角 */}
                  <div className="h-7 w-7 rounded-full border border-white/10 bg-gradient-to-b from-white/8 to-black/20 sm:h-6 sm:w-6" />
                  {/* 顶部奶油白胶囊指针 */}
                  <span
                    className="absolute top-1.5 h-2.5 w-1 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.65)]"
                    style={{ backgroundColor: '#f5f0dc' }}
                  />
                </div>
              </div>

              <span className="mt-0.5 font-mono text-[8.5px] font-bold tracking-widest text-[#b2bfa8] sm:text-[8px]">
                FREQ
              </span>
            </button>

            {/* 右侧立体微控件：CLR 拨动开关 + WAV 波形键 + VOL 静音键 */}
            <div className="flex items-center gap-2 sm:gap-1">
              {/* CLR 双色立体滑块开关 */}
              <button
                type="button"
                onClick={() => setPaletteIdx((p) => (p === 0 ? 1 : 0))}
                title="切换 CRT 磷光绿 / 琥珀橙"
                className="flex flex-col items-center gap-1"
              >
                <span className="osc-toggle-well relative flex h-9 w-6 flex-col items-center justify-between rounded-full border border-[#141913] p-1 sm:h-8 sm:w-5.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#33FF66] shadow-[0_0_4px_#33FF66]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFB000] shadow-[0_0_4px_#FFB000]" />
                  {/* 圆润立体滑动拨钮 */}
                  <span
                    className={`absolute top-[3px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-[#22291f] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] sm:h-3.5 sm:w-3.5 ${
                      paletteIdx === 0 ? 'translate-y-0' : 'translate-y-[12px] sm:translate-y-[10px]'
                    }`}
                    style={{
                      background: 'linear-gradient(180deg, #f1eee2 0%, #c9c6b8 100%)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 3px rgba(0,0,0,0.55)',
                    }}
                  />
                </span>
                <span className="font-mono text-[8px] font-bold text-[#9ca994]">CLR</span>
              </button>

              {/* WAV 立体机械键帽 */}
              <button
                type="button"
                onClick={() => setWaveIdx((w) => ((w + 1) % 3) as 0 | 1 | 2)}
                title="切换 正弦 / 方波 / 脉冲波"
                className="flex flex-col items-center gap-1"
              >
                <span className="osc-keycap flex h-9 w-9 flex-col items-center justify-center gap-0.5 rounded-[10px] border border-[#20271d] sm:h-8 sm:w-7.5">
                  <MiniWaveIcon waveIdx={waveIdx} color={phosphorHex} />
                  <span className="flex items-center gap-[2px]">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-[3px] w-[3px] rounded-full transition-colors"
                        style={{
                          backgroundColor: waveIdx === i ? phosphorHex : '#505c49',
                        }}
                      />
                    ))}
                  </span>
                </span>
                <span className="font-mono text-[8px] font-bold text-[#9ca994]">WAV</span>
              </button>

              {/* VOL 立体音频机械键帽（带顶部迷你状态灯） */}
              <button
                type="button"
                onClick={() => {
                  if (soundOn || eggAudioRef.current) {
                    stopEggAudio()
                  }
                  setSoundOn((v) => !v)
                }}
                title={soundOn ? '静音' : '开启真实 Hz 音频'}
                className="flex flex-col items-center gap-1"
              >
                <span
                  className={`relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#20271d] sm:h-8 sm:w-7.5 ${
                    soundOn ? 'osc-keycap-active' : 'osc-keycap'
                  }`}
                  style={{ color: soundOn ? phosphorHex : '#c9d2c3' }}
                >
                  <span
                    className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full transition-all"
                    style={{
                      backgroundColor: soundOn ? phosphorHex : '#4b5745',
                      boxShadow: soundOn ? `0 0 5px ${phosphorHex}` : 'none',
                    }}
                  />
                  {soundOn ? <Volume2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" /> : <VolumeX className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
                </span>
                <span className="font-mono text-[8px] font-bold text-[#9ca994]">VOL</span>
              </button>
            </div>
          </div>

          {/* 下排：8 颗统一配色 Q 萌立体机械小键帽（256Hz 留作滑尺隐藏彩蛋） */}
          <div className="border-t border-white/8 pt-2 sm:pt-1.5">
            <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px] sm:gap-1 sm:text-[9px]">
              {(['42', '50', '100', '233', '404', '440', '466', '700'] as EasterEggId[]).map(
                (eggId) => {
                  const isActive = activeEgg?.id === eggId
                  return (
                    <button
                      key={eggId}
                      type="button"
                      onClick={() => triggerEasterEgg(eggId)}
                      title={EGG_META[eggId].tooltip}
                      className={`relative rounded-[8px] border border-[#1d241b] px-1 py-1.5 text-center font-semibold sm:rounded-[7px] sm:px-0.5 sm:py-1 ${
                        isActive
                          ? 'osc-keycap-active text-[#33FF66]'
                          : 'osc-keycap text-[#cdd6c6] hover:text-white'
                      }`}
                    >
                      {/* 激活时键帽右上角亮起微型磷光小圆点 */}
                      <span
                        className="pointer-events-none absolute top-[3px] right-[3px] h-[3.5px] w-[3.5px] rounded-full transition-all"
                        style={{
                          backgroundColor: isActive ? '#33FF66' : 'rgba(255,255,255,0.12)',
                          boxShadow: isActive ? '0 0 5px #33FF66' : 'none',
                        }}
                      />
                      {eggId}
                    </button>
                  )
                },
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
