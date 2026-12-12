// Design coordinates, not a raster size. Each path is scan-converted directly
// at the current backing resolution (four device pixels per unit for UHD).
const W = 960, H = 540, COUNT = 28, FPS = 20, TAU = Math.PI * 2
const { sin, cos, abs, min, max, floor, round, sqrt, hypot, PI } = Math
const mix = (a,b,t) => a + (b-a)*t
const clamp = (x,a=0,b=1) => max(a,min(b,x))
const between = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus = (p,x,y) => [p[0]+x,p[1]+y]
const offset = (p,v,f) => [p[0]+v[0]*f,p[1]+v[1]*f]
const normal = (a,b) => {
  const x=b[0]-a[0], y=b[1]-a[1], len=hypot(x,y)||1
  return [-y/len,x/len]
}
const distance = (a,b) => hypot(a[0]-b[0],a[1]-b[1])

// Separate deterministic random streams for the various depths. A camera
// move never changes which windows are lit or where an ink droplet lands.
let state = 1
function seed(i) { state=(i*2654435761)>>>0 }
function rand(lo=0,hi=1) {
  state=(Math.imul(1664525,state)+1013904223)>>>0
  return lo+(hi-lo)*state/4294967296
}
const pick = list => list[floor(rand(0,list.length))]
const signed = size => rand(-size,size)
const jitter = (p,r,ry=r) => plus(p,signed(r),signed(ry))
const alpha = (hex,a) => hex+round(clamp(a)*255).toString(16).padStart(2,'0')
const BLACK='#09050e'
let g

function stops(gradient,colors) {
  colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c))
  return gradient
}
const linear = (x,y,u,v,...colors) => stops(g.createLinearGradient(x,y,u,v),colors)
function glow(x,y,rx,ry,colors,blend='source-over') {
  g.save()
  g.translate(x,y); g.scale(rx,ry)
  g.globalCompositeOperation=blend
  g.fillStyle=stops(g.createRadialGradient(0,0,0,0,0,1),colors)
  g.fillRect(-1,-1,2,2)
  g.restore()
}
function dot(x,y,rx,ry,c,tilt=0) {
  g.fillStyle=c; g.beginPath()
  g.ellipse(x,y,max(.01,rx),max(.01,ry),tilt,0,TAU); g.fill()
}
function path(points,closed=false) {
  g.beginPath()
  g.moveTo(points[0][0],points[0][1])
  for (let i=1;i<points.length;i++) g.lineTo(points[i][0],points[i][1])
  if (closed) g.closePath()
}
function poly(points,c,line,width=1) {
  path(points,true); g.fillStyle=c; g.fill()
  if (line) { g.strokeStyle=line; g.lineWidth=width; g.stroke() }
}
function trace(points,c,width=1,closed=false) {
  path(points,closed); g.strokeStyle=c; g.lineWidth=width; g.stroke()
}
function line(a,b,c,width=1) {
  g.strokeStyle=c; g.lineWidth=width; g.beginPath()
  g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke()
}
function curve(a,b,c,d,ink,w=1) {
  g.strokeStyle=ink; g.lineWidth=w; g.beginPath(); g.moveTo(...a)
  g.bezierCurveTo(...b,...c,...d); g.stroke()
}
function cubic(a,b,c,d,t) {
  const m=1-t, r=m*m*m,s=3*m*m*t,u=3*m*t*t,v=t*t*t
  return [a[0]*r+b[0]*s+c[0]*u+d[0]*v,a[1]*r+b[1]*s+c[1]*u+d[1]*v]
}

// Broad pen with a variable nib, a split tip and separately drawn bristles.
function brush(a,b,c,d,width,color,hairs=3,ragged=.17) {
  const edge=[], reverse=[]
  const n=max(7,min(36,round((distance(a,b)+distance(b,c)+distance(c,d))/9)))
  let previous=a
  for (let i=0;i<=n;i++) {
    const t=i/n, p=cubic(a,b,c,d,t), q=cubic(a,b,c,d,t+.015)
    const v=normal(previous,q), w=width*.5*(sin(PI*t)**.68)
    edge.push(offset(p,v,w*(1+signed(ragged))))
    reverse.push(offset(p,v,-w*(1+signed(ragged))))
    previous=p
  }
  poly(edge.concat(reverse.reverse()),color)
  for (let i=0;i<hairs;i++) {
    const q=signed(width*.77)
    curve(jitter(a,width*.16),offset(b,normal(a,c),q),
      offset(c,normal(b,d),q*rand(.7,1.55)),jitter(d,width*.08),
      color,rand(.18,.36+width*.032))
  }
}
function scratchRing(p,rx,ry,tilt,c,count=4,weight=.55) {
  const ca=cos(tilt),sa=sin(tilt)
  let phase=rand(0,TAU)
  for (let j=0;j<count;j++) {
    const scale=rand(.69,1.2), ox=signed(rx*.14), oy=signed(ry*.13)
    const end=phase+rand(3.9,7.1), pts=[]
    for (let t=phase;t<end;t+=.24) {
      const x=ox+rx*cos(t)*(scale+signed(.033))
      const y=oy+ry*sin(t)*(scale+signed(.033))
      pts.push(plus(p,x*ca-y*sa,x*sa+y*ca))
    }
    trace(pts,c,weight*rand(.42,1.6))
    phase=end-.9
  }
}
function chip(x,y,r,c,stretch=1) {
  const a=rand(-PI,PI), v=cos(a)*r, w=sin(a)*r
  poly([[x+v,y+w*stretch],[x+w*.8,y-v*.9*stretch],
    [x-v*.9,y-w*stretch],[x-w*.36,y+v*.6*stretch]],c)
}
function spray(p,rx,ry,count,palette,size=1) {
  for (let j=0;j<count;j++) {
    const a=rand(0,TAU), q=rand()**1.45
    const x=p[0]+rx*q*cos(a), y=p[1]+ry*q*sin(a)
    const r=(.16+rand()**6*2.9)*size
    if (r>1.2) chip(x,y,r,pick(palette),rand(.5,1.8))
    else {
      g.fillStyle=pick(palette)
      g.fillRect(x,y,r,r*rand(.65,2.1))
    }
  }
}
function jagged(a,b,drift,steps=6) {
  const pts=[a], v=normal(a,b)
  for (let i=1;i<steps;i++) pts.push(offset(between(a,b,i/steps),v,signed(drift)))
  pts.push(b)
  return pts
}
function mass(x,y,rx,ry,c,irregularity=.2,n=22) {
  const pts=[]
  for (let j=0;j<n;j++) {
    const t=j*TAU/n,r=1+signed(irregularity)
    pts.push([x+rx*r*cos(t),y+ry*r*sin(t)])
  }
  poly(pts,c)
}

// The camera retreats, drops to the pavement and then snaps in again.
// Keys: vanishing point, horizon, roll, foot registration, figure height,
// sun position, sun stop, lens smear and chromatic separation.
const KEYS = [
  [505,270,-.015,512,354,.27,508,157,1.1,.20,.21],
  [481,242,-.101,482,367,.45,496,149,.57,.58,.46],
  [471,212,-.052,479,566,1.84,486,111,.43,.67,.69],
  [480,198,-.029,482,586,1.93,482,96,.36,.74,.84],
  [480,185,.001,487,585,1.87,480,108,.41,.75,1.0],
  [472,209,.036,491,622,2.00,489,89,.44,.89,1.21],
  [483,434,-.018,489,503,1.48,537,164,1.40,1.12,1.70],
  [487,410,.006,486,510,1.36,525,145,.77,.84,1.24],
  [466,327,.012,478,482,1.12,537,166,.37,.36,.55],
  [470,335,.014,478,478,1.11,538,165,.39,.29,.52],
  [483,347,.006,475,474,1.10,538,156,.52,.19,.25],
  [480,352,.005,474,471,1.09,539,150,.54,.15,.20],
  [476,338,-.005,472,467,1.08,538,176,.40,.09,.18],
  [475,340,-.003,472,465,1.07,539,174,.38,.06,.17],
  [473,350,-.004,473,463,1.05,527,146,.51,.055,.16],
  [475,354,.001,473,462,1.05,525,147,.54,.04,.15],
  [478,351,.005,475,461,1.04,523,150,.55,.24,.16],
  [478,351,.003,477,460,1.025,519,156,.55,.16,.15],
  [479,352,.001,478,460,1.02,517,156,.58,.12,.13],
  [478,352,0,478,459,1.015,515,156,.64,.07,.10],
  [479,353,-.003,479,460,1.01,510,165,.83,.055,.10],
  [480,354,-.001,479,461,1.01,510,166,.92,.04,.11],
  [480,355,0,480,462,1,511,164,1.08,.03,.14],
  [480,355,0,480,463,1,510,163,1.36,.03,.18],
  [475,335,.009,472,453,1.054,531,169,1.05,.92,1.26],
  [473,337,.007,472,452,1.05,530,169,.97,.74,1.09],
  [477,342,.002,470,449,1.032,523,158,.89,.57,.86],
  [477,342,.002,470,447,1.03,523,158,.92,.52,.84],
]
const rig={x:0,y:0,yaw:0,pitch:0,zoom:1,hands:[null,null],orbs:[]}
function shot(n) {
  const [x,y,roll,ax,ay,s,sx,sy,stop,smear,split]=KEYS[n]
  const yaw=rig.yaw, pitch=rig.pitch
  const angle=yaw*.84
  return {
    n, early:n<6, negative:n===6||n===7, wire:n===24||n===25||n===27,
    cx:x+yaw*190, cy:y+pitch*70, roll:roll+.018*yaw,
    ax:ax+rig.x, ay:ay+rig.y, s, angle, pitch,
    sx:sx+90*yaw, sy:sy+pitch*57, stop, smear, split,
  }
}
function stagePoint(k,p) {
  return [k.ax+(p[0]-480)*k.s,k.ay+(p[1]-462)*k.s]
}
