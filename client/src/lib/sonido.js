let ctx = null;

export function reproducirLlamada() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === "suspended") ctx.resume();
    const ahora = ctx.currentTime;
    const tonos = [
      { f: 880, t: 0 },
      { f: 880, t: 0.28 },
      { f: 1174, t: 0.56 },
    ];
    for (const { f, t } of tonos) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, ahora + t);
      gain.gain.exponentialRampToValueAtTime(0.35, ahora + t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ahora + t + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ahora + t);
      osc.stop(ahora + t + 0.22);
    }
  } catch {
    // audio no disponible
  }
}