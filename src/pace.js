// The frame limit, what the game reads from the clock, and how sharp the picture may be. No drawing, tested in node.
export const LIMITS = [30, 45, 60, 90, 120];
const N = 48, HEAR = 16, TRY = 74, near = (r) => { const k = [30, 36, 40, 45, 48, 50, 60, 72, 75, 80, 90, 120].reduce((a, b) => (Math.abs(r / b - 1) < Math.abs(r / a - 1) ? b : a)); return Math.abs(r / k - 1) < 0.045 ? k : r; }, at = (L, k) => L[Math.min(L.length - 1, Math.floor(L.length * k))];
// Which of the screen's refreshes should be drawn. Always every one, every second one, every third one and so on: a picture that stands for one refresh and the next
// for two looks like stutter, however many there are. So 60 on a 90 Hz screen is an even 45.
export const evenly = (hz, limit) => { const r = hz / limit, n = r < (hz > 70 && hz < 82 ? 1.34 : 1.26) ? 1 : Math.ceil(r - 0.08); return n > 1 && hz / n < 28 ? n - 1 : n; }; // never as low as 24
export class Pace {
  constructor() { this.tick = this.fast = 0; this.rate = 0; this.prev = 0; this.last = -1e9; this.n = 1; this.mean = 0; this.owed = 0; this.panel = 0; this.lim = 0; this.dry = 0; this.busy = this.half = 0; this.few = []; this.asked = 0; this.slip = this.hold = this.vain = 0; this.emptied = -1e9; this.ask(); }
  // hz: what the screen itself really does, when somebody can tell (the Steam Deck's window can). lim: the number on the limiter; it may be an old one, so it only counts once that many pictures come through. The browser there goes on believing in 90 after the Deck's limiter has turned the screen down to 60.
  told(hz, lim = 0) { if (hz === this.panel && lim === this.lim) return; this.panel = hz > 20 && hz < 400 ? hz : 0; this.lim = lim; this.ask(); }
  get held() { return this.panel > 0 && this.lim > 9 && this.lim < this.panel * 0.97; }
  // Look again how the screen beats, and whether something outside the game holds the pictures back.
  ask() { this.hear = HEAR; this.try = TRY; this.calm = 12e3; this.cap = this.next = this.prev = this.again = 0; this.gaps = []; this.full = []; }
  // A fight starts or goes on. Looking means drawing every refresh for a moment, so not again after every pause.
  wake(now) { if (!this.tick || now - this.asked > 6e5) this.ask(); this.gaps = []; this.full = []; this.next = this.prev = this.vain = 0; }
  get looking() { return this.hear > 0 || this.try > 0; }
  // How many pictures a second there are places for.
  get real() { const b = this.tick ? 1000 / this.tick : 0, r = Math.min(this.panel || 1e3, this.cap || 1e3); return r < b * 0.97 ? r : b; }
  // The screen as it is, never as a slow moment makes it look. For the sharpness and for what Settings says.
  get screen() { return Math.min(this.panel || (this.fast ? 1000 / this.fast : 0), this.cap || 1e3); }
  // The refreshes of the last moment: their usual gap, and how many really arrive.
  heard() { const q = this.gaps.slice().sort((a, b) => a - b), m = q.reduce((a, b) => a + b, 0) / q.length; this.gaps = []; let f = at(q, 0.5); for (let i = 0; i < 3; i++) { const L = q.filter((x) => Math.abs(x / f - 1) < 0.6); f = L.reduce((a, x) => a + x, 0) / L.length; } /* a phone's refreshes come up to 2 ms early or late */ this.sure = q.filter((x) => Math.abs(x / f - 1) < 0.3).length > q.length * 0.45; return [f, 1000 / m]; }
  learn(ms, busy = 0) { if (this.panel && Math.abs((ms * this.panel) / 1000 - 1) < 0.06) ms = 1000 / this.panel; this.tick = ms; if (!this.fast || ms < this.fast || (busy && busy < this.fast * 0.6)) this.fast = ms; }
  // Fewer pictures come through than the screen and the game could show: a limiter outside. L: how many came through in the first and in the second half of a look, busy: ms the game itself needs for one, chip: is the graphics chip's time part of that?
  // A device that is too slow looks much the same, so: where the Deck tells its limit only that number counts; elsewhere the graphics chip must be known to be quick. When every second refresh is missing it has to be quicker still, for that is what a slow one does.
  outside(L, busy, chip, limit = 0) { const [p, q] = L, k = near((p + q) / 2); if (!(p > 9 && q > 9) || Math.abs(p / q - 1) > 0.04) return 0; if (this.panel) return this.held && Math.abs(q / this.lim - 1) < 0.04 ? this.lim : 0; const r = 1000 / this.tick / k, whole = Math.abs(r - Math.round(r)) < 0.06; return (chip || (!whole && Math.abs(q / limit - 1) < 0.01)) && q < 930 / this.tick && busy < (whole ? 0.8 * this.tick : 940 / k) && Math.abs(q / k - 1) < 0.03 ? k : 0; }
  // The chip has just got less to do: only now can a full row empty.
  eased(t) { this.slip = t; this.vain = 0; }
  // The picture after a pause that was made on purpose: it says nothing about the chip.
  rested(t) { return t - this.emptied < 90; }
  drain(t) { this.next = t + 3300 / this.real; } // the row of waiting pictures may empty
  // t: time of this refresh, in ms. busy: ms the game itself needs for one, on the processor or the graphics chip; chip: whether the chip's time is known; deck: on a Steam Deck a limiter is likely, so it is believed without that time too. True when a new picture is wanted.
  // Something outside (the Deck's limiter) can only be noticed while every refresh is drawn: leave some out and it has nothing to hold back. A game that then drew every second of 90 believed ones
  // gave 45 pictures to a screen doing 60, which is as uneven as it gets. So it listens for a moment, then draws every refresh for a moment, and looks how many come through.
  wants(t, limit, { draws = true, busy = 0, chip = busy > 0, deck = false } = {}) {
    if (!draws) { this.prev = 0; this.gaps = []; this.full = []; this.next = 0; if (t - this.last < 1000 / limit - 3) return false; this.last = t; return true; }
    const gap = this.prev ? t - this.prev : 0, yes = () => { this.last = t; return true; }; this.prev = t; if (gap > 2 && gap < 100) this.gaps.push(gap);
    if (gap > Math.max(21, this.tick * 1.6)) this.slip = t; // a busy moment: afterwards the row of waiting pictures may be full
    if (this.hear > 0) { if (--this.hear === 0) { this.asked = t; this.learn(this.heard()[0] || 1000 / 60, chip ? busy : 0); this.mean = this.tick / 1000; if (this.panel && !this.held) { this.try = 0; this.again = 1e12; this.mean = evenly(this.real, limit) / this.real; } } return this.hear & 1 && gap < 40 ? false : yes(); }
    if (this.try > 0) {
      if (--this.try === TRY - 14) { this.gaps = []; this.busy = 0; } else if (this.try === (TRY - 14) >> 1) this.half = this.heard()[1]; if (this.try < TRY - 14) this.busy = Math.max(this.busy, Math.min(busy, 200));
      if (this.try === 0) { const got = this.heard()[1]; this.rate = got; const was = this.cap; this.cap = this.outside([this.half, got], this.busy, chip, deck ? limit : 0) || (got < was * 1.03 ? was : 0); /* a busy moment proves nothing: the limiter is gone only when more pictures come through */ if (this.cap) this.tick = Math.min(this.tick, this.fast, this.panel ? 1000 / this.panel : 1e3); /* the row was full, so the refreshes came at the limiter's beat */ this.again = this.cap || this.held || got < 930 / this.tick ? t + this.calm : 1e12; this.calm = Math.min(this.calm * 2, 240e3); this.mean = Math.max(evenly(this.real, limit) / this.real, 0.8 / got); if (this.real < 990 / this.tick) this.drain(t); } return yes();
    }
    const ms = this.tick, real = this.real, own = Math.abs((real * ms) / 1000 - 1) < 0.03; this.n = evenly(real, limit);
    if (this.gaps.length >= N) { const [q, got] = this.heard(); this.rate = got; if ((q < ms * 0.9 && this.sure) || (q > ms * 1.15 && (this.panel && !own ? Math.abs((q * this.panel) / 1000 - 1) < 0.04 : this.n > 1 || !own))) { if (q > ms) this.slip = t; this.learn(q, chip ? busy : 0); return yes(); }
      if (deck && chip && !this.panel && own && this.n === 1 && got < 930 / ms && busy < 0.8 * ms && t - this.asked > 15e3) { this.asked = t; this.try = TRY; return yes(); } // a limiter switched on in the middle of a fight
    }
    if (t > this.again && (this.panel ? this.held && !this.cap : this.cap || this.n > 1)) { this.try = TRY; this.gaps = []; return yes(); } // was it really a limiter, or only a busy moment?
    // With a full row the browser's refreshes come at the pace of the screen instead of its own, which looks like a slower screen, and the row would stay full for the rest of the fight: about 50 ms of delay.
    // So after a busy moment, once it is calm, it leaves out a few pictures and listens whether the browser is quicker than it seemed.
    if (this.hold > 0) { if (--this.hold) return false; const g = this.gaps.at(-1) || ms; if (g < ms * 0.85) { this.learn(this.fast < ms * 0.9 ? this.fast : g); this.vain = 0; if (!this.panel) { this.try = TRY; this.cap = 0; } } else this.vain++; this.gaps = []; this.next = 0; return yes(); }
    if (this.vain && t - this.emptied > 1e4) this.vain = 0;
    if (deck && own && this.n === 1 && this.slip && t - this.slip > 1200 && this.vain < 3) { this.slip = 0; this.hold = 3; this.emptied = t; this.gaps = []; return false; }
    if (own) return this.n > 1 && t - this.last < (this.n - 0.4) * ms ? false : yes();
    // The screen shows fewer than the browser believes: pictures at the screen's own beat, each on the nearest refresh. So the row of finished pictures that wait for the screen stays short; a long row is what makes the controls feel late.
    const P = (1000 / real) * this.n; if (!this.next || t - this.next > P * 1.5) this.next = t; if (t < this.next - ms / 2) return false;
    if (gap > ms * 1.3 && gap < ms * 4) this.full.push(t); this.full = this.full.filter((x) => t - x < 400); if (this.full.length > 3 && t - this.dry > 1500) { this.full = []; this.dry = t; this.next += P; return false; } // refreshes come late again and again: the row is full, one picture less empties it
    this.next += P; return yes();
  }
  // How long a picture may take to be made, in seconds. From the screen as it is, so a slow device never becomes its own excuse.
  want(limit) { const s = this.screen; return s ? Math.max(1 / limit, evenly(s, limit) / s) : 1 / limit; }
  // The clock reports 11, 22, 11, 22 ms while the pictures reach the eye evenly: whoever moves by those numbers jerks. This gives even steps that add up to the same time; a real hitch is passed on as it is.
  even(real) {
    const R = this.few; R.push(real); if (R.length > 4) R.shift(); if (this.mean && R.length === 4 && (R.every((x) => x < this.mean * 0.86) || R.every((x) => x > this.mean * 1.16))) { this.mean = Math.min(0.1, (R[0] + R[1] + R[2] + R[3]) / 4); this.owed = 0; } // another beat: follow at once, or the game would race or crawl
    if (!this.mean || real > this.mean * 2.6 || real > 0.1) { if (!this.mean || (this.odd = (this.odd || 0) + 1) > 2) this.mean = Math.min(real, 0.1); this.owed = 0; return real; } this.odd = 0;
    if (real < this.mean * 0.5) return real; // the slow spell is over
    this.mean += (real - this.mean) * 0.04; this.owed += real - this.mean; const k = Math.max(-this.mean * 0.15, Math.min(this.mean * 0.15, this.owed * 0.06)); this.owed -= k; return this.mean + k;
  }
  get hz() { const s = this.screen; return (!this.panel && Math.round(near(s))) || Math.round(s); }
  // What a limit really gives on this screen.
  gives(limit) { return this.hz ? Math.min(this.hz, Math.round(this.hz / evenly(this.hz, limit))) : limit; }
}
// How sharp the picture may be. Fewer lines only when that makes the pictures come sooner.
// Pictures also come late when the Deck's limiter or the phone holds them back, and then fewer lines cost sharpness and win nothing. So every cut is a trial: a small one, then a big one
// (on a screen that shows whole refreshes only, a small cut can change nothing at all), and when neither helps the lines come back.
export class Sharp {
  constructor() { this.reset(); }
  reset() { this.slow = this.fine = 0; this.cap = 0; this.trial = null; this.forgive(); }
  forgive() { this.ceil = 1e9; this.until = this.retry = 0; this.fails = this.flops = 0; } // another place: what was too much there may be fine here
  // gaps: seconds between the pictures of the last moment; chip: ms the graphics chip needs for one, 0 when the device doesn't tell. Gives the new number of lines.
  look({ gaps, chip, want, px, min, top, now, step = 20 }) {
    const g = gaps.slice().sort((a, b) => a - b), mid = at(g, 0.5), hi = at(g, 0.85), mean = g.reduce((a, b) => a + b, 0) / g.length, to = (n) => Math.max(min, Math.min(top, Math.round(n / step) * step)); this.mid = mean;
    if (this.cap && (mean < this.cap * 0.88 || now > this.retry)) this.cap = 0; const W = Math.max(want, this.cap), late = mean > W * 1.1 || mid > W * 1.13 || hi > W * 1.6 || chip > W * 980; /* a chip only just too slow: the row of pictures stays full, and the controls feel late */
    if (this.trial) {
      const T = this.trial; if (T.skip) { T.skip--; return px; } this.trial = null;
      if (mean > T.mean * 0.94 && !(T.chip > want * 980 && chip < want * 980 && mean < want * 1.05)) { const n = to(T.px * 0.65); if (!T.big && n < px) { this.trial = { ...T, big: 1, skip: 1 }; return n; } this.cap = mean; this.retry = now + Math.min(6e5, 6e4 * 2 ** this.flops++); this.slow = this.fine = 0; return T.px; } // this is as fast as it gets here
      this.flops = 0; this.ceil = T.px; this.fails++; this.until = now + Math.min(3e5, 45e3 * 2 ** (this.fails - 1));
    }
    const heavy = chip ? chip > want * 650 : late; if (late && heavy) { this.slow++; this.fine = 0; } else if (!late || chip < want * 600) { this.fine++; this.slow = 0; } else this.slow = 0;
    if (this.slow >= 2 && px > min) { this.slow = 0; const n = to(px * (chip && mean > want * 1.6 ? 0.72 : 0.86)); if (n === px) return px; this.trial = { px, mean, chip, skip: 1 }; return n; }
    if (this.fine >= 5 && px < top) { const n = to(Math.max(px + step, px * 1.12)), sure = chip && chip * (n / px) ** 2 < want * 750; if (sure || (this.fine >= 8 && !(chip * (n / px) ** 2 > want * 930) && (n < this.ceil || now > this.until))) { this.fine = 0; return n; } }
    return px;
  }
}
