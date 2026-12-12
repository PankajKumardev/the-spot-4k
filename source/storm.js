function footprint(k,bones) {
  const back=k.n>=24
  seed(882+k.n)
  glow(467,466,125,40,['#02000aee','#06010c8e','#0d011500'])
  if(k.n<12||back) {
    const end=k.n<10?664:533
    for(const {d,foot} of bones.sides) {
      const q=[foot[0]+d*(k.n<10?61:23),end]
      brush(foot,plus(foot,-10,50),plus(q,25,-45),q,back?29:36,'#171023aa',7)
    }
  }
  for(const {d,foot} of bones.sides) {
    const x=foot[0]-d*3,y=foot[1]+9
    for(let j=0;j<7;j++)mass(x+signed(8),y+signed(5),rand(12,34),rand(3,7),'#06020eae',.6)
    spray([x,y],76,24,301,['#0e0918cd','#1910218a','#03000a'],1.03)
    for(let i=0;i<22;i++) {
      const a=[x+signed(9),y+signed(6)],b=plus(a,signed(77),signed(11))
      trace(jagged(a,b,2.1,6),pick(['#05010b9b','#0b0512ce','#2616219e']),rand(.19,1.32))
    }
  }
  if(k.n>=8) {
    const p=k.n<15?bones.sides[1].foot:bones.sides[0].foot
    const end=plus(p,k.n<15?14:-14,k.n<12?116:k.n<15?72:23)
    for(let j=0;j<15;j++) {
      const a=jitter(p,17,7),b=jitter(end,k.n>=12&&k.n<15?81:29,7)
      brush(a,jitter(a,14),jitter(b,14),b,rand(1,16),'#080510be',2,.79)
    }
    spray(end,77,16,352,[BLACK,'#080515cf','#170a1947'],1.04)
    for(let j=0;j<15;j++){
      const a=plus(p,signed(124),signed(16))
      mass(...a,rand(2,9),rand(1,2.5),'#0d0a139a',.89,15)
    }
    if(k.n>=12) {
      const bed=plus(p,-11,23)
      for(let j=0;j<18;j++) {
        const a=jitter(bed,19,6),b=plus(a,signed(96),signed(19))
        brush(a,jitter(a,19,7),jitter(b,21,4),b,rand(.5,9),'#060510bc',2,.72)
      }
      for(const s of [-1,1]){
        const a=plus(p,s*76,signed(10))
        for(let j=0;j<9;j++)mass(...jitter(a,9,2),rand(1,9),rand(1,3),'#0b0813ab',.85)
        spray(a,56,11,168,[BLACK,'#0d0811ab'],.84)
      }
    }
  }
  if(back) {
    for(let i=0;i<12;i++)mass(454+signed(13),503+signed(9),rand(15,41),rand(5,14),'#080310bf',.63,34)
    spray([454,503],94,35,369,[BLACK,'#1a0d21d7','#271831a1'])
    for(let i=0;i<26;i++) {
      const p=[455+signed(16),505+signed(7)]
      const q=plus(p,signed(71),signed(39))
      trace(jagged(p,q,rand(1,6),6),pick(['#1008169f','#161123cc','#140a18bd']),rand(.14,1.16))
    }
  }
}

function filaments(k,bones) {
  // The orbits follow the shoulders and wrists, rather than the camera.
  seed(88+floor(k.n*.5))
  const [a,b]=bones.sides
  for(const [x,y,r] of bones.orbs) {
    const p=x<480?a:b, a0=plus(p.arm,0,-12),tip=[x,y]
    const d=p.d
    for(let j=0;j<3;j++) {
      const col=pick(['#150b18d2','#0b0513eb','#270e1aa5'])
      const start=between(a0,p.elbow,rand(.03,1))
      const elbow=[x+d*rand(9,31),y+signed(33)]
      const turn=[x+d*rand(1,33),mix(y,p.wrist[1],.53)]
      const bend=plus(tip,-d*36,-rand(7,58))
      if(j===0)trace([jitter(p.wrist,8),turn,elbow,tip,bend,jitter(a0,8)],col,1.14)
      curve(start,plus(start,28*d,-rand(5,52)),jitter(bend,18),tip,col,rand(.36,1.53))
      curve(tip,jitter(elbow,18),jitter(turn,32),jitter(p.wrist,24),col,rand(.4,1.5))
      if(j===2)brush(tip,bend,plus(a0,45*d,0),jitter(a0,6),2.3,col,2,.59)
    }
    dot(x,y,r*.8,r*1.14,BLACK+'f4',d*.67)
    scratchRing(tip,r*.81,r*1.34,d*.61,'#160b1ac9',5,.92)
    scratchRing(tip,r*.51,r*.91,-d*.25,'#725143a7',3,.45)
  }
  for(let j=0;j<(k.n>=20?7:15);j++){
    const p=rand()<.5?a:b
    const u=between(p.arm,p.wrist,rand()),z=plus(u,p.d*rand(26,102),rand(-86,48))
    const r=rand(19,113)
    const c=pick(['#261124bc','#070511b7','#1e121ac2','#151027a4'])
    const v=plus(z,p.d*rand(-40,25),rand(-r,7))
    if(j%3===0) {
      trace(jagged(u,v,10,5).concat(jagged(v,z,8,4)),c,rand(.24,1.26))
    } else {
      curve(u,z,v,jitter(p.elbow,30),c,rand(.29,1.42))
    }
  }
  for(let i=0;i<(k.n>=20?3:10);i++){
    const start=jitter(bones.sternum,68,23)
    const p=plus(start,signed(97),-rand(90,196))
    const c=pick(['#351321aa','#1a0e19ba','#180c20cd'])
    const pieces=jagged(start,p,7,rand(6,12))
    trace(pieces,c,rand(.15,.95))
    if(i%3===0)trace(pieces.map(q=>jitter(q,6)),c,.31)
  }
  if(k.n>=20){
    const p=a.arm, q=b.arm
    const s=sin(k.n*.76)
    curve(p,plus(p,18,-145),plus(p,-111+s*15,-89),plus(p,-121,-222),'#140812cb',1.21)
    const point=plus(q,109+s*27,-176)
    trace(jagged(q,point,9,8),'#1b0b15ba',.94)
    brush(q,plus(q,29,-44),plus(q,52,-53),plus(q,81,-115),2.28,'#261018aa',3)
  }
}

function inkWake(k,bones) {
  const n=k.n, ink=n<16?'#0e0714':'#110812'
  const fury=n<5?.61:k.negative?.43:n<17?.74:n<=19?.63:.32
  const ash=[ink+'b0','#1a0d1a7a','#26132281','#170c16ab',BLACK]
  seed(932+floor(n*.5))
  for(let i=0;i<73;i++){
    const side=pick(bones.sides)
    const a=between(side.arm,side.wrist,rand(-.49,.76))
    const q=jitter(a,47*fury,39*fury)
    const shade=k.negative?pick(['#35133626','#220b291a','#240b2120']):
      pick(['#0d06193b','#1b0c2023','#1f0d1e35','#11081449'])
    mass(...q,rand(9,42)*fury,rand(8,70)*fury,shade,.56,16)
  }
  filaments(k,bones)
  seed(723+floor(n*.5))
  const heat=1+sin(n*1.9)*.08
  for(let j=0;j<31;j++){
    const a=plus(bones.sternum,signed(64),rand(-18,26))
    const spread=(a[0]-480)*.49+signed(68)
    const b=plus(a,spread*fury,-rand(14,110)*fury*heat)
    const c=jitter(between(a,b,.55),19*fury)
    const w=rand(1,15)*fury
    const col=pick([ink+'b1',ink+'a4','#2b162379','#090711b1','#16091974'])
    brush(a,jitter(c,11),c,b,w,col,3,.58)
    spray(c,24,49,15,ash,.8)
  }
  if(n>=8&&n<20) {
    // A rising black smear replaces the head on the dark exposures.
    const u=plus(bones.sternum,2,-23)
    for(let i=0;i<15;i++) {
      const a=jitter(u,17,13), b=plus(a,signed(47),-rand(30,108)*fury)
      brush(a,jitter(u,21),plus(b,signed(23),42),b,rand(6,26),ink+'78',3,.68)
    }
    mass(u[0]-1,u[1]-18,23,25,ink+'cd',.35)
    for(let j=0;j<24;j++) {
      const q=plus(u,signed(86),-rand(8,139))
      const t=plus(q,signed(37),signed(36))
      mass(...q,rand(2,16),rand(3,23),pick(['#2d142529','#140e1948','#37222a29']),.74)
      spray(q,26,24,28,ash,.89)
      curve(q,plus(t,32,-25),plus(t,-31,-47),jitter(u,37),ink+'7a',rand(.22,1.52))
    }
  }
  // Dry spray and wind-torn wisps break up the shoulders. The flare punches
  // through a different opening in the ink on each of the last exposures.
  for(let i=0;i<46;i++){
    const a=plus(bones.sternum,signed(65),rand(-33,4))
    if(n>=18&&a[0]>481&&a[0]<537)continue
    const q=plus(a,signed(61)*fury,-rand(4,99)*fury)
    trace(jagged(a,q,7*fury,8),pick(ash),rand(.24,2.17))
    spray(q,29,52,18,ash,1.15)
  }
  if(n>=20&&n<=23){
    const a=plus(bones.sides[0].arm,8,-6)
    brush(a,plus(a,-21,-13),plus(a,-55,-31),plus(a,-82,-68),9,'#150c1bc3',8,.45)
    brush(a,plus(a,7,-25),plus(a,-11,-40),plus(a,-29,-47),14,'#150b19c7',6,.57)
  }
  if(n>=8&&n<24) {
    // The cloud breaks asymmetrically. The leading shoulder trails granular
    // clots; the back edge is almost transparent where it crosses the sun.
    seed(510+floor(n/2))
    const lifted=n<20
    const peak=plus(bones.sternum,lifted?24:-39,lifted?-93:-29)
    for(let i=0;i<59;i++){
      const a=jitter(peak,lifted?75:45,lifted?71:32)
      const cloud=pick(['#1d08192c','#0c081433','#0c0a1836','#42202128'])
      mass(...a,rand(1,13),rand(1,21),cloud,.96,12)
      spray(a,23,21,31,['#090610b6','#140d1891','#32171c67','#0d0712ed'],.73)
      if(i%4===0) {
        const b=plus(a,signed(12),-rand(4,39))
        brush(a,jitter(a,13),jitter(b,6),b,rand(1,9),cloud,3,.92)
      }
    }
    if(lifted){
      const p=plus(bones.sternum,-22,-9), q=plus(peak,12,4)
      for(let j=0;j<17;j++) {
        const u=jitter(p,21),v=jitter(q,23,43)
        brush(u,plus(u,25,-53),jitter(v,28),v,rand(3,16),'#0c071581',4,.86)
      }
    }
  }
  seed(793+n)
  for(const {elbow,wrist,arm,d} of bones.sides) {
    for(const [p,r] of [[arm,55],[elbow,37],[wrist,23]]) {
      spray(p,r*1.32,r*1.8,n>19?82:149,ash,.97)
      for(let j=0;j<13;j++) {
        const v=plus(p,d*rand(2,r)*fury,rand(-r*1.85,r))
        const q=jitter(between(p,v,.6),8)
        brush(p,q,jitter(q,14),v,rand(1,8),pick(ash),2,.39)
      }
    }
  }
}

// Specks of light through sheared, dry ink. The densest part of the streak
// follows the brush, with larger droplets thrown outside the silhouette.
function fray(a,b,depth,colors) {
  const v=normal(a,b)
  for(let j=0;j<26;j++) {
    const t=rand(-.06,.99)
    const p=offset(between(a,b,t),v,signed(depth))
    const q=offset(between(a,b,t+rand(.02,.38)),v,signed(depth*1.14))
    const c=pick(colors)
    if(j%3)trace(jagged(p,q,1.84,5),c,rand(.16,1.14))
    else mass(...p,rand(1,6),rand(2,6),c,.93,11)
    g.fillStyle=c
    for(let i=0;i<21;i++) {
      const u=jitter(p,12,16),r=rand()**4*1.35
      const height=.26+r*rand(.51,2.42)
      if(r<.74)g.fillRect(...u,.34+r,height)
      else dot(...u,.25+r,height,c,rand(-1,1))
    }
  }
}

function scatter(k,bones) {
  // Small pools, ejected pigment and oblique, torn strokes around the joints.
  seed(944+k.n)
  for(const {arm,elbow,hip,wrist,knee,foot,d} of bones.sides) {
    const palette=[BLACK+'e0','#0e0611ba','#2a1628cd','#1911197e','#381e258e']
    for(const [a,b,s] of [[arm,elbow,18],[elbow,wrist,14],[hip,knee,15],[knee,foot,11]]) {
      const v=normal(a,b)
      for(const side of [-1,1]) {
        const p=offset(between(a,b,rand(.22,.65)),v,side*s)
        const h=side*signed(21)
        spray(p,23,46,k.wire?49:137,palette,.75)
        for(let j=0;j<6;j++) {
          const u=jitter(p,7,12),q=plus(u,h+signed(9),signed(54))
          trace(jagged(u,q,rand(1,4),7),pick(palette),rand(.14,.91))
          if(j%3===0)mass(...q,rand(.5,3),rand(.4,3),pick(palette),.81,9)
        }
        if(!k.negative&&!k.wire) {
          for(let i=0;i<16;i++) {
            const q=offset(between(a,b,rand(-.12,1.03)),v,side*(s+signed(5)))
            mass(...q,rand(.28,4.8),rand(.45,5),pick(palette),.69,7)
          }
        }
      }
    }
    if(!k.negative) {
      const q=plus(elbow,5*d,1)
      brush(arm,plus(q,31*d,-44),plus(q,-21*d,20),plus(wrist,11*d,34),14,'#140d1c83',8,.68)
      scratchRing(wrist,20,32,d*.59,'#1a0c1cc5',5,.78)
      scratchRing(knee,23,49,d*.51,'#281726ba',3,.49)
    }
  }
  if(k.n>=8) {
    seed(231+floor(k.n/2))
    for(const {arm,elbow,hip,knee,foot,d} of bones.sides) {
      const black=['#0b0712f3','#190c17a3','#241523b9','#0e0914f6','#1c0d1cb2']
      fray(plus(arm,-d*12,-32),plus(elbow,-d*12,17),8,black)
      fray(plus(hip,d*17,5),plus(knee,d*12,14),7,black)
      fray(plus(knee,-d*7,-7),plus(foot,-d*5,12),7,black)
      if(k.n<16){
        const p=plus(foot,0,3)
        for(let j=0;j<32;j++) {
          const a=jitter(p,64,16),b=plus(a,signed(14),-rand(5,96))
          const c=pick(['#0a071584','#2e112070','#0b091984'])
          spray(b,15,44,31,black,.77)
          line(a,b,c,rand(.21,1.16))
          mass(...b,rand(1,8),rand(1,14),c,.74)
        }
      }
    }
  }
}

function paintScars(k,bones) {
  seed(k.n*93+11)
  for(const {arm,elbow,knee,foot,wrist} of bones.sides){
    const tint=k.negative?'#fffcecde':'#090514ad'
    for(const p of [arm,elbow,knee,wrist]) {
      if(!k.wire) {
        for(let j=0;j<12;j++){
          const a=jitter(p,20,18)
          line(a,plus(a,signed(13),-rand(2,36)),pick([tint,'#351d2496',BLACK+'94']),rand(.19,.69))
        }
        scratchRing(p,rand(17,24),rand(12,31),signed(1),k.negative?'#3a2634ba':'#1e0b1e8e',2,.56)
      }
    }
    if(k.n>=8&&k.n<16) {
      for(let i=0;i<28;i++) {
        const h=rand(9,97), x=foot[0]+signed(96), y=foot[1]+signed(10)
        const a=[x,y], b=[x+signed(12),y-h]
        trace(jagged(a,b,1.63,6),'#160e1797',rand(.22,1.03))
        if(i%5===0)dot(...b,rand(.5,1.7),rand(2,8),'#1a0b1ca8')
      }
    }
  }
  for(let i=0;i<91;i++){
    const p=[480+signed(172),242+signed(184)]
    chip(...p,rand(.1,1.71),pick(['#251620ba','#0a0411ce','#542c2797']),rand(.35,2.6))
  }
  if(k.n<8||k.wire)return
  // Pool around the collar and the two hips, where the inky edge of the
  // body tears into flyaway grains. Keep a sliver of fire on the inside.
  for(const [a,b] of [[bones.sternum,bones.hips],[bones.sides[0].arm,bones.sides[1].arm]]) {
    const v=normal(a,b)
    for(let j=0;j<46;j++) {
      const side=j%2?1:-1,t=rand(-.12,1.16)
      const w=a===bones.sternum?24+clamp(1-t*3)*17:18
      const p=offset(between(a,b,t),v,side*(w+signed(5)))
      const c=pick(['#130813df','#27131992','#0e0910c3','#27101797'])
      mass(...p,rand(.4,5),rand(1,7),c,.77,10)
      spray(p,16,18,26,[c,'#2710167f','#100c11df','#f8c5805c'],.61)
    }
  }
  for(const {arm,elbow,wrist,d} of bones.sides) {
    const center=between(elbow,wrist,.5)
    const col=d===1?'#140918cb':'#0a0813b8'
    scratchRing(center,20,37,d*.39,col,5,.8)
    for(let j=0;j<8;j++) {
      const a=jitter(center,12),q=plus(center,d*rand(29,62),-rand(9,53))
      const t=plus(elbow,-d*13,-rand(7,31))
      brush(a,jitter(q,14),jitter(center,15),t,rand(2,7),col,1,.81)
    }
    const v=normal(arm,elbow)
    for(let j=0;j<59;j++) {
      const p=offset(between(arm,elbow,rand(.1,1)),v,d*rand(11,24))
      const c=pick(['#efbd9274','#0a0512d3','#140a17a4','#fff0be36'])
      mass(...p,rand(.23,1.83),rand(.23,2.59),c,.82,7)
    }
  }
}

// As the black cloud tears open the sun catches the ragged lip of the
// collar. Account for the *world* light when the character moves or turns.
function burnThrough(k,bones) {
  if(k.n<16||k.n>=24)return
  const at=plus(bones.sternum,31,-36)
  const sun=[480+(k.sx-k.ax)/k.s,462+(k.sy-k.ay)/k.s]
  const exposure=clamp(1-distance(at,sun)/66)
  if(!exposure)return
  seed(1771+floor(k.n/2))
  const f=[.07,.18,.25,.36,.51,.59,.84,1][k.n-16],w=8+f*26
  const p=plus(between(at,sun,.34),0,max(0,f-.59)*16),[x,y]=p
  const left=plus(p,-w,-9),right=plus(p,w,-11)
  const a=plus(p,-w*.55,8+18*f),b=plus(p,w*.66,5+21*f)
  g.save()
  g.globalAlpha=exposure
  for(let i=0;i<14;i++) {
    const d=rand()<.5?-1:1
    const q=jitter(d<0?left:right,8,6)
    const start=plus(q,signed(8),rand(10,26))
    const end=plus(q,d*rand(-15,18),-rand(6,k.n<22?43:27))
    const c=pick(['#160911d1','#34101cba','#5a1518b5','#140b14b9'])
    brush(start,q,jitter(q,11),end,rand(2,12),c,3,.73)
    spray(end,32,24,31,[c,BLACK,'#f145165f'],.68)
  }
  // An orange crescent cut into the ink, brightest along the torn edge.
  if(k.n>=20) {
    g.beginPath()
    g.moveTo(...left);g.bezierCurveTo(...a,...b,...right)
    for(let i=0;i<=21;i++) {
      const t=i/21,dy=rand(-19,-8)-sin(t*PI)*7
      g.lineTo(x+w*(1-2*t),y+dy)
    }
    g.closePath()
    g.fillStyle=linear(x,y-19,x,y+f*20,'#ffd06990','#fffea9','#ffcd45','#e8470d')
    g.fill()
  }
  g.globalCompositeOperation='lighter'
  glow(x,y,52,30,['#ff751361','#d52b1246','#cc2c1400'],'lighter')
  for(const [size,color] of [[16,'#e8141140'],[8,'#ee241840'],[3.5,'#ff731f54'],[1,'#ffd99898']]) {
    curve(left,jitter(a,3),jitter(b,3),right,color,size)
  }
  g.globalAlpha=exposure*clamp(f*1.8)
  glow(x,y,w*1.03,3+f*14,['#ffefc6','#ffd978c4','#ffd3416c','#f0371800'],'lighter')
  for(let j=0;j<8;j++) {
    const q=plus(p,signed(w*.67),signed(4+f*5))
    line(q,plus(q,signed(16),signed(1)),'#fffbd3a6',rand(.32,1.79))
  }
  g.globalCompositeOperation='source-over'
  for(let j=0;j<22;j++) {
    const q=cubic(left,a,b,right,rand())
    const c=pick(['#9a231759','#45141f61','#fda42691','#fe7c209f'])
    spray(jitter(q,4),11,6,17,[c,'#d8511368'],.67)
    line(q,plus(q,signed(12),signed(4)),c,rand(.42,2.31))
  }
  g.restore()
}

function openingStroke(a,b,c,d,width) {
  brush(a,b,c,d,width,'#090410',11,.13)
  for(let i=0;i<28;i++) {
    const f=signed(1.04),t=width*f
    const p=offset(b,normal(a,c),t)
    const q=offset(c,normal(b,d),t*1.16)
    const col=abs(f)<.43?pick(['#4230395d','#2e17297a','#78603c53']):'#090410dc'
    curve(jitter(a,15),p,q,jitter(d,19),col,rand(.23,abs(f)*4+.59))
  }
}
function lensWipes(k) {
  const n=k.n
  if(n>5)return
  seed(677+n)
  g.save()
  g.translate(rig.x*.58,rig.y*.35)
  if(n===0) {
    openingStroke([91,-240],[128,90],[284,331],[654,646],101)
    openingStroke([-143,-221],[49,123],[62,362],[556,661],57)
    openingStroke([848,-122],[928,145],[888,398],[694,667],159)
    openingStroke([402,-164],[462,122],[444,263],[508,49],88)
    openingStroke([606,-151],[548,69],[418,248],[520,180],52)
    openingStroke([702,-110],[601,31],[516,104],[534,352],5)
    openingStroke([393,56],[285,61],[477,320],[507,304],25)
    openingStroke([354,69],[478,231],[581,373],[423,261],9)
    openingStroke([630,604],[517,348],[548,197],[711,606],36)
    openingStroke([577,370],[593,447],[878,426],[1025,472],25)
    openingStroke([-70,309],[86,520],[90,469],[382,664],46)
    for(const [x,y,w,h] of [[438,75,9,24],[488,56,5,13],[482,119,18,13],[477,145,7,16]]) {
      scratchRing([x,y],w,h,.46,'#fefad3df',5,.67)
    }
    poly([[492,239],[515,213],[542,229],[533,266],[523,300]],'#09050e')
    scratchRing([518,249],17,35,.12,'#120814b3',5,1.5)
    line([481,31],[492,172],'#ebffb793',1.35)
  } else if(n===1) {
    openingStroke([89,-229],[261,189],[527,729],[528,344],69)
    openingStroke([-123,-149],[107,261],[145,357],[561,640],41)
    openingStroke([293,27],[397,-76],[996,198],[1135,648],366)
    openingStroke([291,60],[527,6],[854,464],[1189,791],156)
    openingStroke([290,9],[345,211],[583,382],[457,216],18)
    openingStroke([306,44],[353,343],[562,200],[603,647],15)
    openingStroke([-46,423],[45,544],[86,551],[265,622],27)
  } else if(n===2) {
    openingStroke([413,99],[91,-127],[146,198],[467,309],52)
    openingStroke([194,166],[341,430],[307,381],[582,554],19)
    openingStroke([-25,191],[61,448],[223,481],[419,616],23)
    openingStroke([-20,361],[115,481],[230,589],[326,661],22)
    openingStroke([661,213],[727,328],[934,303],[1123,442],48)
    scratchRing([817,285],21,8,-.4,'#e5e4efdc',4,.8)
    for(let i=0;i<21;i++) {
      const a=[rand(523,616),rand(248,472)]
      mass(...a,rand(1,8),rand(2,13),'#0a040ee7',1.08)
      spray(a,12,26,34,['#140c1bca','#090612a1','#271320c7'],.9)
    }
    scratchRing([382,341],24,46,.6,'#170914c7',8,2.1)
    scratchRing([510,426],38,53,-.2,'#100a1796',6,2.4)
    openingStroke([315,-92],[409,-3],[457,72],[479,289],8)
    openingStroke([626,627],[381,293],[562,519],[441,735],33)
  } else if(n===3||n===4) {
    openingStroke([261,-183],[304,138],[318,263],n===3?[531,456]:[457,242],n===3?27:18)
    if(n===3) {
      openingStroke([599,41],[865,164],[347,137],[309,229],18)
      openingStroke([-97,347],[72,465],[141,568],[326,647],27)
      for(let j=0;j<11;j++) {
        const a=[290+signed(28),rand(-25,144)]
        trace([a,plus(a,rand(255,379),signed(100)),[435,206]],'#080414d3',rand(.41,2.5))
      }
      scratchRing([607,279],73,32,.28,'#090410e0',13,2.4)
      for(let i=0;i<10;i++) {
        const end=[rand(605,696),rand(37,229)]
        curve(jitter([429,184],62),plus(end,57,-58),end,[450,rand(24,215)],'#0b0611cc',rand(.8,5.7))
      }
    } else {
      scratchRing([444,390],27,136,.37,'#311031ce',4,1.38)
      scratchRing([692,165],151,67,-.44,'#c594de48',2,.9)
      scratchRing([652,155],62,88,-.66,'#c5aaec45',3,.64)
      for(let j=0;j<6;j++) {
        const start=jitter([491,245],47),end=jitter([429,492],22)
        curve(start,[rand(341,432),366],[369,572],end,'#230c2dc4',rand(.56,2.3))
        line(end,jitter([451,294],12),'#cafea3a9',rand(.62,1.26))
      }
    }
  } else {
    scratchRing([134,405],166,40,-.57,'#dbdbebae',6,1.45)
    for(let j=0;j<22;j++) {
      const a=[rand(362,576),rand(-115,49)], b=[rand(428,473),rand(246,424)]
      curve(a,[529,145],[562,131],b,pick(['#fcfdff','#f1ebf8c6','#aca4cfff']),rand(.41,3.81))
    }
  }
  g.restore()
}

function radialStrike(k) {
  const {n,ax,ay}=k
  if(n<16||n>19)return
  const center=[ax,ay-177],phase=n-16,fade=[1,.94,.78,.24][phase]
  seed(1719+n)
  g.save();g.globalAlpha=fade
  const angles=phase?[-2.81,-2.58,-.77,-.47,.04,2.42]:[-3.11,-2.67,-2.21,-.89,-.51,.08,2.46]
  for(const angle of angles){
    const t=angle+signed(.13)
    const dir=[cos(t),sin(t)],perp=[-dir[1],dir[0]]
    const base=offset(center,dir,rand(54,87)),w=rand(43,102)
    for(let i=0;i<(phase?8:18);i++){
      const start=offset(jitter(base,19),dir,rand(0,51))
      const end=offset(offset(base,dir,angle>2?rand(109,173):640),perp,signed(w))
      const mid=offset(between(start,end,rand(.16,.68)),perp,signed(phase?46:27))
      const c=pick(['#09040efc','#0d0513bd','#180a1ba9','#0e0712ee'])
      poly([start,mid,end,plus(mid,signed(5),signed(8))],c)
      trace([start,mid,end],c,rand(.24,1.69))
    }
  }
  for(let i=0;i<164;i++){
    const t=rand(-PI,PI),p=[cos(t),sin(t)]
    const a=offset(center,p,rand(58,103)),b=offset(a,p,rand(12,104))
    line(a,b,pick(['#080413db','#1009176d','#100815c3']),rand(.21,1.77))
  }
  if(n>=17) {
    for(let i=0;i<146;i++) {
      const x=rand(-85,96)
      const a=[ax+x,rand(88,164)-.55*abs(x)+rig.y]
      const v=rand(94,215),b=plus(a,v,-v*rand(.68,.9))
      line(a,b,'#0f0812bf',rand(.41,3.47))
      if(i%3===1)line(plus(a,0,3),plus(b,0,2),'#cc8f5466',rand(.4,1.6))
    }
    for(let i=0;i<62;i++) {
      const a=plus(center,signed(61),rand(-6,95))
      const b=plus(a,rand(-142,-56),rand(43,116))
      const c=pick(['#0c0613cf','#0b0614d8','#3116206f'])
      trace(jagged(a,b,6,7),c,rand(.44,2.93))
    }
  }
  g.restore()
}

function exposure(k) {
  const {n,sx,sy}=k
  seed(761+n)
  if(n>=20&&n<26||n===0) {
    const strength=n===0?.95:[.17,.21,.29,.42,.41,.22][n-20]
    g.save();g.globalAlpha=strength
    glow(sx,sy,119,102,['#ffebadcd','#ff9b425e','#ff5d1a1b','#e33e0000'],'lighter')
    glow(sx,sy,52,42,['#fffdf8','#fff9e8fe','#ffd17158','#ffd56700'],'screen')
    glow(sx,sy,92,3,['#fff8ce85','#ffcb6b4b','#f1731300'],'lighter')
    if(n>=21) {
      g.globalAlpha=n===23?1:n===22?.55:.24
      const dx=sx-512
      for(const [x,y,r,c] of [[285,307,106,'#cd5628'],[158,375,124,'#d1572d'],
        [232,309,49,'#b293ce'],[180,451,110,'#eba227'],[125,435,48,'#f8fb59'],
        [293,329,18,'#f4b12b'],[194,384,37,'#ffdb53'],[152,434,87,'#bb941c']]) {
        g.globalCompositeOperation='screen'
        dot(x-dx,y,r,r,c+'2e')
        glow(x-dx,y,r,r,[c+'7a',c+'56',c+'54',c+'49',c+'38',c+'00'],'screen')
      }
      g.globalCompositeOperation='screen'
      g.beginPath();g.arc(sx+4,sy,505,1.99,4.55)
      g.lineWidth=42;g.strokeStyle='#ff70167b';g.stroke()
      g.lineWidth=9;g.strokeStyle='#dfff4d57';g.stroke()
    }
    g.restore()
  }
  if(n>=4&&n<8) {
    const c=n<6?'#90ecfece':'#9cfcfbd7'
    if(n>=6) {
      glow(285,345,193,234,['#dda84977','#864c361c','#e63d0a00'],'screen')
      glow(sx+1,216,86,79,['#fff49faf','#f8781815','#ff601100'],'lighter')
    }
    for(let j=0;j<84;j++) {
      const d=rand()<.5?-1:1,x=480+d*rand(50,n<6?98:382)
      const p=[x,rand(490,538)],q=plus(p,d*rand(35,n<6?213:316),rand(n<6?-27:-68,20))
      line(p,q,c,rand(.43,2.23))
    }
  }
  // Flecks in the focal plane. In front of both the lens flare and the ink.
  seed(451+n)
  for(let i=0;i<164;i++){
    const a=[rand(40,933),rand(-34,566)]
    const b=between(a,[k.cx,k.cy],rand(.002,.005+k.smear*.063))
    line(a,b,pick(['#ffcc9069','#100814bb','#a343244f','#ffdc919a']),rand(.19,.86))
  }
}

function illustrate(ctx,k) {
  g=ctx
  const scale=g.canvas.width/W
  g.setTransform(scale,0,0,scale,0,0)
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
  g.lineJoin='bevel';g.lineCap='butt'
  g.save()
  g.translate(W/2,H/2);g.scale(rig.zoom,rig.zoom);g.translate(-W/2,-H/2)
  environment(k)
  const bones=skeleton(k)
  if(k.n>0) {
    g.save()
    g.translate(k.ax,k.ay);g.scale(k.s,k.s);g.translate(-480,-462)
    footprint(k,bones)
    inkWake(k,bones)
    scatter(k,bones)
    paintFigure(k,bones)
    burnThrough(k,bones)
    g.restore()
  }
  lensWipes(k)
  radialStrike(k)
  exposure(k)
  g.restore()
  return bones
}
