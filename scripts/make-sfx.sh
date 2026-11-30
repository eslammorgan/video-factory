#!/usr/bin/env bash
# Builds the sound-effects library in public/sfx using only ffmpeg synthesis.
# Every sound is generated from scratch, so there is no license or attribution to worry about.
set -euo pipefail
cd "$(dirname "$0")/../public/sfx"
A="-ar 48000 -ac 1 -y -loglevel error"
g(){ ffmpeg -f lavfi -i "$2" -af "$3" $A "$1.wav"; }

# --- transitions
g whoosh       "anoisesrc=d=0.7:c=pink:a=0.9"   "bandpass=f=900:w=1400,afade=t=in:d=0.35,afade=t=out:st=0.35:d=0.35,volume=1.6"
g whoosh-fast  "anoisesrc=d=0.35:c=pink:a=0.9"  "highpass=f=600,afade=t=in:d=0.15,afade=t=out:st=0.15:d=0.2,volume=1.5"
g whoosh-low   "anoisesrc=d=0.9:c=brown:a=0.9"  "lowpass=f=700,afade=t=in:d=0.45,afade=t=out:st=0.45:d=0.45,volume=2.2"
g swipe        "anoisesrc=d=0.25:c=white:a=0.6" "bandpass=f=3000:w=2500,afade=t=in:d=0.08,afade=t=out:st=0.08:d=0.17"
g riser        "anoisesrc=d=1.6:c=pink:a=0.7"   "highpass=f=300,afade=t=in:d=1.5:curve=exp,afade=t=out:st=1.5:d=0.1,volume=1.4"
g reverse-swell "anoisesrc=d=1.2:c=brown:a=0.9" "lowpass=f=1200,afade=t=in:d=1.15:curve=qsin,afade=t=out:st=1.15:d=0.05,volume=2"
# --- hits and impacts
g impact       "sine=f=55:d=0.9"                "afade=t=out:st=0.05:d=0.85:curve=exp,volume=3"
g boom         "anoisesrc=d=1.2:c=brown:a=1"    "lowpass=f=160,afade=t=out:st=0.02:d=1.15:curve=exp,volume=4"
g thud         "sine=f=90:d=0.25"               "afade=t=out:st=0.01:d=0.24:curve=exp,volume=2.5"
g punch        "anoisesrc=d=0.2:c=white:a=1"    "lowpass=f=900,afade=t=out:st=0.01:d=0.19:curve=exp,volume=2"
# --- ui sounds
g pop          "sine=f=600:d=0.12"              "asetrate=48000*1.5,aresample=48000,afade=t=out:st=0.02:d=0.1,volume=1.2"
g pop-low      "sine=f=330:d=0.14"              "afade=t=out:st=0.02:d=0.12,volume=1.4"
g click        "anoisesrc=d=0.03:c=white:a=1"   "highpass=f=2000,afade=t=out:d=0.03,volume=1.5"
g tick         "sine=f=2200:d=0.04"             "afade=t=out:d=0.04"
g tock         "sine=f=1200:d=0.05"             "afade=t=out:d=0.05"
g blip         "sine=f=1320:d=0.09"             "afade=t=out:st=0.03:d=0.06,volume=0.8"
g bubble       "sine=f=400:d=0.18"              "vibrato=f=18:d=0.9,afade=t=out:st=0.05:d=0.13,volume=1.2"
g glitch       "anoisesrc=d=0.3:c=white:a=0.8" "acrusher=bits=4:mode=log:samples=40,tremolo=f=40:d=1,afade=t=out:st=0.2:d=0.1"
g typing       "anoisesrc=d=0.9:c=white:a=1"    "highpass=f=2500,tremolo=f=14:d=1,afade=t=out:st=0.8:d=0.1,volume=0.8"
# --- musical stingers
g ding         "sine=f=1318:d=1.2"              "afade=t=out:st=0.02:d=1.18:curve=exp,volume=0.9"
g chime        "sine=f=1760:d=1.5"              "aecho=0.8:0.6:120:0.4,afade=t=out:st=0.02:d=1.48:curve=exp,volume=0.7"
g bell-soft    "sine=f=880:d=2.2"               "aecho=0.8:0.7:200:0.35,afade=t=in:d=0.05,afade=t=out:st=0.1:d=2.1:curve=exp,volume=0.6"
g sparkle      "sine=f=2637:d=0.8"              "tremolo=f=22:d=0.9,afade=t=out:st=0.05:d=0.75,volume=0.5"
g success      "sine=f=988:d=0.18"              "afade=t=out:st=0.12:d=0.06"
ffmpeg -f lavfi -i "sine=f=1318:d=0.3" -af "afade=t=out:st=0.05:d=0.25" $A s2.wav
ffmpeg -i success.wav -i s2.wav -filter_complex "[0][1]concat=n=2:v=0:a=1,volume=0.9" $A success2.wav && mv success2.wav success.wav && rm s2.wav
g error        "sine=f=220:d=0.4"               "tremolo=f=12:d=0.8,afade=t=out:st=0.2:d=0.2,volume=1.2"
# --- ambience (quiet beds)
g wind-soft    "anoisesrc=d=6:c=pink:a=0.25"    "lowpass=f=500,tremolo=f=0.3:d=0.5,afade=t=in:d=1,afade=t=out:st=5:d=1"
g space-hum    "sine=f=60:d=6"                  "tremolo=f=0.2:d=0.6,afade=t=in:d=1,afade=t=out:st=5:d=1,volume=0.8"
g room-tone    "anoisesrc=d=6:c=brown:a=0.15"   "lowpass=f=300,afade=t=in:d=1,afade=t=out:st=5:d=1"
# --- mechanical (car, house, how it works)
g engine-start "sine=f=40:d=1.5"                "vibrato=f=25:d=1,afade=t=in:d=0.4,afade=t=out:st=1.1:d=0.4,volume=3"
g ratchet      "anoisesrc=d=0.6:c=white:a=1"    "highpass=f=1500,tremolo=f=20:d=1,afade=t=out:st=0.5:d=0.1,volume=0.9"
g hammer       "sine=f=180:d=0.18"              "afade=t=out:st=0.005:d=0.17:curve=exp,volume=2.5"
g drip         "sine=f=1100:d=0.15"             "asetrate=48000*0.7,aresample=48000,afade=t=out:st=0.02:d=0.13,volume=1.2"
g zap          "anoisesrc=d=0.35:c=white:a=0.9" "bandpass=f=2500:w=800,tremolo=f=60:d=1,afade=t=out:st=0.25:d=0.1"
g gears        "anoisesrc=d=1:c=white:a=0.8"    "bandpass=f=1800:w=600,tremolo=f=9:d=1,afade=t=out:st=0.85:d=0.15"
# --- level every sound: hits/ui peak at -3 dB, ambience beds at -14 dB
for f in *.wav; do
  m=$(ffmpeg -i "$f" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-*[0-9.]*\) dB.*/\1/p')
  case "$f" in wind-soft*|space-hum*|room-tone*) t=-14;; *) t=-3;; esac
  gain=$(python3 -c "print(round($t-($m),2))")
  ffmpeg -i "$f" -af "volume=${gain}dB" $A "n_$f" && mv "n_$f" "$f"
done
ls | wc -l
