"""Reproducible 40-second paper-theatre intro. Original game assets only.
Run render_stage.mjs first; then python render_intro.py [--audio MIX.wav].
Requires Pillow and ffmpeg. Captions are part of the picture.
"""
from pathlib import Path
import math, argparse, subprocess, random
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).resolve().parent
FPS=24; WIDTH=1600; HEIGHT=900; DURATION=40
PLUM=(27,18,31)
parser=argparse.ArgumentParser()
parser.add_argument('--audio',type=Path)
parser.add_argument('--preview',action='store_true')
parser.add_argument('--output',type=Path,default=ROOT/'intro.mp4')
args=parser.parse_args()
house=Image.open(ROOT/'../bilder/startbild.webp').convert('RGB')
stage=Image.open(ROOT/'stage.png').convert('RGB')
detective=Image.open(ROOT/'../bilder/jetzt.webp').convert('RGBA')
# Bundled, licensed handwriting face: readable at mobile game scale.
fontpath=ROOT/'../fonts/caveat-bold.ttf'
font=ImageFont.truetype(str(fontpath),56)
label=ImageFont.truetype(str(fontpath),29)
def clamp(v,a,b):return max(a,min(b,v))
def smooth(x):x=clamp(x,0,1);return x*x*(3-2*x)
def lerp(a,b,t):return a+(b-a)*t
def between(t,a,b):return smooth((t-a)/(b-a))
def cam(im,x,y,h):
    w=h*WIDTH/HEIGHT
    x=clamp(x,w/2,im.width-w/2); y=clamp(y,h/2,im.height-h/2)
    left=x-w/2;top=y-h/2
    f=im.transform((WIDTH,HEIGHT),Image.Transform.AFFINE,(w/WIDTH,0,left,0,h/HEIGHT,top),resample=Image.Resampling.BICUBIC)
    return f,(left,top,HEIGHT/h)
def hall(x,y,h):return cam(stage,2*x,2*y,2*h)
def caption(f,who,lines,where='top',alpha=1):
    if alpha<=0:return f
    d=ImageDraw.Draw(f); maxw=max(d.textlength(s,font=font) for s in lines)
    w=int(max(maxw+92,320)); h=53+len(lines)*57
    x=(WIDTH-w)//2;y=45 if where=='top' else HEIGHT-h-45
    overlay=Image.new('RGBA',(w+24,h+24)); dr=ImageDraw.Draw(overlay)
    # A cut paper strip, with a second cardstock layer and a softly offset shadow.
    pts=[(10,12),(w*.30,5),(w*.70,8),(w+3,4),(w+9,h*.44),(w+2,h+6),(w*.55,h+4),(13,h+10),(7,h*.46)]
    dr.polygon([(a+5,b+6) for a,b in pts],fill=(20,15,23,125))
    dr.polygon([(a+1,b+3) for a,b in pts],fill=(178,146,125,255))
    dr.polygon(pts,fill=(245,235,213,255),outline=(93,66,79,255),width=2)
    dr.text((35,12),who,font=label,fill=(106,49,62,255),anchor='lt')
    for j,s in enumerate(lines):
        dr.text((35,44+j*57),s,font=font,fill=(34,27,40,255),anchor='lt')
    if alpha<1:overlay.putalpha(overlay.getchannel('A').point(lambda v:round(v*alpha)))
    f.paste(overlay,(x,y),overlay);return f
def sprite(f,coords,x,foot,h,t,walking=True):
    l,top,sc=coords;s=2*sc
    # 12 fps pose holds and slightly asymmetric paper bob.
    step=math.floor(t*12)/12
    bob=3.0*abs(math.sin(step*math.pi*2.2)) if walking else .55*math.sin(step*2)
    sw=round(detective.width/detective.height*h*s);sh=round(h*s)
    im=detective.resize((sw,sh),Image.Resampling.LANCZOS)
    im=im.rotate((1.6*math.sin(step*math.pi*2.2) if walking else .4*math.sin(step*2)),resample=Image.Resampling.BICUBIC,expand=True)
    fx=round((x*2-l)*sc-im.width/2);fy=round((foot*2-top)*sc-im.height-bob*s)
    f.paste(im,(fx,fy),im);return f
def flake(f,coords,t):
    l,top,s=coords
    for i in range(10):
        p=(t*.22+i*.147)%1
        x=1115+130*p+19*math.sin(i*3+t*.53); y=520+110*p+27*math.sin(i*7)
        px=(x-l)*s;py=(y-top)*s;r=(2.5+i%3)*s
        if not (0<px<WIDTH and 0<py<HEIGHT):continue
        dr=ImageDraw.Draw(f)
        for j in range(3):
            a=j*math.pi/3+t*.4+i
            dr.line((px-r*math.cos(a),py-r*math.sin(a),px+r*math.cos(a),py+r*math.sin(a)),fill=(226,221,221),width=max(1,int(s)))
def frame(t):
    if t<12.25:
        q=between(t,0,8.0); r=between(t,8,11.65)
        x=lerp(768,750,r);y=lerp(590+12*q,720,r);h=lerp(864-38*q,500,r)
        f,c=cam(house,x,y,h);flake(f,c,t)
        if t<.6:f=Image.blend(Image.new('RGB',f.size,PLUM),f,smooth(t/.6))
        if t>11.55:f=Image.blend(f,Image.new('RGB',f.size,PLUM),between(t,11.55,11.95))
        if 0.8<=t<=7.8:caption(f,'HENRIKE JETZT',['Dienstagabend. Ein Anruf ohne Namen,','eine Adresse: Haus Immerda.'],alpha=min(between(t,.8,1.15),1-between(t,7.4,7.8)))
        return f
    if t<20.4:
        q=between(t,12.25,15.25)
        f,c=hall(lerp(420,448,q),360,460)
        sprite(f,c,lerp(280,490,q),569,330,t,walking=t<15.25)
        if t<12.8:f=Image.blend(Image.new('RGB',f.size,PLUM),f,between(t,12.25,12.8))
        if 14.8<=t<20.3:caption(f,'HENRIKE JETZT',['Jetzt. Kommissarin Henrike Jetzt.','Ist hier jemand?'],alpha=min(between(t,14.8,15.1),1-between(t,20.0,20.3)))
        return f
    if t<25.5:
        q=between(t,20.4,21.4)
        f,c=hall(lerp(340,232,q),lerp(260,166,q),lerp(375,258,q))
        if 21.3<=t<25.3:caption(f,'KUCKUCK',['Kommt darauf an, wann.'],'bottom',min(between(t,21.3,21.55),1-between(t,25,25.3)))
        return f
    if t<30.5:
        q=between(t,25.5,29.3)
        f,c=hall(lerp(520,1134,q),lerp(226,181,q),lerp(450,250,q))
        return f
    if t<33.2:
        q=between(t,30.5,33.2)
        f,c=hall(lerp(1134,1135,q),lerp(181,370,q),lerp(250,460,q))
        return f
    q=between(t,33.2,38.9)
    f,c=hall(lerp(1135,1050,q),lerp(370,300,q),lerp(460,600,q))
    if 33.25<=t<39.05:caption(f,'HENRIKE JETZT',['Da liegt jemand vor der Standuhr.','Den sehe ich mir zuerst an.'],'top',min(between(t,33.25,33.55),1-between(t,38.75,39.05)))
    return f
if args.preview:
    shots=[2,10.5,13.4,17.2,23.2,28.8,31.7,34.2,39.9]
    grid=Image.new('RGB',(960,540))
    for n,t in enumerate(shots):grid.paste(frame(t).resize((320,180)),(n%3*320,n//3*180))
    grid.save(ROOT/'preview.jpg',quality=92);exit()
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{WIDTH}x{HEIGHT}','-r',str(FPS),'-i','-']
if args.audio:cmd+=['-i',str(args.audio),'-map','0:v','-map','1:a','-c:a','aac','-b:a','112k']
cmd+=['-c:v','libx264','-preset','fast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','-t',str(DURATION),str(args.output)]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(DURATION*FPS):
    proc.stdin.write(frame(i/FPS).tobytes())
    if i%(FPS*5)==0:print(f'{i/FPS:.0f}/{DURATION}s',flush=True)
proc.stdin.close()
if proc.wait():raise SystemExit('ffmpeg failed')
