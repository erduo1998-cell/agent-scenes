"""Build the bundled audio from the local earshot renders of src/audio/kit.json.
Usage: python scripts/make_sound.py /path/to/rendered-kit
Requires numpy, scipy, soundfile and ffmpeg. Normal letter builds use the bundled MP3s.
"""
from pathlib import Path
import argparse
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal

RATE = 48000
OUT = Path(__file__).resolve().parents[1] / 'src/audio'
rng = np.random.default_rng(2412)

def silent(seconds):
    return np.zeros(round(seconds * RATE))

def place(dst, start, src, level=1):
    offset = round(start * RATE)
    count = min(len(src), len(dst) - offset)
    if count > 0:
        dst[offset:offset+count] += level * src[:count]

def speed(samples, ratio):
    return np.interp(np.arange(0, len(samples)-1, ratio), np.arange(len(samples)), samples)

def export(name, samples, peak):
    samples = samples * (peak / max(np.max(np.abs(samples)), .001))
    samples[-960:] *= np.linspace(1, 0, 960)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(RATE),
                    '-ac','1','-i','pipe:0','-map_metadata','-1','-codec:a','libmp3lame','-q:a','3',
                    str(OUT / (name+'.mp3'))], input=samples.astype('<f4').tobytes(), check=True)

def action(name, duration, parts):
    out = silent(duration)
    for at, sample, gain, pitch in parts:
        place(out, at, speed(sample, pitch), gain)
    export(name, out, .68)

def comb(note, sample):
    # A small spring-steel tooth, its short inharmonic attack and the wooden case beneath.
    f = 440 * 2**((note-69)/12)
    t = np.arange(2*RATE)/RATE
    bell = sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t/tau)
               for k,a,tau in [(1,.76,.59),(2.008,.21,.29),(3.89,.13,.095),(6.14,.095,.045)])
    bell *= 1-np.exp(-t/.0032)
    place(bell, 0, speed(sample, f/523.25), .44)
    return bell

def music(tine, gear):
    # Quarter-note beats in 3/4; F is F sharp in G major. One exposed line on the comb.
    bars = ['D1','G1 G.5 A.5 G.5 F.5','E1 E1 E1','A1 A.5 B.5 A.5 G.5','F1 D1 D1',
            'B1 B.5 c.5 B.5 A.5','G1 E1 D.5 D.5','E1 A1 F1','G2 D1',
            'G1 G1 G1','F2 F1','G1 F1 E1','D2 B1','c1 B1 A1','d1 D1 D.5 D.5',
            'E1 A1 F1','G2']
    notes = dict(D=74,E=76,F=78,G=79,A=81,B=83,c=84,d=86)
    cached = {k:comb(n,tine) for k,n in notes.items()}
    out = silent(32.2)
    when = .47
    for bar in bars:
        notes_in_bar = bar.split()
        for i,token in enumerate(notes_in_bar):
            note, beats = token[0], float(token[1:])
            pin = when + rng.uniform(-.012,.012)
            place(out, pin, cached[note], (.85 if i==0 else .72)*rng.uniform(.94,1.05))
            place(out, max(0,pin-.012), speed(gear,1.32), .058)
            when += beats * .586 * (1+.017*np.sin(when*.72))
    # A small enclosed case reflection rather than a large reverberant hall.
    late = out.copy()
    for delay, gain in [(.031,.080),(.056,.037),(.083,.019)]:
        place(out, delay, late, gain)
    export('music-box', out, .59)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('kit', type=Path)
    args = ap.parse_args()
    def read(role):
        samples, sr = sf.read(args.kit / (role+'_1.wav'), always_2d=True)
        assert sr == RATE
        mono = samples.mean(axis=1)
        return mono / max(.01,np.max(np.abs(mono)))
    wax,paper,cloth,wood,air,tine,gear = map(read, ['wax','paper','cloth','wood','air','tine','gear'])
    def fibers(length):
        n = rng.normal(size=round(length*RATE))
        n = signal.sosfilt(signal.butter(2,[1050,6800],btype='bandpass',fs=RATE,output='sos'),n)
        t = np.arange(len(n))/RATE
        env = np.zeros_like(t)
        for at in rng.uniform(.02,length-.02,26):
            env += rng.uniform(.04,.20)*np.exp(-abs(t-at)/rng.uniform(.002,.010))
        return n * env * np.sin(np.pi*t/length)**.7
    action('wind',.59,[(at,gear,g,r) for at,g,r in [(0,.35,.69),(.073,.70,.77),(.119,.54,.85),(.158,.41,.96),(.192,.25,1.04),(.35,.49,.72),(.405,.35,.83),(.447,.23,.94)]] )
    action('seal',.39,[(0,wax,.56,.75),(.025,wood,.25,.70),(.04,fibers(.24),1.1,1)])
    action('slide',1.28,[(0,cloth,.43,.83),(.11,fibers(.99),1.35,1),(.34,paper,.46,.94)])
    action('fold',.59,[(0,paper,.66,1.42),(.012,fibers(.42),1.6,1),(.24,wood,.27,1.22)])
    action('paper',.73,[(0,paper,.62,1.09),(.012,fibers(.40),1.50,1)])
    action('ribbon',.80,[(0,cloth,.68,1.06),(.13,fibers(.40),1.0,1)])
    action('lid',.29,[(0,wood,.62,.83),(.045,wax,.21,1.32)])
    action('air',1.22,[(0,air,1,1)])
    action('chime',1.9,[(0,comb(86,tine),.55,1),(.115,comb(93,tine),.20,1),(.247,comb(98,tine),.08,1)])
    music(tine,gear)

if __name__ == '__main__':
    main()

