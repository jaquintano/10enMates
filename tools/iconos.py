# Icono: un "10" hecho con el eje y la circunferencia goniométrica
from PIL import Image, ImageDraw
import math
def icon(size, pad, path, rounded):
    k=4; n=size*k; im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,n-1,n-1), radius=int(n*.22) if rounded else 0, fill=(24,32,58,255))
    u=n*(1-2*pad); ox=n*pad; w=int(u*.115)
    h=u*.62; top=(n-h)/2; r=h/2
    x1=ox+u*.13; d.rounded_rectangle((x1-w/2,top,x1+w/2,top+h),radius=w//2,fill=(255,255,255,255))
    cx,cy=ox+u*.64,n/2
    d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(255,255,255,255),width=w)
    a=math.radians(45); R=r-w/2; px,py=cx+R*math.cos(a),cy-R*math.sin(a)
    d.line((cx,cy,px,py),fill=(255,122,77,255),width=int(w*.7)); q=w*.85
    d.ellipse((px-q,py-q,px+q,py+q),fill=(255,122,77,255)); q=w*.35; d.ellipse((cx-q,cy-q,cx+q,cy+q),fill=(255,122,77,255))
    im.resize((size,size),Image.LANCZOS).save(path)
icon(192,.12,'app/icons/192.png',True); icon(512,.12,'app/icons/512.png',True); icon(512,.22,'app/icons/maskable.png',False)
