const byId=id=>document.getElementById(id)
const canvas=byId('scene'),hud=byId('hud'),timeline=byId('timeline')
const buttons=[...document.querySelectorAll('[data-mode]')]
const handles=[...document.querySelectorAll('.handle')]
const exporting=location.hash==='#render'
const renderer=printPass(canvas)
const quality=byId('quality')
let current=exporting?0:23,mode='move',playing=false,lock4K=false
let raf=0,nextTime=0,dirty=false,hideTimer
let bones,gesture=null
let liveUnits=240,headroom=0,scrubbing=false,settleTimer
const pointers=new Map()

// Use a full UHD back buffer whenever the drawing is still. During playback or
// manipulation, keep all the poses even on a slow software GL implementation.
// Only the live preview can adapt; #render bypasses sizing and timing entirely.
function sizeStage() {
  const live=playing||gesture||scrubbing
  const units=live&&!lock4K?liveUnits:240
  if(canvas.width!==16*units) {
    canvas.width=16*units;canvas.height=9*units
  }
  quality.textContent=lock4K?'4K ✓':units===240?'4K':'Auto'
  quality.title=lock4K?'4K locked · Allow adaptive playback':
    `Adaptive preview · ${canvas.width} × ${canvas.height} · Lock at 4K`
}
function render(frame=current) {
  current=(round(frame)%COUNT+COUNT)%COUNT
  if(!exporting)sizeStage()
  const k=shot(current)
  const start=performance.now()
  bones=renderer.draw(k)
  dirty=false
  if(exporting)return
  const cost=performance.now()-start
  if(!lock4K&&cost>41) {
    headroom=0
    const proposed=floor(canvas.width/16*sqrt(29/cost))
    liveUnits=min(liveUnits,max(54,proposed))
  } else if(!lock4K&&playing&&liveUnits<240) {
    // A slow first draw can include shader compilation. Recover quality on a
    // fast GPU instead of permanently budgeting for the cold-start frame.
    headroom=cost<23?headroom+1:0
    if(headroom>=12) {
      liveUnits=min(240,round(liveUnits*1.22))
      headroom=0
    }
  }
  timeline.value=current
  byId('readout').textContent=String(current+1).padStart(2,'0')+' / '+COUNT
  handles.forEach((handle,i)=>{
    const point=i<2?bones.sides[i].wrist:bones.orbs[i-2]
    handle.hidden=mode!=='pose'||current<2||!point
    if(!handle.hidden) {
      const [x,y]=stagePoint(k,point)
      handle.style.left=(50+(x-W/2)*rig.zoom*100/W)+'%'
      handle.style.top=(50+(y-H/2)*rig.zoom*100/H)+'%'
    }
  })
}
function wake() {
  hud.classList.remove('idle')
  clearTimeout(hideTimer)
  if(playing)hideTimer=setTimeout(()=>hud.classList.add('idle'),2600)
}
function schedule() {
  if(!raf)raf=requestAnimationFrame(tick)
}
function redraw() { dirty=true;schedule() }
function tick(time) {
  raf=0
  let target=current
  if(playing&&!gesture) {
    if(time+1.5>=nextTime) {
      target=(current+1)%COUNT
      nextTime=max(time,nextTime+1000/FPS)
    }
    schedule()
  }
  if(dirty||target!==current)render(target)
}
function play(on) {
  playing=on
  nextTime=performance.now()+1000/FPS
  byId('play').classList.toggle('playing',playing)
  byId('play').setAttribute('aria-label',playing?'Pause':'Play')
  if(on)schedule()
  else if(canvas.width!==3840)redraw()
  wake()
}
function seek(n) {
  if(!Number.isFinite(n))return
  if(!exporting) {
    play(false)
    clearTimeout(settleTimer);scrubbing=false
  }
  render(n)
}
function preview() {
  scrubbing=true
  clearTimeout(settleTimer)
  settleTimer=setTimeout(()=>{
    scrubbing=false
    if(!playing&&canvas.width!==3840)redraw()
  },140)
  redraw()
}
function selectMode(name) {
  mode=name
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===name))
  byId('tip').textContent={
    move:'Drag to move · Shift-drag to turn · Scroll or pinch to zoom',
    pose:'Drag a wrist or ink spot · Reset to restore the walk',
    camera:'Drag to turn the figure and street · Scroll or pinch to zoom'
  }[name]
  if(mode==='pose')seek(current<6?23:current)
  else redraw()
  wake()
}
function reset() {
  Object.assign(rig,{x:0,y:0,yaw:0,pitch:0,zoom:1,hands:[null,null],orbs:[]})
  selectMode('move')
  render()
}
function position(e) {
  const rect=canvas.getBoundingClientRect()
  return [(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height]
}
function handSpace(p) {
  const k=shot(current)
  return [480+(480+(p[0]-480)/rig.zoom-k.ax)/k.s,
    462+(270+(p[1]-270)/rig.zoom-k.ay)/k.s]
}
function zoom(value) {
  rig.zoom=clamp(value,1,3.5)
  rig.x=clamp(rig.x,-384/rig.zoom,384/rig.zoom)
  rig.y=clamp(rig.y,-185/rig.zoom,165/rig.zoom)
  preview()
}
function begin(e) {
  if(e.button!==0&&e.button!==2)return
  canvas.setPointerCapture(e.pointerId)
  const p=position(e)
  pointers.set(e.pointerId,p)
  if(pointers.size===2) {
    const [a,b]=pointers.values()
    gesture={kind:'pinch',span:max(1,distance(a,b)),zoom:rig.zoom}
    return
  }
  if(pointers.size!==1)return
  const kind=e.shiftKey||e.button===2?'camera':mode
  if(current<2&&kind!=='camera')render(23)
  const local=handSpace(p)
  const points=[...bones.sides.map(s=>s.wrist),...bones.orbs]
  const distances=points.map(q=>distance(local,q))
  const point=distances.indexOf(min(...distances))
  gesture={kind,start:p,x:rig.x,y:rig.y,yaw:rig.yaw,pitch:rig.pitch,moved:false,point}
  if(kind==='pose')play(false)
  wake()
}
function drag(e) {
  if(!gesture||!pointers.has(e.pointerId))return
  const p=position(e),a=gesture
  pointers.set(e.pointerId,p)
  if(a.kind==='pinch') {
    if(pointers.size===2)zoom(a.zoom*distance(...pointers.values())/a.span)
    return
  }
  const dx=p[0]-a.start[0],dy=p[1]-a.start[1]
  if(!a.moved&&hypot(dx,dy)<2)return
  a.moved=true
  if(a.kind==='pose') {
    if(a.point<2)rig.hands[a.point]=handSpace(p)
    else rig.orbs[a.point-2]=handSpace(p)
  } else if(a.kind==='camera') {
    rig.yaw=clamp(a.yaw+dx/298,-1.18,1.18)
    rig.pitch=clamp(a.pitch+dy/224,-.86,.81)
  } else {
    rig.x=clamp(a.x+dx/rig.zoom,-384/rig.zoom,384/rig.zoom)
    rig.y=clamp(a.y+dy/rig.zoom,-185/rig.zoom,165/rig.zoom)
  }
  redraw()
}
function release(e) {
  if(!pointers.delete(e.pointerId)||pointers.size||!gesture)return
  const a=gesture;gesture=null
  if(a.kind==='move'&&!a.moved&&e.type==='pointerup')play(!playing)
  else if(playing)play(true)
  else if(canvas.width!==3840)redraw()
}
async function fullscreen() {
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
}

// The export entry point seeks the same drawing routine as the live stage.
window.ink={
  seek,reset,play:()=>play(true),pause:()=>play(false),
  get frame(){return current},get playing(){return playing},
  get rig(){return structuredClone(rig)},
  get wrists(){return bones.sides.map(s=>stagePoint(shot(current),s.wrist))},
  get spots(){return bones.orbs.map(p=>stagePoint(shot(current),p))},
  printEffect:renderer.effect,frames:COUNT,fps:FPS
}
if(exporting) {
  document.documentElement.classList.add('clean')
  render()
  return
}
canvas.addEventListener('pointerdown',begin)
canvas.addEventListener('pointermove',drag)
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('dblclick',reset)
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  zoom(rig.zoom*Math.exp(-e.deltaY*(e.deltaMode?.035:.0017)))
  wake()
},{passive:false})
document.addEventListener('pointermove',wake,{passive:true})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&playing)play(true)})
byId('reset').onclick=reset
byId('full').onclick=fullscreen
byId('full').hidden=!document.fullscreenEnabled
byId('play').onclick=()=>play(!playing)
quality.onclick=()=>{
  lock4K=!lock4K;quality.setAttribute('aria-pressed',String(lock4K));redraw()
  wake()
}
timeline.oninput=()=>{
  scrubbing=true;play(false)
  current=Number(timeline.value)
  preview()
}
for(const b of buttons)b.onclick=()=>selectMode(b.dataset.mode)
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key===' '&&e.target.tagName==='BUTTON')return
  switch(e.key.toLowerCase()) {
    case ' ': if(!e.repeat) play(!playing);break
    case 'arrowright':seek(current+1);break
    case 'arrowleft':seek(current-1);break
    case 'home':seek(0);break
    case 'end':seek(COUNT-1);break
    case 'm':selectMode('move');break
    case 'p':selectMode('pose');break
    case 'c':selectMode('camera');break
    case 'r':reset();break
    case 'f':fullscreen();break
    case '+':case '=':zoom(rig.zoom*1.16);break
    case '-':zoom(rig.zoom/1.16);break
    default:return
  }
  e.preventDefault()
  wake()
})
// Start as a manipulable 4K drawing. Playback is opt-in so the first drag can
// always grab the pose that was visible when the page opened.
render()
