// Held drawings. Each row gives the two shoulder/elbow/wrist chains, then
// the two knee/heel chains. The volume, hands and contours are built below.
const STRIDE = [
  [0,  [445,202,420,246,425,299],[520,203,540,247,532,285],[457,354,451,456],[506,351,508,446]],
  [2,  [451,209,446,232,457,249],[503,195,514,222,510,247],[432,346,454,458],[504,350,512,450]],
  [3,  [449,203,433,251,436,293],[523,196,540,231,547,284],[470,345,469,454],[502,354,497,445]],
  [4,  [444,202,430,252,432,296],[519,199,538,249,531,282],[466,346,453,460],[503,347,505,450]],
  [5,  [441,190,371,253,316,348],[509,203,517,237,509,266],[465,355,466,446],[494,349,514,470]],
  [6,  [445,199,431,248,431,279],[514,205,533,252,527,295],[468,355,460,451],[502,355,496,461]],
  [7,  [444,193,428,224,433,254],[514,199,535,247,519,279],[457,345,461,426],[502,361,502,460]],
  [8,  [441,209,417,253,420,319],[526,195,546,248,544,290],[460,348,453,455],[501,350,493,450]],
  [10, [439,211,414,274,419,320],[524,193,550,251,544,292],[457,347,459,457],[503,349,500,444]],
  [12, [435,210,413,261,426,315],[525,192,549,246,544,288],[453,350,464,455],[498,350,497,439]],
  [14, [437,200,417,246,419,306],[524,191,548,244,541,286],[455,350,465,456],[499,347,495,443]],
  [16, [432,201,413,248,424,304],[524,191,547,245,543,285],[455,348,460,458],[504,348,494,443]],
  [17, [429,208,404,264,418,315],[527,196,554,251,541,294],[466,358,457,454],[512,350,492,441]],
  [20, [430,213,406,263,420,316],[529,198,553,258,540,298],[468,366,454,459],[515,354,490,440]],
  [22, [425,213,405,262,417,315],[534,197,552,253,543,297],[461,364,453,458],[513,354,492,436]],
  [24, [424,190,381,241,405,303],[550,186,561,240,555,287],[455,345,467,458],[504,346,491,449]],
  [26, [436,200,403,242,423,291],[534,187,559,236,548,283],[458,349,452,435],[500,350,499,457]],
  [27, [439,198,406,239,419,291],[535,183,574,230,543,278],[459,350,461,457],[499,347,491,459]],
]

function skeleton(k) {
  const {n,angle}=k
  let row=STRIDE[0]
  for(const key of STRIDE) if(n>=key[0]) row=key
  const project=(x,y,z)=>{
    const dx=x-480, depth=z*cos(angle)-dx*sin(angle)
    const s=1+depth*.0009
    return [480+(dx*cos(angle)+z*sin(angle))*s,319+(y-319)*s+depth*k.pitch*.34]
  }
  const sides=[-1,1].map((d,i)=>{
    const [sx,sy,ex,ey,wx,wy]=row[1+i]
    const [kx,ky,hx,hy]=row[3+i]
    const f=d*(n<10?1:-1)
    const arm=project(sx,sy,-f*11)
    let elbow=project(ex,ey,5-f*15),wrist=project(wx,wy,11-f*24)
    // Analytic two-link solve. Pulling a wrist bends the elbow out from the
    // chest and keeps both bone lengths, even while the camera is turning.
    if(rig.hands[i]) {
      let tip=rig.hands[i]
      const a=distance(arm,elbow), b=distance(elbow,wrist)
      if(distance(arm,tip)<.1)tip=plus(arm,0,.1)
      const len=distance(arm,tip)
      const reach=clamp(len,abs(a-b)+.5,a+b-.5)
      wrist=between(arm,tip,reach/len)
      const along=(reach*reach+a*a-b*b)/(2*reach)
      elbow=offset(between(arm,wrist,along/reach),normal(arm,wrist),
        -d*sqrt(max(0,a*a-along*along)))
    }
    const shift=n>=16&&n<24
    const hip=project(shift?480+d*19:480+d*15,shift?286-6*d:288,f*8)
    const knee=project(kx,ky,f*21+11),foot=project(hx,hy,f*19)
    return {d,arm,elbow,wrist,hip,knee,foot}
  })
  const phase=n*.57
  let orbit
  if(n<6)orbit=[[354+22*sin(phase),126,11],[593+18*sin(phase),145,8]]
  else if(n<8)orbit=[[359,161,12],[598,108,7],[299,226,10]]
  else if(n<14)orbit=[[362,111+8*sin(phase),n<12?15:8],[270+(n-8)*4,202+9*cos(phase),9]]
  else if(n<20)orbit=[[588+13*cos(phase),168+7*sin(phase),10],[575,233+23*sin(phase),9]]
  else if(n<24)orbit=[[596+4*(n-20),166+(n-20)*3,11],[584+(n-20)*5,230+(n-20)*9,12]]
  else orbit=[[624+10*cos(phase),154+17*sin(phase),10],[609,254+12*sin(phase),10]]
  const orbs=orbit.map(([x,y,r],i)=>{
    const q=rig.orbs[i]||project(x,y,-29)
    return [q[0],q[1],r]
  })
  return {sides,orbs,sternum:project(n<16?482:481,208,8),hips:project(n>=16?475:480,287,0)}
}

function anatomy(k,bones) {
  const {sides,sternum,hips}=bones
  const silhouette=new Path2D(), meshes=[]
  function shape(pts) {
    // Keep the same winding for all the overlapping bones: a single ink
    // silhouette, not separate outlines around articulated cylinders.
    let area=0
    for(let i=0;i<pts.length;i++) {
      const a=pts[i], b=pts[(i+1)%pts.length]
      area+=a[0]*b[1]-a[1]*b[0]
    }
    const p=area<0?pts.slice().reverse():pts
    silhouette.moveTo(...p[0])
    for(let j=1;j<p.length;j++) silhouette.lineTo(...p[j])
    silhouette.closePath()
  }
  function bone(a,b,sections,name) {
    const v=normal(a,b),l=[],r=[],spine=[]
    for(const [t,w,q=0] of sections) {
      const p=offset(between(a,b,t),v,q)
      l.push(offset(p,v,w*rand(.92,1.08)))
      r.push(offset(p,v,-w*rand(.92,1.08)))
      spine.push(offset(p,v,w*.29))
    }
    const contour=l.concat(r.slice().reverse())
    shape(contour)
    meshes.push({l,r,spine,contour,name})
  }
  const stride=k.n>=16&&k.n<24
  for(const {d,hip,knee,foot} of sides) {
    bone(hip,knee,[[-.17,10],[.06,16],[.23,17,-d*3],[.52,14,-d*5],[.84,9],[1.09,8]],'thigh')
    bone(knee,foot,[[-.07,8],[.08,11],[.28,13,stride?-7:-d*5],[.46,10,stride?-5:-d*4],[.7,7],[.99,5],[1.04,4]],'shin')
    bone(plus(foot,1,-8),plus(foot,d*9,6),[[0,6],[.55,9],[.92,10],[1.12,3]],'foot')
  }
  bone(sternum,hips,[[-.33,12],[-.25,32],[-.06,43],[.12,38],[.32,25,2],[.56,22,1],
    [.73,23],[.84,22,2],[.94,32,-3],[1.13,25],[1.21,11]],'body')
  const [left,right]=sides
  bone(left.arm,right.arm,[[-.15,12],[0,20],[.16,20,-3],[.24,23],[.48,19],[.64,12],
    [.76,8,1],[.95,18],[1.12,7]],'collar')
  for(const {arm,elbow,wrist,d} of sides) {
    const punch=k.n===5&&d<0
    const heavy=k.n===24||k.n===25
    bone(arm,elbow,[[-.34,10],[-.21,18],[.04,20],[.25,19,-d*1.8],[.43,14],[.7,10],[1.06,punch?38:9]],'arm')
    bone(elbow,wrist,punch?
      [[-.25,36],[.02,53],[.28,80,6],[.72,91],[1,76],[1.21,51]]:
      [[-.12,10],[.1,13],[.34,16,-d*4],[.55,heavy?18:14,-d*5],[.76,10,-d*3],[.95,8],[1.14,9]],'forearm')
    const handSize=punch?4.7:heavy?1.22:d===1?.96:1
    const curl=k.negative||k.n===2?.91:k.n<=4?.67:d===1?.26:.08
    const palm=plus(wrist,(wrist[0]-elbow[0])*.15-d*1.5,17*handSize)
    bone(plus(wrist,0,-5),palm,[[0,8*handSize],[.33,12*handSize],[.85,13*handSize],[1.1,9*handSize]],'palm')
    for(let j=0;j<4;j++) {
      const q=(j-1.5)*d, a=plus(palm,q*5.9*handSize,-1*handSize)
      const b=plus(a,(q*3.1*(1-curl)-d*1.3)*handSize,(11+rand(-2,4)-curl*6)*handSize)
      const c=plus(b,(-d*(3+3*curl)+q*1.3)*handSize,(11-abs(q)*2.5+signed(4)-curl*15)*handSize)
      bone(a,b,[[-.15,3.1*handSize],[.46,3.35*handSize],[1.05,2.25*handSize]],'digit')
      bone(b,c,[[-.12,2.45*handSize],[.65,2.2*handSize],[1.06,1.04*handSize]],'digit')
    }
    const thumb=plus(palm,-d*20*handSize,-3*handSize)
    bone(plus(palm,-d*6*handSize,-10*handSize),thumb,
      [[0,5*handSize],[.51,4.5*handSize,3*d],[1,2.8*handSize]],'digit')
    bone(thumb,plus(thumb,d*1.6*handSize,10*handSize),[[0,3.6*handSize],[1,.1]],'digit')
  }
  return {silhouette,meshes}
}

function graphite(k,geometry,bones) {
  const {silhouette,meshes}=geometry
  const white=k.negative
  g.fillStyle=white?linear(410,100,542,464,'#9ea78a','#f8f7ef','#b9c9b5','#182320'):
    linear(380,184,525,463,'#0e0914',k.n>=16?'#180e0c':'#0a0610','#090409','#100b18','#05030d')
  g.fill(silhouette)
  g.save()
  g.clip(silhouette)
  if(white) {
    // Dry black scumbling on the two photographic-negative exposures.
    for(let i=0;i<1060;i++) {
      const a=[rand(370,590),rand(130,475)]
      const b=plus(a,signed(35),signed(48)), c=plus(b,signed(16),signed(13))
      trace([a,b,c,jitter(a,12)],pick(['#100b17de','#110b17cf','#253130be','#fdfaf08f']),rand(.22,2.04))
    }
    for(let i=0;i<62;i++)scratchRing([rand(376,584),rand(146,459)],rand(6,33),rand(6,32),signed(2),'#0b0a17bf',4,1)
    for(let i=0;i<280;i++) {
      const p=[rand(365,589),rand(150,479)]
      mass(...p,rand(2,15),rand(2,10),pick(['#15101996','#151019df','#fffaeadd']),.97,11)
    }
    for(const {knee,foot,arm,elbow,wrist} of bones.sides){
      for(const p of [elbow,wrist,knee,between(knee,foot,.64)]){
        scratchRing(p,18,28,signed(1.4),'#0b160ee0',8,1.09)
        spray(p,26,42,330,['#dcead7','#d4f0d8','#f4f9e1','#19221f'],.94)
      }
      for(const p of [arm,between(arm,elbow,.61),between(elbow,wrist,.5)]) {
        mass(...p,21,22,'#101219b8',.68)
        scratchRing(p,13,27,-.49,'#fff8edda',7,.66)
      }
    }
    // Dense, alternating positive/negative ribbons traverse the rib cage.
    for(let i=0;i<104;i++) {
      const a=jitter(bones.sternum,70,34),b=plus(a,signed(58),rand(28,96))
      const c=pick(['#0f0916de','#fffaffea','#10101b9f','#14101bee','#fffefddd'])
      const q=jitter(between(a,b,.5),28)
      trace([a,q,b,plus(q,signed(19),18)],c,rand(.43,2.16))
      curve(a,jitter(q,27),jitter(a,26),b,c,rand(.2,1.46))
      spray(a,22,36,45,[c,'#080914e9','#fffff5dc'],.94)
    }
    // Half-erased loops of dark pigment over the bleached drawing.
    for(const {l,r,spine,name} of meshes) {
      if(name==='digit'||name==='collar')continue
      const ink=['#070813bf','#05120be3','#15130cdd','#e5faf1bd','#fffee5f6']
      for(let i=1;i<l.length;i++) {
        const q=between(spine[i-1],spine[i],.5)
        for(let j=0;j<7;j++) {
          const a=jitter(l[i],6),b=jitter(r[i-1],9)
          curve(a,plus(q,19,-16),plus(q,-21,10),b,pick(ink),rand(.32,1.42))
        }
        spray(q,21,18,94,ink,.61)
        scratchRing(q,rand(6,19),rand(3,13),signed(1),pick(ink),5,.77)
      }
    }
    glow(517,245,74,75,['#fff7dbf4','#ffee9c73','#fff7db00'],'screen')
  } else {
    // A few chips of reflected colour, kept well beneath the dark mass.
    for(let j=0;j<186;j++) {
      const x=rand(k.n===5?206:367,595),y=rand(148,472)
      const c=pick(['#59445736','#2928415d','#62412929','#130d204a','#00000591'])
      chip(x,y,rand(.4,6),c,rand(.65,3.2))
      line([x,y],[x+rand(8,31),y+signed(8)],c,rand(.22,.77))
    }
    for(const {l,r,name} of meshes) if(name!=='digit') {
      trace(l,'#3b304845',rand(.45,1.4))
      trace(r,'#76513825',rand(.33,1.64))
    }
    for(const {hip,knee,elbow,arm} of bones.sides) {
      const marks=['#4f3b4461','#ceb07845','#372833ba','#4125339b','#c6bd9666']
      spray(between(hip,knee,.62),21,61,106,marks,.61)
      spray(between(arm,elbow,.62),23,56,129,marks,.57)
      scratchRing(knee,21,31,signed(1),'#906c7a4c',3,.55)
    }
    for(let i=0;i<9;i++){
      const p=plus(bones.sternum,signed(9),rand(-6,54))
      const c=pick(['#8c715221','#672d2728','#82677c2a','#21142261'])
      scratchRing(p,rand(22,37),rand(1,18),rand(-.56,.3),c,2,.49)
    }
    // Reflected sparks follow the plane of the ribs rather than the screen.
    const {sternum:p,hips:q}=bones
    for(let i=0;i<112;i++){
      const a=jitter(between(p,q,rand(.01,.9)),31,15)
      const b=plus(a,rand(2,11),rand(-9,1))
      const c=pick(['#edd2a827','#76573542','#864e2b35','#3117285c'])
      line(a,b,c,rand(.26,.94))
      if(i%4===1)line(a,plus(a,rand(6,20),rand(-9,-2)),c,.37)
    }
    glow(529,157,107,111,[alpha('#e8531b',.11*k.stop),'#ae4a1410','#ab451100'],'screen')
  }
  g.restore()
  g.strokeStyle=white?'#170e1c':'#0d0810'
  g.lineWidth=.86
  g.stroke(silhouette)
  // The dry edge is rebuilt along the bones, so it follows the arm controls.
  for(const {l,r,name} of meshes) {
    if(name==='digit')continue
    if(k.n===2||k.n===3) {
      for(const edge of [l,r]){
        for(let i=1;i<edge.length;i++) {
          const a=jitter(edge[i-1],5),b=jitter(edge[i],5)
          if(rand()<.7)curve(a,jitter(a,17),jitter(b,14),b,pick(['#efd9cb66','#caf3f487','#d6df8158']),rand(.21,.6))
          line(a,plus(b,signed(6),rand(8,27)),'#080612a1',rand(.6,1.92))
        }
      }
    }
    for(const edge of [l,r]) {
      for(let i=1;i<edge.length;i++) {
        const a=edge[i-1],b=edge[i],p=between(a,b,rand())
        const c=white?'#1d1623bb':pick(['#090613af','#1c101bba','#090611ac'])
        trace([jitter(a,2),jitter(p,3),jitter(b,3)],c,rand(.22,1.3))
        if(!k.wire) spray(p,rand(3,12),rand(3,11),8,[c,BLACK+'75','#271a237a'],.65)
      }
    }
  }
}

function aperture(p,r,c,tilt=.25) {
  dot(p[0],p[1],r*.91,r*1.21,'#080510',tilt)
  scratchRing(p,r*.83,r*1.26,tilt,c,4,.58)
  scratchRing(p,r*.45,r*.71,tilt+.58,c,2,.43)
  line(plus(p,-r*.35,-1),plus(p,r*.45,r*.56),c,.48)
  if(r<3.8)return
  for(let i=0;i<8;i++) {
    const t=rand(.1,TAU)
    const a=plus(p,r*.97*cos(t),r*1.15*sin(t))
    line(a,jitter(a,1.8),c,rand(.38,.89))
  }
}
function markings(k,bones) {
  const [a,b]=bones.sides
  const c=k.negative?'#1a1120ec':'#fdf7ebdf'
  const f=k.n
  if(f<6) {
    aperture(between(a.arm,a.elbow,.26),3.9,'#d2e5d4bc',-.47)
    if(f===2) {
      aperture(between(b.knee,b.foot,.1),6,'#e1dff6d7',-.74)
      scratchRing(bones.sternum,16,24,.21,'#f3d7f46a',3,.42)
    } else {
      aperture(between(b.arm,b.elbow,.91),7,'#fff6ecd7',.65)
      aperture(between(b.hip,b.knee,.43),4.4,c,.1)
    }
    if(f<4)aperture(between(a.knee,a.foot,.44),4,'#a6c5d7bd',-.4)
    return
  }
  aperture(between(a.arm,a.elbow,.53),5.1,c,-.58)
  aperture(between(b.arm,b.elbow,.79),7.2,c,.81)
  aperture(between(a.elbow,a.wrist,.84),5,alpha('#baa995',.44),.28)
  aperture(between(a.knee,a.foot,.27),5.8,c,.1)
  aperture(between(b.knee,b.foot,f<14?.68:.37),3.2,f<16?c:'#c1b4a9b3',-.28)
  aperture(plus(bones.sternum,f<20?5:-3,-9),2.58,c,.42)
  if(f<19) {
    aperture(plus(bones.sternum,26,-19),4.2,c,.8)
    if(f<15)aperture(plus(bones.sternum,-20,-1),2.8,c,-.45)
    aperture(plus(bones.sternum,35,-35),3.8,c,.81)
    if(f>=8&&f<=15) {
      aperture(between(a.arm,a.elbow,.92),4.6,c,-.3)
      aperture(between(a.elbow,a.wrist,.29),4.2,c,.67)
    }
  } else {
    aperture(between(b.arm,b.elbow,.4),2.75,c,-.59)
    aperture(between(a.hip,a.knee,.58),2.3,c,.4)
    if(f<24)aperture(plus(bones.sternum,10,-17),3.9,c,-.41)
    else aperture(plus(bones.sternum,-30,-15),4.8,c,-.41)
  }
  if(f>=8&&f<=10) {
    const p=between(a.knee,a.foot,.07)
    for(let j=0;j<14;j++) {
      const q=plus(a.foot,signed(26),signed(8))
      trace([jitter(p,9),q,plus(q,rand(-8,19),signed(7))],f===10?'#fff7f3aa':'#46d5dfac',rand(.34,1.3))
    }
  }
}

function wireframe(k,geometry,bones) {
  const cyan=k.n===4||k.n===5,pink=k.n===25
  const c=pink?'#ffacd9db':cyan?'#9afccbce':'#fff8f3e9'
  const ghost=pink?'#da478aa3':'#77dbe886'
  g.save()
  g.globalCompositeOperation='screen'
  for(const {l,r,spine,contour,name} of geometry.meshes) {
    const weight=name==='digit'?.52:cyan?.41:1.14
    const noisy=contour.map(p=>jitter(p,1.42))
    trace(noisy,ghost,weight*.75,true)
    trace(contour,c,weight,true)
    if(name==='digit')continue
    if(cyan) {
      const a=l[0],b=l[l.length-1]
      curve(jitter(a,9),jitter(between(a,b,.37),35),jitter(between(a,b,.61),36),jitter(b,9),c,.61)
      const edge=rand()<.5?l:r
      const tint=pick(['#5cffdfc2','#b4ff7dd6','#fee5d2b3'])
      trace(edge.map(p=>jitter(p,1.7)),tint,rand(.46,1.1))
      for(let i=1;i<spine.length;i++){
        if(rand()<.38)continue
        const p=jitter(edge[i-1],5),q=jitter(spine[i],3)
        curve(p,jitter(edge[i],11),jitter(spine[i-1],12),q,tint,rand(.33,.91))
        if(rand()<.53)trace([jitter(q,3),jitter(spine[i-1],3),p],ghost,.64)
      }
    } else {
      trace(spine,c,.74)
      for(let i=1;i<l.length;i++) {
        if(i%2===0||l.length<4) trace([l[i],spine[i-1],r[i]],c,.79)
        if(i===1||i===l.length-1)line(l[i],r[i],c,1)
        if(i%3===1)poly([r[i],spine[i-1],spine[i]],'#ffeee63d')
      }
    }
  }
  if(!cyan) {
    // Offset planes on each piece of the last three construction drawings.
    // The joints, rather than fixed screen locations, anchor all the facets.
    g.globalCompositeOperation='source-over'
    for(const {arm,elbow,hip,knee,foot,d} of bones.sides) {
      for(const [p,w,h] of [[arm,21,23],[elbow,13,12],[hip,14,21],[knee,13,12],[foot,8,7]]) {
        const a=plus(p,-w,-h*.43),b=plus(p,w*.35,-h),q=plus(p,w,h*.07)
        const r=plus(p,.63*w,h*.9),t=plus(p,-.62*w,.56*h)
        const shape=[a,b,q,r,t]
        poly(shape,'#15121ce3',c,.91)
        trace([a,r,b,plus(q,6*d,5)],c,.78)
        trace(shape.map(u=>plus(u,6*d,6)),c,.82,true)
        poly([b,q,r],'#fce6eb44')
      }
    }
    const [x,y]=bones.sternum
    const p=plus(bones.sides[0].arm,13,-23),q=plus(bones.sides[1].arm,-26,-14)
    const facets=[p,[x-15,y-27],[x+17,y-1],q,[x+54,y+14],[x+42,y+21],[x-18,y+12],[x-41,y+4]]
    poly(facets,'#180e19c7',c,1.36)
    trace([p,[x-33,y-31],[x-2,y+12],[x+12,y-25],q,[x+64,y+6],[x+38,y+9]],c,.86)
    trace([[x-24,y-37],[x+18,y-45],[x+34,y-18],[x+8,y-7],[x-23,y-37]],c,.85)
    line([x-42,y+15],[x+59,y+24],c,2.6)
    aperture([x-32,y-19],5,c,-.6)
    const belt=between(bones.sternum,bones.hips,.52)
    const flap=[[0,2],[36,-8],[31,19],[22,36],[3,44],[-19,36],[-28,16],[-31,-4]]
      .map(([u,v])=>plus(belt,u,v))
    poly(flap,'#100c18e3',c,1.04)
    const lap=plus(belt,-4,23)
    trace([flap[7],lap,flap[3],flap[0],flap[5]],c,.9)
    trace([flap[5],lap,flap[2],plus(flap[1],7,5)],c,.9)
    trace(flap.map(pt=>plus(pt,-5,-5)),c,.53,true)
    g.globalCompositeOperation='screen'
  }
  if(k.n===24||k.n===25) {
    const p=bones.sides[0].arm
    g.globalCompositeOperation='source-over'
    poly([plus(p,-47,-46),plus(p,15,-46),plus(p,16,13),plus(p,-46,13)],'#0e0b17ed')
    g.globalCompositeOperation='screen'
    for(let i=0;i<10;i++) {
      const x=p[0]-46+i*1.6,y=p[1]-46+i*1.44
      trace([[x,y+62],[x,y],[x+61,y],[x+61,y+49],[x+72,y+56]],i<4?c:ghost,rand(.6,1.54))
    }
    const {wrist}=bones.sides[0]
    for(let i=0;i<29;i++) {
      const a=plus(p,signed(18),7),b=plus(wrist,signed(24),signed(5))
      curve(a,plus(a,-52,39),plus(b,-36,-48),b,c,rand(.26,1.44))
      trace([b,plus(b,signed(29),rand(36,63)),jitter(b,5)],c,rand(.29,1.1))
    }
  }
  if(k.n===27) {
    for(const {arm,elbow,d} of bones.sides) {
      scratchRing(plus(arm,10*d,-23),22,36,d*.58,c,4,1.1)
      for(let i=0;i<9;i++)curve(jitter(plus(arm,d*9,-31),4),jitter(plus(arm,d*64,-44),9),
        jitter(plus(elbow,d*49,12),9),jitter(plus(elbow,d*16,27),4),c,rand(.25,1.67))
      if(d<0)continue
      const a=plus(arm,25,-44),b=plus(elbow,14,-15)
      poly([a,plus(a,22,7),b,plus(b,-31,-5)],'#ffe1cfb8')
      for(let j=0;j<22;j++) {
        const p=jitter(a,14,7),q=jitter(b,9,8)
        curve(p,plus(p,19,12),plus(q,-27,-14),q,c,rand(.34,1.94))
      }
      for(const {contour,name} of geometry.meshes) {
        if(!['forearm','palm','digit'].includes(name)||contour[0][0]<480)continue
        trace(contour.map(p=>plus(p,43,-4)),'#ffefedab',1.07,true)
      }
    }
    scratchRing(plus(bones.sternum,15,-37),18,22,.37,'#fff7e5cf',4,.91)
  }
  g.restore()
}

function paintFigure(k,bones) {
  seed(410+floor(k.n/2))
  const geometry=anatomy(k,bones)
  if(k.wire) {
    // Out-of-register strikes on the last four exposures.
    const copies=k.n===24?5:k.n===25?3:2
    for(let i=copies;i>0;i--) {
      g.save()
      g.translate(-i*(k.n===24?10:4),-i*2)
      g.transform(1,-.006*i,.017*i,1,0,0)
      g.strokeStyle=i%2?'#81ddf24c':'#fff0ef4a'
      g.lineWidth=i*.81
      g.stroke(geometry.silhouette)
      g.fillStyle='#160b1f38';g.fill(geometry.silhouette);g.restore()
    }
    if(k.n===24) {
      const {arm,elbow,wrist}=bones.sides[0]
      const shoulder=plus(arm,-32,-14), forearm=plus(elbow,-43,-21),fist=plus(wrist,-37,-10)
      for(let j=0;j<11;j++){
        const c=pick(['#a1eafb75','#e1f1e76b','#cdd6f987','#a4bebe65'])
        const p=plus(shoulder,-j*2.5,-18),q=plus(forearm,-j*1.5,5)
        trace([plus(p,47,9),p,plus(p,-9,29),q,plus(q,6,56),plus(fist,-j*2,21)],c,rand(1,3))
        brush(p,plus(q,-7,-54),q,jitter(fist,16),rand(6,27),c,4,.6)
      }
    }
  }
  graphite(k,geometry,bones)
  paintScars(k,bones)
  markings(k,bones)
  if(k.n>=24) {
    // The closing slit of light travels with the character's right shoulder.
    const a=plus(bones.sternum,38,-24),b=plus(bones.sides[1].arm,3,17)
    const tip=plus(a,2,23)
    glow(a[0]+11,a[1]+5,48,34,['#ffdd9ee7','#ff67265c','#ff381600'],'screen')
    poly([a,b,tip],'#fff6d9','#ffc479',2.2)
    for(let j=0;j<10;j++)line(jitter(tip,7),jitter(b,11),'#fff3d8ad',rand(.37,2.16))
  }
  if(k.wire||k.n===4||k.n===5)wireframe(k,geometry,bones)
}
