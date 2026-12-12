function sky(k) {
  const late=clamp((k.n-10)/11)
  const ceiling=k.early?'#4f3746':k.n<14?'#a59643':'#e09c2c'
  g.fillStyle=linear(0,-65,0,k.cy+80,ceiling,'#994b31','#c65120','#f6a357','#492d25')
  g.fillRect(-160,-180,1280,900)
  glow(k.sx,k.sy,295,390,['#ffe88b','#ffb44768','#ed512900'])
  seed(714)
  for (let i=0;i<92;i++) {
    const x=rand(65,905),y=rand(-30,k.cy+10),w=rand(17,129)
    const hue=pick(['#68213512','#74343716','#f3451619','#fde79f24','#fbd5781e'])
    mass(x,y,w,rand(2,28),hue,.4,10)
  }
  // Receding silhouettes, roof hardware, radio aerials and steam.
  seed(641)
  for (let i=0;i<32;i++) {
    const x=k.cx+rand(-245,245),w=rand(16,69)
    const top=k.cy-rand(60,260)*(.48+abs(x-k.cx)/200)
    const c=pick(['#83423842','#2b233341','#a0413036','#ce442b32'])
    g.fillStyle=c; g.fillRect(x,top,w,k.cy-top+48)
    g.fillRect(x+3,top-rand(3,27),w*.4,32)
    line([x+w*.6,top],[x+w*.6,top-rand(14,60)],c,1.4)
    for(let j=0;j<10;j++) {
      g.fillStyle='#fedd9040'
      g.fillRect(x+rand(2,w-3),rand(top,k.cy),2,3)
    }
  }
  glow(k.sx,k.sy,187+50*late,258,['#fff1af','#ff9a387a','#ff7e3417','#ffd15100'])
  if(k.n>1&&k.n<6)glow(k.sx,-6,144,184,['#f7ffc0','#cdff7979','#cee77400'],'screen')
}

// A wall is parameterized by inverse depth. Everything bolted to the wall
// uses the same projection, down to the window mullions and fire escapes.
function tenement(k,side,index,near,far,height) {
  seed(821+index*61+side*29)
  const left=side<0, lean=left?.125:-.028
  const base=k.early?172:k.negative?60:83
  const face=rand(450,480), age=rand()
  const p=(u,h,z=0)=>{
    const q=mix(near,far,u)
    return [k.cx+side*(face+z+h*lean)*q,k.cy+(base-h)*q]
  }
  const quad=(a,b,h,t,fill,z=0)=>poly([p(a,h,z),p(b,h,z),p(b,t,z),p(a,t,z)],fill)
  const rail=(a,h,b,t,c,w=1,z=0)=>line(p(a,h,z),p(b,t,z),c,w)
  const s=(near+far)/2
  const floors=floor(height/99)
  const bays=[9,5,4,4,4,3,3,2][index]
  const lip=left?'#f49251ce':'#91715d86'
  const skyColor=left?pick(['#724737','#87512b','#6d4038','#62452f']):pick(['#332832','#442b34','#2c2132'])
  const masonry=linear(...p(0,170),...p(1,160),left?'#201927':'#16131e',
    left?pick(['#3d2d32','#382733','#3c2522']):'#201922',skyColor)
  const cap=left?'#faad56a6':'#c5673b82'
  quad(-.045,1.07,-14,height,masonry)
  // Narrow return face, flash of orange on the brick edge.
  poly([p(.87,0),p(1.09,0),p(1.09,height),p(.92,height)],left?'#b661333b':'#1a13238f')
  rail(1,0,1,height,cap,1.1*s)
  for(let i=0;i<22;i++) {
    const u=rand(0,1)
    rail(u,0,u,rand(200,height),pick(['#120e1840','#e8975514','#311d245c']),rand(.7,7)*s)
  }
  for(let level=1;level<floors;level++) {
    const y=level*99
    if (p(1,y)[1] < -165) break
    const sill=level===1||level===floors-1||level%4===0
    rail(0,y,1,y,'#18121d9c',s*(sill?8:2.4))
    rail(0,y+4,1,y+4,sill?lip:'#e7995233',s*(sill?1.5:.68))
    for(let b=0;b<bays;b++) {
      const a=(b+.17)/bays, d=(b+.79)/bays, m=(a+d)/2
      const z=y+16,t=y+78, f=rand()
      const shine=left?f<.18:f<.045
      if(p(d,z)[1]<-115)continue
      quad(a-.017,d+.013,z-3,t+5,'#b4764c35')
      quad(a,d,z,t,'#150f18')
      const glass=shine?pick(['#b65e2a','#64372b','#ae5621','#e7963b','#6b4338']):
        pick(['#42303a','#24202c','#2e2835','#382637','#191727','#363138'])
      quad(a+.011,d-.007,z+4,t-4,glass)
      if(shine || f>.72)quad(a+.01,m,z+9,t-6,shine?'#fdbe567a':'#a6876752')
      if(s>.21) {
        rail(m,z,m,t,'#1d151fd1',s*2.2)
        rail(a,z+31,d,z+31,'#140d19e6',s*2.5)
        rail(a-.023,z,d+.022,z,'#15121c',s*6)
        rail(a-.02,z+3,d+.018,z+3,shine?'#ffbf55':lip,s*1.5)
        rail(d,z,d,t,'#f6b85977',s*1.3)
        if(age>.5)rail(a-.009,t+2,d+.02,t+2,'#12111dc0',s*3)
      }
    }
  }
  // Shade and light leaks over the window pattern.
  quad(0,1,0,height,linear(...p(.1,70),...p(.8,160),
    left?'#0c102084':'#0c0a15ad',left?'#55232616':'#191124a9'))
  rail(0,height,1,height,'#2c1623',s*12)
  rail(0,height+6,1,height+6,lip,s*3)
  for(let i=0;i<4;i++){
    const u=.23*i+.05
    quad(u,u+.08,height,height+rand(20,82),'#342332c4')
    rail(u,height,u,height+rand(27,136),'#352331d1',.9*s)
  }
  // Long dark shop windows and broken canopies.
  quad(0,1,-10,103,linear(...p(.5,93),...p(.5,0),'#130f1e','#352432','#100f18'))
  for(let i=0;i<bays;i++){
    const a=i/bays,d=(i+1)/bays
    quad(a+.014,d-.014,6,72,rand()<.33?'#90452d4f':'#110f1a')
    rail(a,0,a,113,'#9f645052',6*s)
    for(let j=0;j<5;j++){
      const u=rand(a,d-.02)
      rail(u,rand(28,64),u,rand(15,43),pick(['#dd894530','#f0bd704e','#74769746']),2*s)
    }
  }
  const cloth=left?pick(['#242139','#442434','#222238']):'#171527'
  poly([p(.025,104),p(.95,104),p(.95,80,-62),p(.025,80,-62)],cloth)
  quad(.025,.95,69,80,'#151622',-62)
  rail(.025,80,.95,80,'#cca56b6e',s*2,-62)
  rail(.025,69,.95,69,left?'#ff87443f':'#50b8cc60',s*2,-62)
  if(k.early||index===1) {
    const fl=left?'#fc5f28':'#8af9ff'
    rail(.05,113,.92,113,alpha(fl,.2),s*15,-20)
    rail(.07,113,.87,113,alpha(fl,.87),s*3,-20)
    for(let i=0;i<10;i++) {
      const u=rand(.17,.72)
      rail(u,122,u+.008,132,alpha(fl,.61),rand(.6,4)*s,-20)
    }
  }
  for(let i=0;i<3;i++){
    const u=[.06,.73,.958][i]
    rail(u,10,u,height,'#100e18b4',4*s,-9)
    rail(u+.003,18,u+.003,height,lip,1.05*s,-11)
  }
  if(index<3&&(left||index!==1)) {
    // External steel stair and railings.
    const col=left?'#160f19d5':'#090b14dd'
    const a=.14+.32*age,b=a+.34
    for(let y=178;y<min(760,height-55);y+=99) {
      rail(a,y,b,y,col,6*s,-39)
      rail(a,y+5,b,y+5,lip,1.6*s,-39)
      rail(a,y+36,b,y+36,col,2*s,-39)
      for(let j=0;j<=8;j++) {
        const u=mix(a,b,j/8)
        rail(u,y,u,y+36,col,s*1.5,-39)
      }
      rail(a,y,b,y+99,col,4*s,-34)
      rail(a+.06,y,b+.06,y+99,col,2*s,-34)
      for(let j=0;j<8;j++){
        const u=mix(a,b,j/8)
        rail(u,y+j*12,u+.075,y+j*12,col,s*1.6,-34)
      }
    }
  }
  // Uneven mortar marks and dry horizontal marks catching the backlight.
  for(let i=0;i<82;i++) {
    const h=rand(8,height),u=rand(.02,.93)
    rail(u,h,u+rand(.005,.06),h+s*signed(.8),pick(['#e1a25f56','#1a0f1d70','#1a192694']),rand(.4,3.1)*s)
  }
}

// Amber light picks out a few casements and the cornice above the shop.
// All offsets are in wall space, so the ledges stay square in perspective.
function storefront(k) {
  seed(391)
  const x=k.cx-512
  const p=(u,h)=>[x+u*382-h*.14,k.cy+66-45*u-h*(1.68-u)]
  const face=(a,b,v,w,c)=>poly([p(a,v),p(b,v),p(b,w),p(a,w)],c)
  const edge=(a,v,b,w,c,s)=>line(p(a,v),p(b,w),c,s)
  const shade=linear(x,0,x+370,0,'#140f1c','#17151f','#262324','#403828','#775332')
  face(-.12,1,0,610,shade)
  for(let i=0;i<110;i++) {
    const u=rand(0,1),h=rand(28,500)
    edge(u,h,u,h+rand(12,164),pick(['#120d179c','#e98c280c','#836d431c']),rand(.4,7))
  }
  for(let row=0;row<5;row++) {
    const base=140+row*79
    edge(-.1,base,1,base,'#17141c',7)
    edge(-.1,base+4,1,base+4,'#e9ab6555',1.2)
    edge(-.1,base+8,1,base+8,'#17111b',1.3)
    for(let i=0;i<7;i++) {
      const start=1-(1-i/7)**1.4
      const end=1-(1-(i+1)/7)**1.4
      const a=mix(start,end,.12),b=mix(start,end,.81)
      const z=base+16,h=base+65
      const trim=pick(['#875123','#9a6c32','#533a33','#68553c'])
      const amber=pick(['#ac431e','#672c17','#e0752f','#6a3621','#32232a'])
      face(a-.006,b+.013,z-3,h+6,trim+'60')
      face(a,b,z,h,'#16141b')
      const m=mix(a,b,.49)
      face(a+.003,m,z+2,h-3,'#242128')
      if(rand()>.31)face(m,b-.008,h-rand(7,24),h-4,amber)
      edge(a,z,a,h,trim+'77',1.3);edge(b,z,b,h,'#f2bc6956',1.6)
      edge(m,z,m,h,trim+'75',1.4);edge(a,z+28,b,z+28,'#8066445c',1.5)
      edge(a-.008,z,b+.016,z,'#12111c',5)
      edge(a-.008,z+2,b+.016,z+2,'#cf824060',1.25)
      for(let j=0;j<5;j++) {
        const u=rand(a,b),v=rand(z,h)
        edge(u,v,u,v+rand(1,6),pick(['#ffdb807f','#bb693b64','#e35d2833']),rand(.2,1.7))
      }
    }
  }
  face(-.12,1,0,129,linear(x,0,x+371,0,'#0f0d16','#17131d','#2b2425','#3d2820'))
  for(let i=0;i<11;i++) {
    const u=i*.095
    face(u,u+.064,3,96,rand()<.4?'#181723':'#160e1696')
    edge(u,8,u,103,'#c3724354',rand(.75,2))
    if(i>6)face(u,u+.062,98,127,'#d255288a')
  }
  // Broken white and rust reflections pass across some windows, leaving
  // others in the shadow of an overhang. Keep the same panes lit on twos.
  seed(278)
  for(let j=0;j<36;j++){
    const u=rand(.17,1), h=rand(112,350), w=rand(.024,.094)
    const c=pick(['#ff731217','#17111d50','#d7993612','#080c205a','#9faa4716'])
    face(u,u+w,h,h+rand(9,68),c)
    if(j%2===0)edge(u,h,u+.014,h+rand(9,67),'#090b186f',rand(.5,5))
  }
  face(.681,.819,58,105,'#110e1cb5')
  face(.704,.741,68,91,'#dcccca77')
  face(.746,.776,66,91,'#c88d638d')
  edge(.659,107,.803,107,'#ed906c83',2)
  glow(x+61,k.cy-221,190,319,['#07081690','#0f0c186c','#11091600'])
  const peak=p(.61,146)
  poly([p(-.1,147),peak,plus(peak,43,56),p(-.1,94)],
    linear(x+68,0,x+230,0,'#11101d','#211e2a','#34303b'))
  poly([p(-.1,94),plus(peak,43,56),plus(peak,44,66),p(-.1,80)],'#100e1b')
  trace([p(-.1,147),peak,plus(peak,43,56),p(-.1,94)],'#65485183',1.4)
  poly([p(.36,149),peak,plus(peak,69,61),p(.4,97)],'#2f304365')
  poly([p(.26,93),p(.57,103),plus(peak,88,63),plus(peak,81,69),p(.24,87)],'#12101a')
  line(p(.56,103),plus(peak,88,63),'#9d947965',1.7)
  edge(.64,134,1,134,'#d88f5b99',2.7)
  // The empty bracket and its braces are silhouetted against the alley.
  const bracket=p(.96,245)
  for(let i=0;i<=5;i++) {
    const a=plus(bracket,i*9,-i*3.1)
    line(a,plus(a,-2,68+i*3),'#150f18df',1.9)
    if(i%5===0)trace([bracket,a,plus(a,-2,68+i*3),plus(bracket,-2,67)],'#130e16cb',1.5)
  }
  // Sun chips on the glass, an awning seam and broken sign tubing.
  edge(.13,141,.68,144,'#ede8ae70',1.8)
  edge(.69,116,.96,116,'#ff67479e',3)
  edge(.70,121,.99,122,'#b84c39d1',1.4)
  for(let j=0;j<104;j++) {
    const u=rand(.35,1),h=rand(95,366),a=p(u,h)
    const ink=pick(['#ffe3a39c','#ff8c2a9a','#fff9c380','#edcad349','#ffc52595'])
    for(let i=0;i<5;i++) {
      const b=jitter(a,5,11)
      line(b,plus(b,signed(2),rand(1,4)),ink,rand(.17,1.46))
    }
  }
  glow(x+330,k.cy-143,171,337,['#f7b4433c','#d7751a21','#ffc03f00'],'screen')
}

// A stepped roofline and the dark return of the block across the street.
// This layer crosses the sun wash, so the light stays in the alley.
function corner(k) {
  const {cx:x,cy:y,n}=k
  const p=(d,h)=>[x+d+h*.053,y+d*.138-h*(.44+d/480)]
  const early=n<16
  const walls=[[91,161,318],[161,235,444],[235,364,569],[364,612,728]]
  seed(841)
  for(const [a,b,h] of walls) {
    const shadow=linear(...p(a,0),...p(b,0),'#321e2251','#2b21297a','#100f1e9e')
    poly([p(a,0),p(a,h),p(b,h),p(b,0)],shadow)
    const front=[p(a,h),p(a,0),p(a+16,0),p(a+16,h)]
    poly(front,early?'#c58c5a20':'#fc771511')
    line(p(a,h),p(a+2,0),'#1b1025aa',2.3)
    line(p(a+3,h),p(a+4,57),'#fcbd7760',.92)
    line(p(a,h),p(b,h),'#1a11218c',3)
    line(p(a+9,h),p(a+9,h+rand(17,57)),'#20131c9c',1.1)
    for(let f=0;f<h-56;f+=69) {
      if(p(a,f)[1]<-85)break
      const light=early?'#86999f44':'#e19a6950'
      line(p(a,f+5),p(b,f+5),'#120e1b82',f===69?8:2.1)
      line(p(a,f+9),p(b,f+9),light,1.1)
      for(let d=a+9;d+12<b;d+=14+d*.04) {
        const e=d+6+d*.014,top=f+56
        poly([p(d,f+21),p(e,f+21),p(e,top),p(d,top)],
          rand()<.04?'#ffc7854a':'#1b142157')
        line(p(d,top),p(d,f+21),light,.82)
        if(rand()<.34)line(p(d,f+21),p(e,f+21),light,1.7)
      }
    }
  }
  // Cast shadow on the near facade. Soften the windows into the smoke.
  glow(x+400,y-208,339,474,['#0c0b19cc','#14111a9f','#29172100'])
  glow(x+165,y-218,181,315,['#df76253d','#e36c2925','#e7752900'],'screen')
  // Reflecting shop glass cut by the planes of the passing buildings.
  if(n<7||n>16)return
  const t=clamp((n-9)/6)
  for(const side of [-1,1]) {
    const left=side<0
    const edge=x+side*(left?mix(244,123,t):mix(260,132,t))
    const slope=left?.19:-.115
    const band=(u,h)=>[edge+slope*(h-y)+u,h]
    const beam=left?'#d5ef44':n>12?'#f7fbe3':'#37e4e3'
    const high=left?'#fff28d':'#affaff'
    g.save()
    g.globalCompositeOperation='screen'
    g.globalAlpha=left?1-t*.45:n===16?.4:.76
    glow(edge,y-153,71,246,[beam+'98',beam+'4e',beam+'00'],'screen')
    for(let j=0;j<12;j++) {
      const u=signed(31),lo=y-rand(-9,286)
      const hi=lo-rand(34,114), w=rand(5,34)
      const tint=j%4===0?high:beam
      poly([band(u,lo),band(u+w,lo+12*side),band(u+w,hi),band(u+3,hi-7*side)],
        alpha(tint,rand(.11,.49)))
      for(let i=0;i<13;i++) {
        const z=u+rand(-4,w+3),h=rand(hi,lo)
        line(band(z,h),band(z+signed(3),h+rand(2,31)),tint+'72',rand(.28,2.24))
      }
    }
    if(left)glow(edge-9,y-46,36,85,['#ffefb4be','#d7ff6c41','#76ff0000'],'screen')
    for(let i=0;i<4;i++) {
      const h=y+19-73*i, start=band(0,h)
      line(start,plus(start,side*rand(12,95),19-i*13),beam+'64',rand(.8,3))
    }
    g.restore()
  }
}

// The returns of two narrow buildings stand between the shops and the
// far skyline. The smoke and ochre sunlight are interrupted by these walls.
function alley(k) {
  const {cx:x,cy:y,n}=k
  seed(623)
  const late=n>=16
  for(const d of [-1,1]) {
    const left=d<0
    const back=left?x-93:x+123
    const p=(u,v)=>[back+d*(u+(left?.072:.029)*v),y+u*.097-v*(1+u*.003)]
    const face=(a,b,c,e,shade)=>poly([p(a,c),p(b,c),p(b,e),p(a,e)],shade)
    const ledge=(a,b,c,e,shade,w)=>line(p(a,b),p(c,e),shade,w)
    const height=left?432:291
    const rim=left?'#ffb35d':'#ee9660'
    const wall=linear(...p(0,100),...p(90,100),
      left?'#32181e6e':'#3f252164',left?'#7638224e':'#3230235c','#422d2211')
    face(0,94,0,height,wall)
    ledge(0,0,0,height,'#1c101baf',2.4)
    ledge(-2,12,0,height,rim+'9b',1.27)
    ledge(1,height,89,height,'#2f191e8a',6.37)
    ledge(0,height,92,height+1,rim+'ad',1.4)
    for(let i=0;i<27;i++){
      const a=rand(-2,93),z=rand(0,height)
      const c=pick([rim+'58','#0d101d5c','#381e214d','#130e1456'])
      ledge(a,z,a+signed(2),z+rand(3,126),c,rand(.42,3.72))
      for(let j=0;j<6;j++) {
        const b=jitter(p(a,z),8,27)
        line(b,plus(b,signed(3),rand(2,22)),c,rand(.23,1.3))
      }
    }
    for(let i=0;i<5;i++){
      const q=17+i*39
      ledge(q,6,q,362,'#0b091346',rand(.62,3.29))
      for(let j=0;j<7;j++){
        const v=14+j*46,c=pick(['#d15c2f25','#1514162f','#ff975817','#120d1827'])
        face(q+4,q+23,v,v+33,c)
        if(rand()<.27)ledge(q+24,v-1,q+24,v+30,rim+'57',rand(.64,2))
      }
    }
    if(!late)continue
    const dark=left?'#271820':'#14131a'
    face(23,261,-8,62,linear(x,y-87,x,y+10,dark+'00',dark+'57',dark+'ea'))
    for(let i=0;i<28;i++) {
      const u=rand(18,261),h=rand(4,65)
      ledge(u,0,u,h,pick([dark+'b0','#8869464b','#060913a0']),rand(1,5.6))
      ledge(u,h,u+rand(8,37),h,rand()<.8?dark+'84':rim+'6c',rand(.4,3.18))
    }
    glow(x+d*153,y-45,132,118,[dark+'92',dark+'50',dark+'00'])
  }
  if(late) {
    // Low, backlit shop signs through the settling dust.
    for(let i=0;i<34;i++) {
      const a=[x+pick([-1,1])*rand(63,215),y+rand(-34,19)]
      const shade=pick(['#ffaa493c','#ff752a4b','#efcf8239','#483c2d71'])
      const b=plus(a,signed(5),-rand(3,26))
      line(a,b,shade,rand(2,14))
      line(b,plus(b,signed(13),-1),shade,rand(1.2,4))
    }
    glow(x+270,y-196,260,427,['#2612152b','#200f1b5b','#08031000'])
    glow(x-155,y-29,122,113,['#9b762539','#b56c1c29','#ee933900'],'screen')
  }
}

function buildings(k) {
  const e=k.early
  const retreat=e?1.25-k.n*.115:1+(15-k.n)*.009
  for(const side of [-1,1]) {
    const depths=[1.58,.70,.448,.31,.207,.144,.097,.06,.034]
    const heights=side===-1?[650,978,940,1270,930,1420,820,989]:
      [890,1016,1295,1150,1398,1170,940,850]
    for(let i=7;i>=0;i--) {
      const factor=(i<2?retreat:1+(retreat-1)*.38)*(side>0?1.08:.98)
      tenement(k,side,i,depths[i]*factor,depths[i+1]*factor,heights[i]*(e?.81:1))
    }
    // Perspective curb, cables and lamp heads in front of the masonry.
    const x=k.cx+side*610
    const sunken=k.cy+(e?214:105)
    line([k.cx,k.cy],[x,sunken],'#17111ddc',9)
    line([k.cx,k.cy-1],[x,sunken-4],'#ffdb9270',1.4)
    seed(381+side)
    for(let i=0;i<5;i++) {
      const y=rand(-120,125), tip=[k.cx+side*rand(49,140),k.cy-120+signed(60)]
      const a=[x,y],b=[x-side*125,y+62],c=plus(tip,side*180,-6)
      curve(a,b,c,tip,'#0b0a15a2',rand(.45,1.2))
      curve(plus(a,0,4),b,plus(c,0,6),tip,'#251520a6',.5)
    }
    for (const d of [.23,.41,.82]) {
      const base=[k.cx+side*355*d,k.cy+100*d]
      const top=plus(base,side*d*13,-d*246)
      line(base,top,'#231724',d*5.8)
      line(plus(base,-1,0),plus(top,-1,0),side<0?'#c07335':'#525061',d*1.1)
      line(top,plus(top,-side*d*41,-7*d),'#22141c',4*d)
      dot(top[0]-side*d*41,top[1]-4*d,d*14,d*6,'#1f1423')
      line(plus(top,-side*d*51,-2*d),plus(top,-side*d*32,-2*d),'#ffbb5bb7',2.5*d)
    }
  }
  if(!e)storefront(k)
  glow(k.cx,k.cy-27,247,399,['#fbbc6699','#d16c3258','#a942241f','#84403500'])
  glow(k.cx+403,k.cy-190,349,546,['#0d0a19b0','#15111c80','#1c111500'])
  glow(k.cx+176,k.cy-262,267,429,['#ed832e92','#d6612346','#fe591100'],'screen')
  if(!e)corner(k)
  if(k.n>=8)alley(k)
  if(k.n>=8&&k.n<=15) {
    glow(k.cx,k.cy-259,296,311,['#40201a22','#41191c80','#833d2130','#33141300'])
  }
}

function asphalt(k) {
  const x=k.cx, y=k.cy-2, wide=k.early?221:125
  const bottom=696
  const road=[[x-26,y],[x+27,y],[x+880,y+wide],[x+1110,bottom],[x-1170,bottom],[x-880,y+wide]]
  poly(road,linear(x-508,0,x+508,0,'#281e23','#a46842','#ffbf6d','#955239','#171627'))
  g.save();path(road,true);g.clip()
  g.fillStyle=linear(0,y,0,565,'#ffaf5884','#b1532b18','#280e1f66')
  g.fillRect(-100,y,1160,660-y)
  seed(624)
  if(k.n<8) {
    glow(x+20,y+99,136,374,['#fff19cb0','#ffb14361','#bb381400'],'screen')
    for(let j=0;j<100;j++) {
      const side=j%2?1:-1
      const a=[x+side*rand(32,324),y+rand(27,107)]
      const b=plus(a,side*rand(86,391),rand(83,190))
      line(a,b,pick(['#08092248','#43263345','#be8a563d','#f8d68149']),rand(1,13))
    }
    if(k.n===6)glow(x,y+102,478,80,['#ffebb5e1','#ffcd4675','#ffa63700'],'lighter')
    if(k.early) {
      // A deep cast shadow on either side of the narrow reflection.
      for(const d of [-1,1]) {
        const a=[x+d*48,y+7],b=[x+d*123,y+307]
        poly([a,b,[x+d*659,y+384],[x+d*689,y]],
          linear(...a,...b,'#09101e98','#1f172749','#33161613'))
      }
      for(let i=0;i<156;i++) {
        const a=[x+signed(430),rand(y+9,557)],b=between(a,[x,y],rand(.024,.36))
        const c=pick(['#55241385','#ffc56d8d','#49101b68','#ffd77b84','#2b1a268a'])
        for(let j=0;j<6;j++) {
          const gap=signed(12)
          line(plus(a,gap,0),plus(b,gap*.81,signed(4)),c,rand(.23,1.4))
        }
        spray(a,16,9,19,[c,'#ffda9761','#3c151376'],.82)
      }
      glow(x+22,y+132,125,243,['#ffeda866','#ffc67335','#f8ac4200'],'screen')
    }
  }
  if(k.n>=14) {
    g.fillStyle=linear(x-513,y,x+498,y,'#15111be8','#231b22ce','#784531a6','#120e19eb','#090815fa')
    g.fillRect(-100,y,1160,660-y)
  }
  for(let i=0;i<520;i++) {
    const v=rand()**1.6, s=.05+v
    const a=[rand(-120,1060),mix(y,592,v)]
    const b=between(a,[x,y],rand(.004,k.early?.24:.054))
    line(a,b,pick(['#ffe6ad45','#ffb9654b','#27132764','#0d0b1940','#fff4a72b']),rand(.35,7)*s)
  }
  for(let i=0;i<113;i++){
    const a=[rand(-100,989),rand(y+13,588)]
    const c=pick(['#28161d98','#21172380','#ffebba9c'])
    trace(jagged(a,plus(a,rand(14,77),signed(12)),rand(1,5),5),c,rand(.3,1.2))
  }
  for(let i=0;i<156;i++){
    const a=[x+signed(83),rand(y+22,577)]
    line(a,plus(a,rand(2,28),signed(1.6)),'#ffd99578',rand(.3,1.4))
  }
  if(k.n>=8&&k.n<15) {
    // Broken plates on the warm side of the spreading negative.
    seed(271)
    for(let i=0;i<74;i++) {
      const a=[rand(-33,987),rand(y+66,579)]
      const s=clamp((a[1]-y)/142),h=s*rand(3,19)
      const b=plus(a,s*rand(29,123),s*signed(29))
      const fissure=jagged(a,b,rand(1,8),5)
      poly([...fissure,plus(b,-h,h*.5),plus(a,-h*.9,h)],'#211621a3')
      poly([a,plus(a,signed(32),-h*2),plus(b,signed(17),-h),b],pick(['#110b173d','#ffb87836','#ab67384d']))
      trace(fissure,'#1d1119c4',s*rand(.78,2))
      for(let j=0;j<13;j++) {
        const t=j/13, p=between(a,b,t)
        line(p,plus(p,-h*.25,h*.75),'#1811198c',rand(.21,1.2))
      }
    }
    g.fillStyle=linear(x-405,0,x+405,0,'#150f1b73','#32131b05','#25161e1c','#0b0b1895')
    g.fillRect(-160,y,1280,400)
  }
  g.restore()
}

function wreck(x,y,size,reverse,warm,angle=0,shattered=false) {
  g.save()
  g.translate(x,y);g.scale(reverse?-size:size,size);g.rotate(angle)
  const tone=warm?'#98532e':'#252330', trim=warm?'#e59649':'#60667a'
  dot(123,-3,215,27,'#090916da')
  for(const wheel of [26,252]) {
    dot(wheel,-28,33,48,'#100e18')
    dot(wheel,-27,22,31,'#36323a')
    scratchRing([wheel,-27],22,31,-.1,'#77728382',2,1)
    for(let i=0;i<5;i++) line([wheel,-27],[wheel+cos(i*TAU/5)*17,-27+sin(i*TAU/5)*23],'#12141e',5.2)
  }
  poly([[-99,-91],[21,-105],[66,-157],[172,-161],[244,-97],[307,-81],[333,-46],
    [314,-21],[280,-15],[267,-69],[226,-64],[219,-22],[62,-22],[45,-67],[5,-65],[-18,-23],[-100,-25]],
    linear(0,-167,0,-20,trim,tone,'#251c24','#100e18'),'#171421',3)
  poly([[7,-105],[68,-152],[166,-153],[231,-101]],linear(4,-108,221,-128,'#181723','#2c2231','#17131d','#634138'))
  poly([[86,-149],[152,-149],[201,-103],[157,-100]],warm?'#7b574550':'#6291a635')
  line([94,-155],[75,-102],'#100e1c',11)
  line([165,-154],[222,-101],trim,5.4)
  line([16,-104],[225,-98],trim,2)
  line([60,-157],[171,-160],warm?'#ffc665':'#969aaa',3.4)
  poly([[224,-99],[305,-82],[324,-67],[212,-76]],trim)
  trace([[-31,-97],[167,-84],[241,-81],[246,-72]],warm?'#ff8e32':'#767894',3)
  trace([[164,-149],[206,-86],[213,-40],[77,-37],[72,-99]],'#18111b',1.3)
  line([167,-73],[190,-72],trim,3)
  for(let i=0;i<5;i++) line([277,-60+i*5],[327,-52+i*4],'#100d1b',2.4)
  poly([[257,-81],[289,-77],[303,-66],[262,-68]],warm?'#ffd884':'#807c84')
  line([264,-76],[282,-74],warm?'#fff0aa':'#ada3a3',2.7)
  if(warm)glow(286,-74,59,31,['#ffc85484','#d6731b00'],'screen')
  if(shattered) {
    seed(reverse?87:452)
    for(let i=0;i<35;i++) {
      const a=[rand(-27,280),rand(-148,-24)]
      chip(...a,rand(6,28),pick(['#100e19d1','#212333f1','#3b374297','#696a757b','#191823ce']),rand(.3,1.5))
      line(a,plus(a,signed(48),signed(31)),'#c6d7d963',rand(.3,2))
    }
  }
  g.restore()
}

function van(x,y,s) {
  g.save();g.translate(x,y);g.scale(s,s)
  dot(71,5,109,12,'#0c10188c')
  poly([[-9,2],[-4,-74],[26,-119],[140,-110],[154,-11],[126,-2]],'#312934')
  poly([[-6,-72],[26,-119],[132,-110],[89,-72]],'#c6b5cd')
  poly([[0,-71],[9,-88],[104,-89],[92,-67]],'#706178')
  poly([[0,-68],[83,-63],[88,-26],[-3,-31]],'#121822')
  poly([[8,-64],[71,-61],[81,-55],[2,-42]],'#35465a')
  trace([[-2,-68],[12,-94],[29,-116],[124,-110]],'#ffebe696',3)
  line([93,-66],[99,-5],'#ffc47787',2)
  for(let i=0;i<4;i++)line([13,-21+i*4],[68,-19+i*4],'#130e19',2.42)
  line([0,-17],[14,-16],'#e4d6b5',5.2)
  line([73,-16],[87,-15],'#e4d6b5',5.2)
  poly([[-8,-58],[31,-93],[148,-88],[126,-29],[91,-24],[37,-31]],
    linear(6,-78,129,-34,'#a7f0f4aa','#c4e8f38a','#718f9677','#18152841'))
  for(let i=0;i<7;i++) {
    const a=[rand(8,68),rand(-66,-34)]
    line(a,plus(a,rand(23,63),signed(5)),'#bcfaff61',rand(.52,4))
  }
  glow(32,-46,74,37,['#a0fbe989','#96fffd29','#94bdff00'],'screen')
  g.restore()
}

// On the push-in the side panels are so close to the lens that each door,
// pillar and reflected strip of light has its own foreshortened outline.
function passingCab(k) {
  g.save()
  g.translate(k.cx-480+(k.n-3)*14,k.cy-198)
  seed(674)
  poly([[-191,276],[198,186],[352,178],[384,210],[321,287],[-94,556]],'#110e19')
  poly([[-169,271],[53,208],[220,184],[333,178],[362,187],[316,217],[-153,334]],
    linear(14,237,318,198,'#4c3521','#b05d29','#ffbf59','#ff9740'))
  poly([[-133,275],[85,219],[216,194],[330,184],[361,201],[262,224],[-151,331]],
    linear(72,265,331,184,'#38201c','#1a1523','#553231','#2d1d25','#f6b65d'))
  poly([[-166,344],[98,262],[341,197],[361,205],[320,267],[-114,517]],
    linear(109,242,177,353,'#50231e','#201c22','#170f18'))
  poly([[69,289],[218,186],[232,188],[111,277]],'#9c5329')
  poly([[229,189],[245,188],[264,232],[243,238]],'#2c1b1f')
  poly([[295,183],[308,182],[327,213],[313,216]],'#30141c')
  trace([[-65,319],[172,253],[302,216],[353,193]],'#d46431',11)
  trace([[187,247],[300,219],[353,193]],'#ffcd66',6)
  trace([[-143,471],[219,304],[343,231]],'#a8684089',4)
  trace([[-84,509],[114,395],[325,266]],'#09091599',16)
  line([238,190],[332,181],'#fff5b7',2.8)
  for(let i=0;i<48;i++) {
    const a=[rand(-120,282),rand(280,427)]
    const b=between(a,[394,192],rand(.12,.7))
    line(a,b,pick(['#ffae6f26','#16112135','#37293145']),rand(.42,4.8))
  }
  glow(315,202,77,42,['#ff963e69','#ee401214','#ffa74900'],'screen')
  g.restore()
}

function curbs(k) {
  const {cx:x,cy:y,n}=k,late=n>=14
  seed(178)
  for(const side of [-1,1]) {
    const left=side<0
    const foot=(d,h=0)=>[x+side*d,y+d*.137+(late?43:0)-h]
    const shine=left?'#ffbe77':late?'#ebd39f':'#76e5ee'
    const dark=left?'#2b1f21':'#14111d'
    const dz=late?148:97
    const near=[foot(32),foot(621),foot(621,dz*1.4),foot(32,dz*.58)]
    poly(near,linear(x,y-46,x,y+58,dark+'00',dark+'88',dark+'e3'))
    for(let j=0;j<36;j++) {
      const d=rand(46,485),z=rand(3,dz),w=rand(6,53)
      const a=foot(d,z),b=foot(d+w,z*(1+w/271))
      const rim=alpha(shine,rand(.045,.27))
      const c=pick([rim,'#0c0a167a','#09081384','#2e282874'])
      poly([a,b,plus(b,4,-rand(1,14)),plus(a,3,-rand(1,10))],c)
      if(j%2)line(a,b,rim,rand(.53,2.3))
      if(j%4===0)line(a,foot(d+3),dark+'cc',rand(1,4))
    }
    line(foot(53),foot(532),dark+'ef',7)
    line(foot(73,4),foot(552,4),shine+'a6',1.62)
    // Ripped asphalt, exposed rods and reflected shop light.
    for(let i=0;i<87;i++) {
      const d=rand(58,460),s=.28+d/420
      const p=foot(d,rand(-10,26)*s)
      const a=plus(p,side*rand(4,37)*s,signed(4)), b=plus(a,signed(19)*s,-rand(3,38)*s)
      const c=pick(['#15131ac6','#110d17d9','#271a20ae',dark+'ac'])
      poly([p,a,b,plus(p,signed(6),-rand(1,20)*s)],c)
      if(i%3===0)trace([p,plus(p,4,-5),b],alpha(shine,rand(.14,.66)),.82*s)
      if(i%4===0)line(a,plus(a,signed(9),-rand(13,99)),c,rand(.37,2.2))
      for(let j=0;j<3;j++)chip(...jitter(p,12,11),rand(.35,2.9)*s,shine+'8e',.63)
    }
    for(let i=0;i<9;i++) {
      const d=rand(44,193)
      const a=foot(d,rand(-3,37))
      const c=alpha(left?'#f2ae59':'#ff974a',rand(.15,.53))
      line(a,plus(a,signed(5),-rand(4,31)),c,rand(1,11))
    }
  }
  if(late) {
    for(let i=0;i<113;i++) {
      const p=[x+signed(261),y+rand(18,67)]
      const shade=pick(['#15121ba3','#24181ea6','#493427a8','#100e17aa'])
      mass(...p,rand(2,27),rand(2,14),shade,.81,9)
      line(p,plus(p,signed(9),-rand(3,79)),shade,rand(.5,2.35))
    }
    const sign=[x+105,y+40]
    for(const d of [1,-1]) {
      for(let i=0;i<21;i++){
        const p=[x+d*rand(54,206),y+rand(27,49)]
        const c=pick(['#ff894a99','#e59c4daa','#f9cc8e6a','#8b733a89'])
        line(p,plus(p,signed(5),rand(-19,6)),c,rand(.5,6.8))
        spray(p,11,21,22,[c,'#ffe5c4a9','#1011169a'],.7)
      }
    }
    glow(...sign,86,48,['#f5be6866','#ff852129','#ff461800'],'screen')
  }
}

function traffic(k) {
  const x=k.cx,y=k.cy
  if(k.n>=8)curbs(k)
  seed(742)
  if(k.early) {
    if(k.n<2)van(x-138,y+37,.64)
    else wreck(x-157,y+37,.33,false,false,-.05)
    wreck(x+148,y+34,.33,true,false)
    const close=k.n>1
    if(!close)wreck(x-492,y+125,.91,false,true,.09)
    wreck(x+535,y+94,.68,true,false,.05)
    if(close){
      const end=[x-74,y-18]
      for(const [w,shade] of [[29,'#b717135e'],[14,'#ef3b18c2'],[4,'#ffb24bd8']]) {
        line([x-570,y-132],end,shade,w)
      }
      poly([[x+70,y+10],[x+561,y+84],[x+621,y+242],[x+393,y+178]],
        linear(x+222,0,x+470,0,'#24243a42','#1e1d33df','#242441e6'))
      for(let j=0;j<18;j++){
        const q=rand(-22,18)
        const a=[x-69,y-32+q*.6]
        line(a,[x-640,y-116+q],pick(['#f444153d','#ffae3294','#412140ad']),rand(1,6))
      }
      passingCab(k)
      glow(x-396,y+36,282,68,['#ff732c4b','#ff441739','#ff4c1a00'],'screen')
      glow(x,y+300,383,328,['#ffce89a4','#ffb8745e','#ffb14100'],'screen')
      glow(x+382,y+44,258,202,['#101221f8','#141222c0','#0e0f1c00'])
      line([x+50,y+8],[1040,y+172],'#e3db5578',3.2)
      for(let i=0;i<280;i++) {
        const a=[x+signed(261),y+rand(36,281)]
        const b=between(a,[x,y],rand(.01,.71))
        line(a,b,pick(['#230e14a1','#fff4ad58','#53342640','#ffe8a570']),rand(.14,.97))
      }
    } else {
      glow(x-243,y+104,214,161,['#97663784','#c0632328','#c7612900'],'screen')
      glow(x+297,y+18,383,174,['#0d0a16e3','#150c1b9b','#16081500'])
    }
  } else if(k.n<16) {
    if(k.n<14)van(x-(k.negative?175:152),y+(k.negative?38:49),k.negative?1.19:.65)
    wreck(x-550,y+122,.80,false,true,-.21,k.n>=8)
    wreck(x+622,y+78,.73,true,false,.09,k.n>=9)
    glow(x+435,y+23,264,183,['#100c19ef','#15121aa7','#1a142200'])
    glow(x-376,y+26,202,122,['#ff862944','#dc36250a','#ae222600'],'screen')
    if(k.negative) {
      glow(x-449,y-130,225,147,['#ffeb7ac2','#ffb32972','#fe452300'],'lighter')
      wreck(x-558,y+57,.99,false,true,.13)
      glow(x-360,y-91,173,110,['#ffa314a5','#ec49171f','#ec440000'],'lighter')
    }
    seed(415+k.n)
    for(let i=0;i<319;i++){
      const a=[x-365+signed(168),y+signed(91)], b=plus(a,rand(1,10),signed(6))
      line(a,b,pick(['#fd9630da','#ffcf78c7','#fff4ceaa','#ff4c1da1']),rand(.25,1.9))
      if(i%8===0)chip(...a,rand(.2,4),'#ff85145a')
    }
  }
  if(k.n>=8) {
    glow(x+10,y-3,274,104,['#f5973948','#a9512615','#ff561600'],'screen')
    if(k.n<14) {
      seed(29+k.n)
      glow(x-96,y-9,70,40,['#b8f3e875','#e79a4900'],'screen')
      const h=y+23
      const edge=[[x+75,h-1],[x+106,h-13],[x+121,h-33],[x+143,h-28],[x+169,h-2],[x+166,h+17],[x+105,h+13]]
      poly(edge,'#12131bea')
      poly([edge[1],edge[2],edge[3],plus(edge[3],17,18)],'#53667691')
      trace([edge[0],edge[1],edge[2]],'#def4d6c2',2.3)
      for(let i=0;i<17;i++) {
        const a=between(edge[1],edge[2],rand())
        const c=pick(['#d2ffdfb5','#7bd6d892','#ffdc77b5','#211c27cf'])
        trace([jitter(a,8),plus(a,signed(7),5),plus(a,rand(5,22),rand(6,22))],c,rand(.54,2.63))
      }
      glow(x+104,h-9,59,28,['#ffe8aa98','#ff96442e','#feba6700'],'screen')
      for(let i=0;i<17;i++) {
        const d=pick([-1,1]),s=rand(1,12)
        const a=[x+d*rand(92,264),y+rand(12,92)]
        const b=plus(a,s*.67,-s*1.96)
        mass(a[0],a[1]+5,s*1.6,s*.4,'#160d18b0',.69,8)
        mass(...b,s,s*1.27,'#1b1621e3',.43,8)
        chip(b[0]-d*s*.58,b[1]-s*.82,s*.66,'#ce8045cf',.69)
      }
    }
  }
}

function roadside(k) {
  if(k.n<16)return
  const x=k.cx,y=k.cy
  seed(710)
  for(const side of [-1,1]) {
    g.save()
    // One car has rolled onto its side. Draw the split windscreens, then cut
    // them up into long facets with a few bits of reflected street light.
    g.translate(x+side*303,y+67);g.scale(side,1)
    const left=side<0
    const outline=left?[[0,-13],[21,-47],[89,-81],[186,-94],[244,-38],[236,36],[92,38]]:
      [[0,-89],[11,-130],[47,-155],[71,-153],[92,-112],[198,-132],[275,-69],
        [272,46],[177,18],[80,12],[36,-13]]
    const palette=left?['#304337','#516046','#16201f','#1c2420','#608456','#77865c']:
      ['#151521','#514e63','#38354c','#191825','#181624','#3f3e4e','#7f8798']
    const light=left?'#c1ff9e':'#cfebff'
    dot(137,1,147,33,'#0b0814dd')
    poly(outline,'#1d1e26',light+'45',2)
    g.save();path(outline,true);g.clip()
    for(let j=0;j<87;j++) {
      const p=[rand(0,256),rand(-165,43)]
      const b=plus(p,signed(96),signed(33))
      poly([p,b,plus(p,signed(36),signed(45))],pick(palette)+'bd')
      line(p,b,pick([light+'47',light+'34','#120f1ec4']),rand(.4,2.33))
    }
    // Hatch the folded metal along its edge; leave the hollow underside dark.
    for(let i=0;i<39;i++) {
      const j=floor(rand(0,outline.length-1))
      const p=between(outline[j],outline[j+1],rand())
      const q=plus(p,signed(19),rand(4,52))
      for(let t=0;t<6;t++)line(jitter(p,6),jitter(q,9,3),light+'65',rand(.2,1.47))
    }
    if(left) {
      poly([[20,-37],[103,-84],[138,-67],[105,9],[66,-8]],'#21212db3',light+'5a',2.1)
      trace([[148,-84],[119,-61],[104,-18],[18,-31],[3,-14]],light+'7a',1.51)
      scratchRing([71,-20],36,24,.44,'#aec69568',5,1)
    }
    g.restore()
    if(!left) {
      poly([[14,-114],[63,-139],[76,-111],[57,-85],[17,-79]],'#5a5968ad',light+'66',1.2)
      trace([[62,-138],[67,-81],[135,-82],[248,-119]],light+'84',1.77)
      line([77,-121],[84,-48],'#14131d',9)
      for(let j=0;j<22;j++)line([20,-93+j*.96],[66,-107+j*1.4],light+'53',rand(.26,1.45))
    }
    for(let j=0;j<7;j++)trace(outline.map(a=>jitter(a,5)),j>2?'#080a1294':light+'50',rand(.35,1.17))
    for(let j=0;j<54;j++) {
      const p=between(outline[j%5],outline[j%5+1],rand())
      const b=plus(p,signed(17),rand(4,36))
      const c=pick([light+'af',light+'53','#10141dd1','#48605ac2'])
      trace(jagged(p,b,5,4),c,rand(.77,3.42))
      spray(p,12,10,23,[c,'#afbfce90','#141419a3'],.89)
    }
    if(!left){
      poly([[94,-44],[180,-60],[167,-19],[130,8],[77,-1]],'#adabba63')
      trace([[87,-11],[161,17],[126,-31],[206,-32]],'#ccdbefad',1.69)
      brush([102,-55],[110,-17],[144,-19],[132,12],17,'#c0c1bc41',22,.97)
    }
    g.restore()
    for(let j=0;j<54;j++){
      const a=[x+side*rand(316,521),y+rand(22,101)]
      const b=plus(a,-side*rand(2,67),rand(-13,17))
      const c=pick(['#17131b','#191622','#31303a','#4b4952','#171220'])
      poly([a,plus(a,signed(11),-rand(1,30)),b],c)
      line(a,b,pick(['#68838c7a','#becce454','#463840ca']),rand(.21,2.11))
    }
    glow(x+side*475,y+41,236,169,['#0a0a1745','#15111b41','#0b071000'])
    glow(x+side*382,y+30,113,76,[left?'#bbf26938':'#9feaf720','#82bdf400'],'screen')
  }
}

function rupture(k) {
  if(k.n<10)return
  const n=k.n, x=k.cx-6, y=k.cy+129
  const w=[95,162,279,382,496,608,693][min(n-10,6)]
  const h=[21,34,46,54,64,68,72][min(n-10,6)]
  seed(115)
  const contour=[]
  for(let i=0;i<153;i++) {
    const a=i*TAU/153, r=1+signed(.056)
    contour.push([x+w*r*cos(a),y+h*(sin(a)>0?1.96:1)*r*sin(a)+signed(5)])
  }
  if(n<18) {
    g.save();g.translate(x,y);g.scale(1.09,1.24);g.translate(-x,-y)
    if(n>=16)g.globalAlpha=n===16?.66:.23
    poly(contour,'#88eb455c','#46a74a47',7)
    for(let i=0;i<168;i++){
      const p=pick(contour)
      chip(...p,rand(.4,8),pick(['#a5eb68af','#b7d37691','#133630ad','#acffc587']),rand(.5,1.8))
      if(i%3===0)mass(...jitter(p,13,6),rand(2,27),rand(4,14),pick(['#85d84c62','#160f1fb7','#c4ebc096','#277a464d']),.81,12)
    }
    g.restore()
  }
  g.save();path(contour,true);g.clip()
  g.fillStyle=linear(x-w,0,x+w,0,'#4c5451','#a4a59b','#eadcca','#989a92','#414048')
  g.fillRect(-250,y-h-30,1440,390)
  const tint=n<14?['#c0d1b8','#596353','#afb592','#dadbd0','#24262d','#a2aa8e']:
    ['#eae0d2','#dadacf','#f9f6ee','#696669','#b9b7b3','#524e56','#e5e3ed','#989898']
  // Irregular courses of paving, opening along the fracture front.
  let rowTop=[]
  for(let j=0;j<13;j++) {
    const row=[]
    for(let i=0;i<24;i++){
      const z=(i-11.5)*56+signed(21)
      row.push([x+z*(.89+j*.046),y-113+j*(13+j*.74)+signed(8)+abs(z)*.056])
    }
    if(j) for(let i=1;i<24;i++) {
      const a=rowTop[i-1],b=rowTop[i],c=row[i],d=row[i-1]
      poly([a,b,c,d],pick(tint),'#28262a9b',rand(.4,2))
      poly([a,between(b,c,rand(.1,.92)),d],pick(tint)+'99')
      trace([b,a,between(a,d,.54)],rand()>.6?'#fffceeaa':'#211f2ab3',rand(.35,2.1))
    }
    rowTop=row
  }
  g.fillStyle=linear(x-475,0,x+475,0,'#16131e72','#110c151b','#17131900','#1a152122','#0c0a178a')
  g.fillRect(-160,y-98,1320,222)
  glow(x,y+47,353,142,['#ffffff88','#fffdf53f','#ffece000'],'screen')
  for(let i=0;i<38;i++) {
    const p=[x+signed(475),rand(y-75,575)]
    const b=plus(p,signed(74),signed(41))
    const c=pick(['#16131acf','#2c262cbb','#ffffffa6','#12101889'])
    trace([p,b,plus(p,signed(74),signed(26)),jitter(p,6)],c,rand(.37,1.43))
    for(let j=0;j<9;j++) {
      const q=plus(p,j*1.37,-j*.26)
      line(q,plus(q,-8,9),c,.53)
    }
  }
  for(let i=0;i<590;i++) {
    const a=[rand(-80,1050),rand(y-86,580)]
    const end=between(a,[x,y-109],rand(-.13,.22))
    const color=pick(['#29232e89','#f5ebebd0','#242032c4','#68616d8b'])
    trace(jagged(a,end,rand(.5,6),4),color,rand(.18,1.35))
    if (i%3===0) chip(...a,rand(.8,6),color,.6)
  }
  for(let i=0;i<32;i++) {
    const a=rand(0,TAU),to=[x+cos(a)*rand(85,540),y+sin(a)*rand(10,160)]
    const pts=jagged([x,y-17],to,14,11)
    trace(pts,'#150f1dca',rand(.34,1.47))
    trace(pts.map(v=>jitter(v,2.5)),'#ede9e0a3',.64)
  }
  // Scuffed graphite and short white gouache marks across the paving courses.
  seed(655)
  for(let i=0;i<115;i++) {
    const p=[x+signed(506),rand(y-81,572)], q=plus(p,rand(7,98),signed(21))
    const c=pick(['#ffffffb0','#26252c48','#fffef296','#0f10193b'])
    poly([p,plus(p,rand(5,42),signed(13)),q],c)
    for(let j=0;j<5;j++)line(jitter(p,18,4),jitter(q,9,5),c,rand(.35,1.83))
  }
  if(n<16) {
    for(let j=0;j<205;j++) {
      const p=pick(contour),q=between(p,[x,y],rand(.01,.63))
      const c=pick(['#08090e68','#97e34579','#cfff879a','#b3dfa344','#1c352467'])
      mass(...jitter(p,14,7),rand(5,34),rand(2,14),c,.81)
      trace(jagged(p,q,9),c,rand(.51,3.58))
      spray(p,22,11,25,[c,'#8eff7e72','#1419207e'],1.32)
    }
    glow(x,y-8,168,54,['#ffffffc4','#fffee783','#c8ff9900'],'screen')
  }
  g.restore()
}

function environment(k) {
  g.save()
  g.translate(480,270); g.rotate(k.roll); g.translate(-480,-270)
  sky(k)
  buildings(k)
  asphalt(k)
  traffic(k)
  rupture(k)
  roadside(k)
  // Golden vapour caught in the gap between the blocks.
  const a=k.stop
  if(k.negative)glow(k.sx,k.sy,327,369,['#ffe294ce','#ff851963','#ec512500'],'screen')
  if(k.n===6) {
    g.save()
    g.globalCompositeOperation='screen'
    dot(k.sx-12,k.sy+3,181,175,'#ff8c215f')
    dot(k.sx-15,k.sy+1,171,163,'#ff782d3e')
    glow(206,337,164,152,['#ffcf3572','#ee48264b','#ed432600'],'screen')
    glow(k.cx,520,479,66,['#fffbc9eb','#ffe573d3','#ff7d0900'],'lighter')
    glow(30,356,178,46,['#ffef5dec','#ffd05b99','#ff760600'],'lighter')
    g.restore()
  }
  if(k.n>=8) {
    glow(k.sx+9,k.sy+15,112,151,['#ff5318b1','#fe2d1152','#84201200'])
    glow(k.cx+25,k.cy-93,124,168,['#ffb76287','#ff742824','#f83a1500'],'lighter')
    glow(k.sx,0,191,184,['#ffad2176','#f5a13049','#e8801700'],'screen')
  }
  if(k.n>=16) {
    const rise=clamp((k.n-18)/5)
    // A wide amber field with a faint iris rim, separate from the pinpoint
    // of sun that burns through the shoulder in actor space.
    const light=k.sx+26
    glow(light,k.sy-88,346,298,[alpha('#ff9a21',.48+.24*rise),'#eb58145e','#f6811600'])
    g.save()
    g.globalCompositeOperation='screen'
    dot(light,k.sy-151,264,273,alpha('#ff7213',.038+.087*rise))
    dot(light,k.sy-150,279,283,alpha('#ff8512',.033+.047*rise))
    g.restore()
    // Foreground rubble obscures the strip of sky at street level.
    seed(275)
    const x=k.cx,y=k.cy
    glow(x,y+8,151,97,['#1f1620ee','#4025247b','#642e1900'])
    for(let i=0;i<52;i++) {
      const p=[x+signed(105),y+rand(-15,36)]
      const c=pick(['#1a101aed','#2a2225d3','#2916187d','#6f482a79'])
      mass(...p,rand(4,23),rand(2,17),c,.81,9)
      line(p,plus(p,signed(9),-rand(14,57)),c,rand(.6,2.9))
      spray(p,17,9,27,[c,'#d7964182','#e6925d6a'],.81)
    }
  }
  glow(k.sx,k.sy,215,241,[alpha('#ffaf54',a*.51),alpha('#d6541b',a*.31),'#fa3e1600'],'screen')
  glow(k.sx,k.sy,93,99,[alpha('#ffffc2',a*.64),alpha('#ffc13e',a*.25),'#ff7e0100'],'lighter')
  glow(k.sx,k.sy,39,41,[alpha('#fffbea',a),alpha('#ffce70',a*.54),'#ffa32d00'],'lighter')
  seed(k.n+1264)
  for(let j=0;j<140;j++){
    const p=[k.sx+signed(288),k.sy+signed(229)]
    line(p,plus(p,rand(-1,5),rand(-7,1)),pick(['#ffdf9acb','#ffd07787','#fff3c26a','#170e2373']),rand(.18,1.12))
  }
  g.restore()
}
