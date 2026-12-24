// AudioWorklet for relay-mode voice: 20 ms capture blocks and a small jitter buffer for playback.
const BLOCK = 960 // 20 ms at 48 kHz
const START = BLOCK * 4
const LIMIT = BLOCK * 15

class Capture extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buf = new Float32Array(BLOCK)
    this.fill = 0
  }
  process(inputs) {
    const ch = inputs[0][0]
    if (!ch) return true
    for (let i = 0; i < ch.length; i++) {
      this.buf[this.fill++] = ch[i]
      if (this.fill === BLOCK) {
        this.port.postMessage(this.buf, [this.buf.buffer])
        this.buf = new Float32Array(BLOCK)
        this.fill = 0
      }
    }
    return true
  }
}

class Play extends AudioWorkletProcessor {
  constructor() {
    super()
    this.queue = []
    this.size = 0
    this.at = 0
    this.playing = false
    this.port.onmessage = (e) => {
      this.queue.push(e.data)
      this.size += e.data.length
      // a burst after a stall: drop the oldest audio to keep the delay bounded
      while (this.size > LIMIT) {
        this.size -= this.queue.shift().length - this.at
        this.at = 0
      }
    }
  }
  process(_inputs, outputs) {
    const out = outputs[0][0]
    if (!this.playing && this.size < START) return true
    this.playing = true
    for (let i = 0; i < out.length; i++) {
      const head = this.queue[0]
      if (!head) {
        this.playing = false
        break
      }
      out[i] = head[this.at++]
      this.size--
      if (this.at === head.length) {
        this.queue.shift()
        this.at = 0
      }
    }
    return true
  }
}

registerProcessor('ryadom-capture', Capture)
registerProcessor('ryadom-play', Play)
