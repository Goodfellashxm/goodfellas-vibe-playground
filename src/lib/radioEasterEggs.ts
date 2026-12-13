/**
 * LAB-01W 无线电 / 军号特殊频点彩蛋音轨与同步时序表
 * - 466 Hz (Bb4): 经典冲锋号前 6 秒（FC/NES 2A03 风格 8-bit 25% 脉冲波 + 三角波低音 + 噪声小军鼓合成）
 * - 700 Hz (CW):  谍战片经典短波摩斯电码（CQ / SOS 标准点划 + 窄带短波电离层底噪）
 */

export interface BugleNote {
  startSec: number
  durSec: number
  freq: number
  /** 用于示波器顶部显示的摩斯风节奏符号 */
  sym: '·' | '—'
  /** 是否在重拍触发 8-bit 三角波低音 + 噪声军鼓点缀 */
  accent?: boolean
}

/**
 * 基于参考视频前 7 秒（0.295s–6.565s）声谱逐帧扒谱的经典冲锋号旋律，总长约 6.31s
 * 真实军号自然泛音音高：427 Hz (低八度下勾) / 555 Hz (中音回折) / 685 Hz (过渡短音) / 855 Hz (高音主战连击)
 * 结构：开场长音 → 3 轮「下探回折 + 4 声高音连击」→ 第 4 轮「下探回折 + 2 声高音 + 1.38s 颤音长啸」
 */
export const CHARGE_BUGLE_NOTES: BugleNote[] = [
  // 开场起号长音（原 0.295s -> 0.635s）
  { startSec: 0.02, durSec: 0.32, freq: 855, sym: '—', accent: true },

  // 第 1 轮：下探回折（685 -> 555）+ 4 连发高音（855 × 4）
  { startSec: 0.36, durSec: 0.08, freq: 685, sym: '·' },
  { startSec: 0.46, durSec: 0.21, freq: 555, sym: '—', accent: true },
  { startSec: 0.70, durSec: 0.22, freq: 855, sym: '·', accent: true },
  { startSec: 0.96, durSec: 0.20, freq: 855, sym: '·' },
  { startSec: 1.19, durSec: 0.20, freq: 855, sym: '·' },
  { startSec: 1.43, durSec: 0.20, freq: 855, sym: '·' },

  // 第 2 轮：下探回折（685 -> 555）+ 4 连发高音（855 × 4）
  { startSec: 1.67, durSec: 0.08, freq: 685, sym: '·' },
  { startSec: 1.77, durSec: 0.20, freq: 555, sym: '—', accent: true },
  { startSec: 2.00, durSec: 0.21, freq: 855, sym: '·', accent: true },
  { startSec: 2.24, durSec: 0.19, freq: 855, sym: '·' },
  { startSec: 2.47, durSec: 0.19, freq: 855, sym: '·' },
  { startSec: 2.70, durSec: 0.20, freq: 855, sym: '·' },

  // 第 3 轮：深潜下勾（685 -> 427 -> 555）+ 4 连发高音（855 × 4）
  { startSec: 2.93, durSec: 0.07, freq: 685, sym: '·' },
  { startSec: 3.02, durSec: 0.06, freq: 427, sym: '·' },
  { startSec: 3.10, durSec: 0.15, freq: 555, sym: '—', accent: true },
  { startSec: 3.28, durSec: 0.20, freq: 855, sym: '·', accent: true },
  { startSec: 3.50, durSec: 0.18, freq: 855, sym: '·' },
  { startSec: 3.71, durSec: 0.19, freq: 855, sym: '·' },
  { startSec: 3.94, durSec: 0.20, freq: 855, sym: '·' },

  // 第 4 轮收尾：深潜下勾（685 -> 427 -> 555）+ 2 声高音 + 1.38s 冲天颤音长啸
  { startSec: 4.18, durSec: 0.07, freq: 685, sym: '·' },
  { startSec: 4.27, durSec: 0.07, freq: 427, sym: '·' },
  { startSec: 4.36, durSec: 0.13, freq: 555, sym: '—', accent: true },
  { startSec: 4.51, durSec: 0.19, freq: 855, sym: '·', accent: true },
  { startSec: 4.73, durSec: 0.17, freq: 855, sym: '·' },
  { startSec: 4.93, durSec: 1.38, freq: 855, sym: '—', accent: true },
]

export interface MorsePulse {
  startSec: number
  durSec: number
  char: string
  sym: '.' | '-'
}

const MORSE_MAP: Record<string, string> = {
  C: '-.-.',
  Q: '--.-',
  S: '...',
  O: '---',
}

function buildMorseSequence(message: string, dotSec = 0.082): MorsePulse[] {
  const pulses: MorsePulse[] = []
  let t = 0.12
  for (let i = 0; i < message.length; i++) {
    const ch = message[i]
    if (ch === ' ') {
      t += dotSec * 3.8
      continue
    }
    const pattern = MORSE_MAP[ch]
    if (!pattern) continue
    for (let j = 0; j < pattern.length; j++) {
      const sym = pattern[j] as '.' | '-'
      const dur = sym === '.' ? dotSec : dotSec * 3
      pulses.push({ startSec: t, durSec: dur, char: ch, sym })
      t += dur + dotSec
    }
    t += dotSec * 2.2
  }
  return pulses
}

/** 谍战片经典呼号与求救密电：CQ SOS (-.-. --.- / ... --- ...)，总长约 4.4s */
export const SPY_MORSE_PULSES: MorsePulse[] = buildMorseSequence('CQ SOS', 0.082)

export interface ActiveAudioHandle {
  stop: () => void
}

function createAudioContext(): AudioContext | null {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null
  try {
    return new AudioCtx()
  } catch {
    return null
  }
}

/**
 * 用傅里叶级数合成经典红白机 NES 2A03 脉冲波（支持 25% / 12.5% 占空比）
 */
function createNesPulseWave(ctx: AudioContext, duty = 0.25, harmonics = 24): PeriodicWave {
  const real = new Float32Array(harmonics + 1)
  const imag = new Float32Array(harmonics + 1)
  real[0] = 0
  imag[0] = 0
  for (let n = 1; n <= harmonics; n++) {
    // 占空比脉冲波傅里叶系数：an = (2 / nπ) * sin(nπD)
    real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty)
    imag[n] = 0
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false })
}

/**
 * 播放纯正 8-bit 电子芯片（FC / NES 2A03 风格）冲锋号前 6 秒
 * - CH1: 25% 占空比脉冲波（经典红白机号角/铜管主旋律，干脆明亮）
 * - CH2: 50% 方波微失谐叠加 + 长音 8-bit 电子颤音
 * - CH3: 重拍低八度三角波（NES Triangle Bass）
 * - CH4: 重拍 8-bit 阶梯噪波小军鼓点缀（模拟经典战争像素游戏行军鼓）
 */
export function playChargeBugle(): ActiveAudioHandle | null {
  const ctx = createAudioContext()
  if (!ctx) return null
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }

  const now = ctx.currentTime
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.16, now)

  // 8-bit 芯片抗刺耳低通（保留清脆像素颗粒感，略收极高频毛刺）
  const chipFilter = ctx.createBiquadFilter()
  chipFilter.type = 'lowpass'
  chipFilter.frequency.setValueAtTime(4800, now)
  chipFilter.Q.setValueAtTime(1.2, now)

  chipFilter.connect(master)
  master.connect(ctx.destination)

  const pulse25 = createNesPulseWave(ctx, 0.25, 24)
  const pulse125 = createNesPulseWave(ctx, 0.125, 24)
  const stoppableNodes: AudioScheduledSourceNode[] = []

  // 预生成一段 8-bit 量化白噪（模拟 NES 噪声通道极轻军鼓哒声）
  const snareDur = 0.036
  const snareLen = Math.floor(ctx.sampleRate * snareDur)
  const snareBuf = ctx.createBuffer(1, snareLen, ctx.sampleRate)
  const snareData = snareBuf.getChannelData(0)
  let held = 0
  for (let i = 0; i < snareLen; i++) {
    if (i % 6 === 0) held = Math.random() > 0.5 ? 0.85 : -0.85
    snareData[i] = held * Math.pow(1 - i / snareLen, 2.3)
  }

  for (const note of CHARGE_BUGLE_NOTES) {
    const t0 = now + note.startSec
    const t1 = t0 + note.durSec
    const isLong = note.durSec >= 0.20
    const isFinale = note.durSec >= 0.8

    // CH1 + CH2 通道总包络（干脆 4ms 电子起音 + Chiptune 阶梯断奏感）
    const noteGain = ctx.createGain()
    noteGain.gain.setValueAtTime(0.0001, t0)
    noteGain.gain.linearRampToValueAtTime(0.95, t0 + 0.004)
    if (isFinale) {
      // 结尾 1.38s 超长高音饱满持续至 1.25s 后利落收尾
      noteGain.gain.setValueAtTime(0.92, t0 + 0.12)
      noteGain.gain.setValueAtTime(0.88, t0 + note.durSec * 0.82)
      noteGain.gain.linearRampToValueAtTime(0.0001, t1 + 0.06)
    } else if (isLong) {
      noteGain.gain.setValueAtTime(0.84, t0 + 0.04)
      noteGain.gain.setValueAtTime(0.74, Math.max(t0 + 0.06, t1 - 0.025))
      noteGain.gain.linearRampToValueAtTime(0.0001, t1 + 0.014)
    } else {
      noteGain.gain.setValueAtTime(0.80, Math.max(t0 + 0.015, t1 - 0.015))
      noteGain.gain.linearRampToValueAtTime(0.0001, t1 + 0.01)
    }
    noteGain.connect(chipFilter)

    // CH1：25% 占空比主旋律脉冲波
    const osc1 = ctx.createOscillator()
    osc1.setPeriodicWave(pulse25)
    // 极短 10ms 上挑起音，还原军号吐音爆发与 8-bit 电子棱角
    osc1.frequency.setValueAtTime(note.freq * 0.965, t0)
    osc1.frequency.setValueAtTime(note.freq, t0 + 0.01)

    // CH2：12.5% 窄脉冲泛音层（微失谐 +0.3%，增加红白机金属亮泽感）
    const osc2 = ctx.createOscillator()
    osc2.setPeriodicWave(pulse125)
    osc2.frequency.setValueAtTime(note.freq * 1.003, t0)

    const g1 = ctx.createGain()
    g1.gain.value = 0.76
    const g2 = ctx.createGain()
    g2.gain.value = 0.20

    // 还原原视频 6.25 Hz 军号颤音（长音 & 结尾 1.38s 超长高音 ±10Hz 颤动）
    if (isLong) {
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.type = isFinale ? 'triangle' : 'square'
      lfo.frequency.value = 6.25
      lfoGain.gain.value = note.freq * (isFinale ? 0.0115 : 0.007)
      lfo.connect(lfoGain)
      lfoGain.connect(osc1.frequency)
      lfoGain.connect(osc2.frequency)
      lfo.start(t0 + 0.07)
      lfo.stop(t1 + 0.05)
      stoppableNodes.push(lfo)
    }

    osc1.connect(g1)
    osc2.connect(g2)
    g1.connect(noteGain)
    g2.connect(noteGain)

    osc1.start(t0)
    osc2.start(t0)
    osc1.stop(t1 + 0.07)
    osc2.stop(t1 + 0.07)
    stoppableNodes.push(osc1, osc2)

    // 重拍点缀：CH3 克制低八度三角波 + CH4 极轻 8-bit 军鼓短噪
    if (note.accent) {
      const tri = ctx.createOscillator()
      const triGain = ctx.createGain()
      tri.type = 'triangle'
      tri.frequency.setValueAtTime(note.freq * 0.5, t0)
      triGain.gain.setValueAtTime(0.0001, t0)
      triGain.gain.linearRampToValueAtTime(0.24, t0 + 0.005)
      triGain.gain.linearRampToValueAtTime(0.0001, t0 + Math.min(0.14, note.durSec + 0.03))
      tri.connect(triGain)
      triGain.connect(chipFilter)
      tri.start(t0)
      tri.stop(t0 + Math.min(0.16, note.durSec + 0.05))
      stoppableNodes.push(tri)

      const snare = ctx.createBufferSource()
      snare.buffer = snareBuf
      const snareFilter = ctx.createBiquadFilter()
      snareFilter.type = 'bandpass'
      snareFilter.frequency.value = 1900
      snareFilter.Q.value = 1.5
      const snareGain = ctx.createGain()
      snareGain.gain.value = isFinale ? 0.16 : 0.10
      snare.connect(snareFilter)
      snareFilter.connect(snareGain)
      snareGain.connect(chipFilter)
      snare.start(t0)
      snare.stop(t0 + snareDur)
      stoppableNodes.push(snare)
    }
  }

  const cleanupTimer = window.setTimeout(() => {
    try {
      ctx.close()
    } catch {
      // ignore
    }
  }, 6950)

  return {
    stop: () => {
      window.clearTimeout(cleanupTimer)
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02)
        stoppableNodes.forEach((n) => {
          try {
            n.stop()
          } catch {
            // ignore
          }
        })
        window.setTimeout(() => {
          ctx.close().catch(() => {})
        }, 60)
      } catch {
        // ignore
      }
    },
  }
}

/**
 * 播放 700 Hz 谍战片经典短波 CW 摩斯电码（CQ SOS + 真实短波沙沙底噪）
 */
export function playSpyMorse700Hz(): ActiveAudioHandle | null {
  const ctx = createAudioContext()
  if (!ctx) return null
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }

  const now = ctx.currentTime
  const totalSec = 4.9

  const master = ctx.createGain()
  master.gain.setValueAtTime(0.16, now)
  master.connect(ctx.destination)

  // 1. 极轻短波电离层窄带沙沙底噪（营造深夜秘密电台氛围）
  const noiseLen = Math.floor(ctx.sampleRate * totalSec)
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < noiseLen; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.35
  }
  const noiseSrc = ctx.createBufferSource()
  noiseSrc.buffer = noiseBuf

  const rfFilter = ctx.createBiquadFilter()
  rfFilter.type = 'bandpass'
  rfFilter.frequency.value = 740
  rfFilter.Q.value = 3.2

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.0001, now)
  noiseGain.gain.linearRampToValueAtTime(0.09, now + 0.15)
  noiseGain.gain.setValueAtTime(0.08, now + totalSec - 0.35)
  noiseGain.gain.linearRampToValueAtTime(0.0001, now + totalSec)

  noiseSrc.connect(rfFilter)
  rfFilter.connect(noiseGain)
  noiseGain.connect(master)
  noiseSrc.start(now)
  noiseSrc.stop(now + totalSec)

  // 2. 700 Hz 干脆利落的 CW 电键载波
  const cwOsc = ctx.createOscillator()
  cwOsc.type = 'sine'
  cwOsc.frequency.setValueAtTime(700, now)

  const cwGain = ctx.createGain()
  cwGain.gain.setValueAtTime(0.0001, now)

  for (const p of SPY_MORSE_PULSES) {
    const t0 = now + p.startSec
    const t1 = t0 + p.durSec
    // 5ms 软斜坡防止点击杂音
    cwGain.gain.setValueAtTime(0.0001, Math.max(now, t0 - 0.004))
    cwGain.gain.linearRampToValueAtTime(0.75, t0 + 0.006)
    cwGain.gain.setValueAtTime(0.75, Math.max(t0 + 0.007, t1 - 0.006))
    cwGain.gain.linearRampToValueAtTime(0.0001, t1 + 0.004)
  }

  cwOsc.connect(cwGain)
  cwGain.connect(master)
  cwOsc.start(now)
  cwOsc.stop(now + totalSec)

  const cleanupTimer = window.setTimeout(() => {
    try {
      ctx.close()
    } catch {
      // ignore
    }
  }, 5400)

  return {
    stop: () => {
      window.clearTimeout(cleanupTimer)
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02)
        cwOsc.stop()
        noiseSrc.stop()
        window.setTimeout(() => {
          ctx.close().catch(() => {})
        }, 60)
      } catch {
        // ignore
      }
    },
  }
}
