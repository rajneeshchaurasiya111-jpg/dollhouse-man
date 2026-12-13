#!/usr/bin/env python3
"""ENGINE tool: procedural BGM + ambience beds (no samples, no licences) so a story always has a track.
usage: python3 gen_bgm.py <style> <seconds> <out_bgm.wav> [out_ambience.wav]
styles: heist (sneaky walking upright bass + pizzicato + brushed snare, 116 BPM)  |  suspense (pizzicato + celesta + clock tick, 110 BPM)
Ambience: night wind + crickets (always)."""
import sys, math, wave, random
import numpy as np
SR = 44100
style, secs, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
amb_out = sys.argv[4] if len(sys.argv) > 4 else None
bpm = 116 if style == 'heist' else 110
beat = 60.0 / bpm
n = int(secs * SR); buf = np.zeros(n, dtype=np.float64)
rng = np.random.default_rng(7)
def add(t, s, g=1.0):
    i = int(t * SR)
    if i >= n: return
    j = min(n, i + len(s)); buf[i:j] += s[:j - i] * g
def env(l, a=0.004, d=0.12):
    t = np.arange(l) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def bass(f, dur=0.34):
    l = int(dur * SR); t = np.arange(l) / SR
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)) * env(l, 0.006, 0.16) * 0.8
def pluck(f, dur=0.22):
    l = int(dur * SR); t = np.arange(l) / SR
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.01 * f * t) + 0.25 * np.sin(2 * np.pi * 3.02 * f * t)) * env(l, 0.002, 0.07) * 0.5
def bell(f, dur=0.5):
    l = int(dur * SR); t = np.arange(l) / SR
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t)) * env(l, 0.002, 0.18) * 0.28
def brush(dur=0.14):
    l = int(dur * SR); x = rng.standard_normal(l); x = np.convolve(x, np.ones(6) / 6, 'same'); return x * env(l, 0.003, 0.05) * 0.35
def tick(dur=0.03):
    l = int(dur * SR); return rng.standard_normal(l) * env(l, 0.0005, 0.006) * 0.25
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)
# 4-bar loop in A minor: Am - Dm - E7 - Am, walking bass
prog = [(45, [45, 48, 52, 48]), (50, [50, 53, 57, 53]), (52, [52, 56, 59, 56]), (45, [45, 52, 48, 40])]
mel = [69, 72, 76, 72, 74, 72, 69, 67]
bar = 4 * beat; t = 0.0; k = 0
while t < secs:
    root, walk = prog[k % 4]
    for b in range(4):
        add(t + b * beat, bass(NOTE(walk[b])), 0.7)
        add(t + b * beat + beat * 0.5, brush(), 0.8 if b % 2 else 0.35)       # brushed off-beat
        if b % 2 == 1: add(t + b * beat, brush(0.2), 0.9)                         # snare-ish on 2 and 4
        add(t + b * beat, tick(), 0.8)
    if style == 'heist':
        for b, m in enumerate([mel[(k * 2) % 8], mel[(k * 2 + 1) % 8]]):
            add(t + beat * (1.5 + b * 1.0), pluck(NOTE(m)), 0.5)
            add(t + beat * (3.0 + b * 0.5 if b == 0 else 3.5), pluck(NOTE(m - 12)), 0.3)
    else:
        for b in (0, 2): add(t + b * beat + beat * 0.5, bell(NOTE(mel[(k + b) % 8] + 12)), 0.5)
    t += bar; k += 1
buf *= 0.55 / max(1e-6, np.max(np.abs(buf)))
def save(p, x):
    x = np.clip(x, -1, 1); w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
save(out, buf)
if amb_out:   # night wind + crickets
    w = rng.standard_normal(n); k2 = int(SR / 600); w = np.convolve(w, np.ones(k2) / k2, 'same'); lfo = 0.6 + 0.4 * np.sin(2 * np.pi * np.arange(n) / SR / 7.0)
    a = w * lfo * 3.0
    tt = np.arange(n) / SR; cr = np.zeros(n)
    for f0, ph in ((4200, 0.0), (4600, 0.37)):
        gate = (np.sin(2 * np.pi * 9 * tt + ph * 6) > 0.6) * (np.sin(2 * np.pi * 0.9 * tt + ph) > -0.2)
        cr += np.sin(2 * np.pi * f0 * tt) * gate * 0.05
    a = a + cr; a *= 0.5 / max(1e-6, np.max(np.abs(a))); save(amb_out, a)
print('bgm', out, 'amb', amb_out)
