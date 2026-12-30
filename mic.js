/* Микрофон переводчика: кадры по 0,1 с, 16 бит. По команде «конец» отдаёт и неполный кадр, чтобы не срезать последний звук.
   Работает в звуковом потоке, поэтому ничего тяжёлого здесь быть не должно. */
registerProcessor("mic", class extends AudioWorkletProcessor {
  constructor() {
    super(); this.b = new Int16Array(Math.round(sampleRate / 10)); this.n = 0; this.off = false;
    this.port.onmessage = () => { this.off = true; if (this.n) this.send(this.b.slice(0, this.n)); this.port.postMessage({ end: true }); };
  }
  send(pcm) { let s = 0; for (let i = 0; i < pcm.length; i += 4) s += pcm[i] * pcm[i]; this.port.postMessage({ pcm, loud: Math.sqrt(s * 4 / pcm.length) / 32768 }, [pcm.buffer]); }
  process(inp) {
    if (this.off) return false;
    const c = inp[0][0]; if (!c) return true;
    for (let i = 0; i < c.length; i++) {
      this.b[this.n++] = Math.max(-1, Math.min(1, c[i])) * 32767;
      if (this.n === this.b.length) { this.send(this.b.slice()); this.n = 0; }
    }
    return true;
  }
});
