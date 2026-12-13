export interface DiagnosticEffectOptions {
  hz: number
  elapsedMs?: number
  grid: [number, number, number, number]
  color?: string
  phaseCycles?: number
  tilt?: number
  drawNormal?: (opacity: number) => void
}

export function drawDiagnosticEffect(
  ctx: CanvasRenderingContext2D,
  options?: DiagnosticEffectOptions,
): number
