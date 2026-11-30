import json, sys, subprocess, urllib.parse, os
from PIL import Image, ImageDraw
UA="sicha-video/1.0 (educational)"
qs=json.loads(sys.argv[1]); out=sys.argv[2]; OFF=int(sys.argv[3]) if len(sys.argv)>3 else 0
rows=[]; meta={}
for q in qs:
    url="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode({"action":"query","generator":"search","gsrsearch":q+" filetype:bitmap","gsrnamespace":6,"gsrlimit":7,"prop":"imageinfo","iiprop":"url|size|extmetadata","iiurlwidth":360,"format":"json"})
    d=json.loads(subprocess.check_output(["curl","-s","-m","30","-A",UA,url]))
    pages=sorted(d.get("query",{}).get("pages",{}).values(),key=lambda p:p.get("index",0))
    row=[]
    for p in pages:
        i=p["imageinfo"][0]; lic=i.get("extmetadata",{}).get("LicenseShortName",{}).get("value","?")
        if i["width"]<1400: continue
        fn=f"stock/th_{OFF+len(meta)}.jpg"; subprocess.run(["curl","-s","-m","30","-A",UA,"-o",fn,i["thumburl"]])
        try: im=Image.open(fn).convert("RGB")
        except Exception: continue
        k=OFF+len(meta); meta[k]={"q":q,"title":p["title"],"w":i["width"],"h":i["height"],"lic":lic,"url":i["url"]}
        im.thumbnail((300,200)); row.append((k,im))
    rows.append((q,row))
W=7*310+10; H=sum(230 for _ in rows); c=Image.new("RGB",(W,H),"white"); d=ImageDraw.Draw(c); y=0
for q,row in rows:
    d.text((5,y+2),q,fill=(200,0,0)); x=5
    for k,im in row: c.paste(im,(x,y+16)); d.rectangle([x,y+16,x+40,y+30],fill=(0,0,0)); d.text((x+3,y+17),str(k),fill=(255,255,0)); x+=310
    y+=230
c.save(out,quality=85); json.dump(meta,open(out+".json","w"),indent=0)
print(len(meta))
