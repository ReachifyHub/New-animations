#!/usr/bin/env python3
"""Gated-RMS mix matching cartoon-audio-short:
- Voice unchanged
- Music at exact -6.0 dB (50%) gated RMS relative to voice
- SFX at -6.0 dB or slightly lower, peaks capped <= 0.7x voice peak
- Only one linear gain + soft limiter on the whole mix (no ducking/compression)
"""
import array, math, subprocess, sys, wave

SR = 48000

def load_mono(path, target_len=None):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True, check=True,
    ).stdout
    a = array.array("h")
    a.frombytes(raw)
    vals = [x / 32768.0 for x in a]
    if target_len is not None:
        if len(vals) < target_len:
            vals.extend([0.0] * (target_len - len(vals)))
        else:
            vals = vals[:target_len]
    return vals

def gated_rms(samples):
    win = int(0.05 * SR)
    blocks = []
    for i in range(0, len(samples), win):
        seg = samples[i:i + win]
        if not seg:
            continue
        ms = sum(x * x for x in seg) / len(seg)
        blocks.append(ms)
    if not blocks:
        return 1e-6
    peak_ms = max(blocks)
    thresh = peak_ms * 0.01  # -20 dB relative gate
    active = [b for b in blocks if b >= thresh]
    return math.sqrt(sum(active) / len(active)) if active else math.sqrt(sum(blocks) / len(blocks))

voice_path, music_path, sfx_path = sys.argv[1:4]
voice = load_mono(voice_path)
N = len(voice)
music = load_mono(music_path, N)
sfx = load_mono(sfx_path, N)

v_rms = gated_rms(voice)
v_peak = max(abs(x) for x in voice) or 1e-6
m_rms = gated_rms(music) or 1e-6
s_rms = gated_rms(sfx) or 1e-6
s_peak = max(abs(x) for x in sfx) or 1e-6

# Music exactly 50% (-6.0 dB) of voice gated RMS
m_gain = (0.50 * v_rms) / m_rms
# SFX at 43% (-7.3 dB) gated RMS, and peak capped <= 0.7x voice peak
s_gain = min((0.43 * v_rms) / s_rms, (0.70 * v_peak) / s_peak)

music_scaled = [x * m_gain for x in music]
sfx_scaled = [x * s_gain for x in sfx]

m_db = 20 * math.log10((gated_rms(music_scaled)) / v_rms)
s_db = 20 * math.log10((gated_rms(sfx_scaled)) / v_rms)
s_pk_ratio = max(abs(x) for x in sfx_scaled) / v_peak

print(f"Voice gated RMS: {20*math.log10(v_rms):.2f} dBFS | peak: {v_peak:.3f}")
print(f"Music vs voice: {m_db:.2f} dB (target -6.02 dB)")
print(f"SFX vs voice:   {s_db:.2f} dB | peak ratio: {s_pk_ratio:.3f} (cap <= 0.700)")

mix = [voice[i] + music_scaled[i] + sfx_scaled[i] for i in range(N)]
peak_mix = max(abs(x) for x in mix) or 1.0
lin = min(1.0, 0.96 / peak_mix)
pcm = array.array("h", [max(-32767, min(32767, int(round(math.tanh(x * lin) / math.tanh(1.0) * 32767)))) for x in mix])

with wave.open("short/mix_raw.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("Wrote short/mix_raw.wav", len(pcm) / SR)
