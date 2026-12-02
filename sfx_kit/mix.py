#!/usr/bin/env python3
"""mix.py video.mp4 timeline.json out.mp4 [--sfx_db -2] [--lib lib] [--event_map event_map.json] [--seed 1]
يحط مؤثرات المكتبة على الفيديو حسب timeline (t بالثواني + event من event_map). الصوت الأصلي بيفضل زي ما هو."""
import json,sys,subprocess,random,os,argparse
p=argparse.ArgumentParser();p.add_argument('video');p.add_argument('timeline');p.add_argument('out')
p.add_argument('--lib',default=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib'))
p.add_argument('--event_map',default=os.path.join(os.path.dirname(os.path.abspath(__file__)),'event_map.json'))
p.add_argument('--stem',action='store_true',help='خرّج SFX لوحدها');p.add_argument('--sfx_db',type=float,default=8.0);p.add_argument('--seed',type=int,default=1);a=p.parse_args()
random.seed(a.seed);M=json.load(open(a.event_map));T=json.load(open(a.timeline))
inputs=['-i',a.video];flt=[];lab=[];i=1
for ev in T:
    name=ev['event'];amb=name.startswith('ambience:')
    if amb:
        b=M['ambience_beds'][name.split(':')[1]];sfx=b['sfx'];g=b['gain_db'];off=0;dur=ev.get('dur',3)
    else:
        e=M['events'][name];sfx=ev.get('sfx') or random.choice(e['sfx']);g=ev.get('gain_db',e['gain_db']);off=e['offset_s'];dur=None
    start=max(0,ev['t']+off)
    f=os.path.join(a.lib,sfx+'.wav')
    if amb: inputs+=['-stream_loop','-1','-i',f]
    else: inputs+=['-i',f]
    ms=int(start*1000);gg=g+a.sfx_db
    ch=f'[{i}:a]'
    if amb: ch+=f'atrim=0:{dur},afade=t=in:d=0.4,afade=t=out:st={max(0,dur-0.6)}:d=0.6,'
    flt.append(f'{ch}volume={gg}dB,adelay={ms}|{ms}[s{i}]');lab.append(f'[s{i}]');i+=1
flt.append(f'[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={0 if a.stem else 1}[o]')
flt.append('[o]'+''.join(lab)+f'amix=inputs={len(lab)+1}:normalize=0:duration=first,alimiter=limit=0.97:level=disabled[m]')
cmd=['ffmpeg','-y','-v','error']+inputs+['-filter_complex',';'.join(flt),'-map','0:v','-map','[m]','-c:v','copy','-c:a','aac','-b:a','192k',a.out]
subprocess.run(cmd,check=True);print('ok',a.out,len(lab),'sounds')
