// The only texture inputs are this frame's freshly drawn paths and a noise
// lattice made from a seed below. The paper pass operates in screen space.
const vertex = `#version 300 es
void main() {
  gl_Position=vec4(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0,0.,1.);
}`
const fragment = `#version 300 es
precision highp float;
uniform sampler2D paint;
uniform sampler2D paper;
uniform vec2 size;
uniform vec2 focus;
uniform vec4 key;
out vec4 pixel;
const vec2 stage=vec2(960.,540.);
vec4 noiseAt(vec2 p) { return texture(paper,p/256.)-.5; }
vec3 readInk(vec2 p) { return texture(paint,p).rgb; }
float value(vec3 c) { return dot(c,vec3(.23,.68,.09)); }

void main() {
  vec2 uv=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
  vec2 p=uv*stage;
  vec2 away=p-focus;
  float radial=length(away/vec2(477.,342.));
  float wall=smoothstep(106.,352.,abs(away.x));
  float actor=1.-smoothstep(.8,1.55,length(away/vec2(118.,217.)));
  float flash=1.-step(1.,abs(key.x-6.5));
  float lineArt=step(23.5,key.x)+flash+1.-step(1.,abs(key.x-4.5));
  float intro=1.-step(2.,key.x);

  // Deckled edges, coarse pigment and fine, slanting fibres. Anchoring the
  // long fibres separately keeps the city legible behind the moving grain.
  vec2 tooth=vec2(p.x+.74*p.y,p.y-.37*p.x);
  vec4 cloud=noiseAt(p/36.+17.);
  vec4 stain=noiseAt(tooth/10.2);
  vec4 fibre=noiseAt(tooth*vec2(.17,1.17)+floor(key.x*.5)*.013);
  vec4 fleck=noiseAt(p*.89+vec2(key.x*.14,0.));
  vec4 salt=noiseAt(gl_FragCoord.xy+key.x*vec2(33.,7.));
  float breakup=(.63+wall*.12-actor*.27)*(1.-.41*lineArt)*(1.-.28*intro);
  vec2 ripple=stain.xy*2.35+cloud.yz*2.8+fibre.xz*1.55+fleck.zx*1.19+salt.rg*.32;
  // The damaged edges of dry paper read at several scales. Keep the
  // registration close over the face of a stroke and loosen it in the wash.
  float ground=smoothstep(372.,491.,p.y);
  float broken=(.21+wall*.53+ground*.32)*(1.-actor*.72);
  ripple+=broken*(stain.zw*2.1+fibre.yx*1.25+cloud.xy*4.6);
  vec2 at=uv+ripple*breakup/stage;
  vec3 core=readInk(at);

  // Pull dry paint along rays towards the vanishing point. Keep the pen
  // register sharp at the figure even during the two fast camera moves.
  float rush=key.z*(1.-.94*actor)*(1.+ground*.22+flash*.35);
  vec2 velocity=away/stage*(.0015+.072*rush)*(.62+radial*.71);
  velocity*=1.+.36*fleck.w+.11*stain.x;
  vec2 slip=away/stage*key.w*(.002+.010*radial);
  vec3 wash=core*2.;
  vec2 dx=vec2(.76,0.)/stage,dy=vec2(0.,.76)/stage;
  wash+=readInk(at+velocity*.15+dx);
  wash+=readInk(at-velocity*.10-dx);
  wash+=readInk(at+velocity*.30+dy);
  wash+=readInk(at-velocity*.21-dy);
  wash+=readInk(at+velocity*.42+dx-dy);
  wash+=readInk(at-velocity*.34-dx+dy);
  wash+=readInk(at+velocity*.63);
  wash+=readInk(at-velocity*.51);
  wash*=.1;
  float bleed=clamp(.25+wall*.46+rush*.94-actor*.20,.05,.98);
  vec3 c=mix(core,wash,bleed);
  vec3 hot=readInk(at+slip);
  vec3 cool=readInk(at-slip);
  c.r=mix(c.r,hot.r,.41);
  c.b=mix(c.b,cool.b,.54);
  c.g=mix(c.g,readInk(at+slip*.22).g,.28);

  // Ink pools at the sides of strokes. Find these edges from the drawing,
  // not from a precomputed outline or an imported map.
  float side=abs(value(hot)-value(cool))+abs(value(core)-value(wash));
  c-=max(vec3(0.),wash-core)*(.16+fibre.x*.26);
  float l=value(c);
  float mid=smoothstep(.025,.29,l)*(1.-smoothstep(.75,1.,l));
  float mottling=cloud.r*.38+stain.z*.30+fibre.y*.23+fleck.x*.16;
  float scratches=smoothstep(.23,.48,fibre.w+stain.w*.42)*.082;
  c+=mid*(mottling*vec3(.22,.182,.15)+scratches*.8);
  c+=mid*vec3(.052*cloud.z,.044*stain.r,.05*fibre.x);
  c+=side*(fleck.y*.28+fibre.z*.17);
  float exposed=smoothstep(.05,.25,side)*(1.-lineArt*.44);
  c+=exposed*vec3(.048,.039,.024)*clamp(fleck.y+stain.z+.2,0.,1.);
  c+=mid*broken*vec3(.038,.044,.02)*cloud.w;
  // Fine angled screen-print dots become continuous tones at a distance.
  vec2 screen=mat2(.83,.56,-.56,.83)*p*.57;
  float dots=smoothstep(.20,.36,length(fract(screen)-.5))-.71;
  c+=.042*dots*mid*clamp(size.x/2300.,.26,1.);
  float vignette=clamp(1.025-.22*pow(length((uv-.5)*vec2(1.9,1.4)),1.68)-wall*.09,.56,1.0);
  c*=vignette;
  float sat=.99+.06*key.y;
  c=mix(vec3(value(c)),c,sat);
  c=(c-.11)*1.05+.11;
  c+=vec3(.005,.008,-.003)*smoothstep(.01,.12,l)*(1.-smoothstep(.22,.56,l));
  c+=vec3(.013,.011,.014)*(1.-smoothstep(.005,.17,l));
  c+=salt.w*(.011+.016*mid)+fleck.x*(.014+.019*mid);
  pixel=vec4(clamp(c,0.,1.),1.);
}`

function printPass(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl) {
    const ctx=canvas.getContext('2d',{alpha:false})
    return {draw:k=>illustrate(ctx,k),effect:false}
  }
  const source=document.createElement('canvas')
  const ctx=source.getContext('2d',{alpha:false})
  const pipeline=gl.createProgram()
  for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const s=gl.createShader(kind)
    gl.shaderSource(s,code);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(pipeline,s)
    gl.deleteShader(s)
  }
  gl.linkProgram(pipeline)
  if(!gl.getProgramParameter(pipeline,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pipeline))
  gl.useProgram(pipeline)
  const uniform=name=>gl.getUniformLocation(pipeline,name)
  const size=uniform('size'),key=uniform('key'),focus=uniform('focus')
  const make=(unit,name,edge)=>{
    const t=gl.createTexture()
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(gl.TEXTURE_2D,t)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,edge)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,edge)
    gl.uniform1i(uniform(name),unit)
  }
  make(1,'paper',gl.REPEAT)
  seed(78)
  const fibres=new Uint8Array(256*256*4)
  for(let i=0;i<fibres.length;i++)fibres[i]=rand(0,256)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,fibres)
  make(0,'paint',gl.CLAMP_TO_EDGE)
  function draw(k) {
    if(source.width!==canvas.width||source.height!==canvas.height) {
      source.width=canvas.width;source.height=canvas.height
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(size,canvas.width,canvas.height)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,canvas.width,canvas.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    }
    const bones=illustrate(ctx,k)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source)
    gl.uniform2f(focus,480+(k.ax-480)*rig.zoom,270+(k.ay-k.s*175-270)*rig.zoom)
    gl.uniform4f(key,k.n,k.stop,k.smear,k.split)
    gl.drawArrays(gl.TRIANGLES,0,3)
    return bones
  }
  return {draw,effect:true}
}
