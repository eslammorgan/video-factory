#!/usr/bin/env python3
"""openverse_fetch.py "water drop" [--n 5] [--out real] [--token XXX]
بيجيب مؤثرات حقيقية من Openverse (category مش مستخدم: فلتر sound_effect بيرجّع صفر في Openverse، فبنفلتر بالمصدر) (الافتراضي Freesound وترخيص CC0 بس، من غير attribution؛ --licenses cc0,by لو هتكتب الكريدت) ويسجل المصدر في sources.csv.
شغّله على جهازك (الشبكة هنا مقفولة). افتح صفحة كل صوت واسمعه قبل ما تعتمده."""
import sys,argparse,csv,os,json,urllib.parse,urllib.request
p=argparse.ArgumentParser();p.add_argument('q');p.add_argument('--n',type=int,default=5);p.add_argument('--out',default='real');p.add_argument('--token');p.add_argument('--source',default='freesound');p.add_argument('--licenses',default='cc0');a=p.parse_args()
os.makedirs(a.out,exist_ok=True)
qs=urllib.parse.urlencode({'q':a.q,'source':a.source,'license':a.licenses,'license_type':'commercial','page_size':a.n,'duration':'short'})
req=urllib.request.Request('https://api.openverse.org/v1/audio/?'+qs,headers={'User-Agent':'video-factory/1.0'})
if a.token:req.add_header('Authorization','Bearer '+a.token)
r=json.load(urllib.request.urlopen(req,timeout=30))
with open(os.path.join(a.out,'sources.csv'),'a',newline='',encoding='utf-8') as f:
    w=csv.writer(f)
    for it in r['results']:
        fn=f"{a.q.replace(' ','_')}_{it['id'][:8]}.mp3";path=os.path.join(a.out,fn)
        try:urllib.request.urlretrieve(it['url'],path)
        except Exception as e:print('skip',it['id'],e);continue
        w.writerow([fn,it['title'],it.get('creator'),it['license'],it['license_version'],it['foreign_landing_url'],it.get('attribution')])
        print('saved',fn,it['license'],it['foreign_landing_url'])
