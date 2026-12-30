import { createRenderer } from "hazeglow";

const vertex = `
  attribute vec3 position, normal;
  uniform mat3 turn;
  uniform vec2 fit;
  varying vec3 N, P, L;
  varying float bevel;
  void main(){
    L=position; bevel=length(normal.xy);
    P=turn*position;
    N=turn*normal;
    float w=1.0-P.z/13.0;
    gl_Position=vec4(P.xy*fit,-P.z*.15,w);
  }`;
const fragment = `
  precision highp float;
  varying vec3 N, P, L;
  varying float bevel;
  uniform float rim, rear, clarity;
  uniform float light, refraction;
  uniform sampler2D backdrop;
  uniform vec2 resolution, coverage;
  // A studio of softboxes, flags and two pin lights. Values are linear.
  float bell(float x){return exp(-x*x);}
  vec3 studio(vec3 d){
    float x=d.x, y=d.y, z=d.z;
    float h=y+0.39*x-0.07*z+0.085*sin(6.0*x+light)+0.075*sin(light);
    vec3 c=vec3(.009,.014,.027);
    c+=vec3(.31,.38,.52)*bell((h-.45)*4.0);
    c+=vec3(.94,1.03,1.32)*bell((h-.19)*9.8)*smoothstep(.06,.16,h);
    c+=vec3(2.5,2.6,2.7)*bell((h-.14)*43.);
    c+=vec3(.11,.16,.25)*bell((h+.33)*5.4);
    c+=vec3(1.02,1.08,1.14)*bell((h+.21)*14.)*smoothstep(.13,.21,-h);
    c+=vec3(4.1,4.4,4.6)*bell((h+.46)*42.);
    c+=vec3(.085,.11,.17)*bell((h+.93)*8.);
    float k=x-.31*y+.11*z+.14*sin(light*.7);
    c*=1.-.88*bell((k+.24)*10.);
    c+=vec3(2.9,3.,3.2)*bell((k+.46)*22.);
    c+=vec3(.82,.88,1.)*bell((k-.48)*13.);
    c+=vec3(4.9,5.,5.1)*bell((k-.53)*65.);
    c*=1.-.87*bell((x+.14*y+.04)*11.);
    c+=vec3(.64,.54,.86)*bell((x-.86)*19.);
    c+=vec3(.44,.7,1.)*bell((x+.83)*19.);
    c+=vec3(3.5)*bell((y-.91)*38.)+vec3(2.)*bell((y+.72)*36.);
    return c;
  }
  vec3 film(vec3 x){
    return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.45455));
  }
  void main(){
    vec3 v=normalize(vec3(0.,0.,13.)-P);
    vec3 n=normalize(N);
    float b=smoothstep(.03,.82,bevel);
    float back=rear;
    if(back>.5) n=-n;
    n=normalize(n+abs(n.z)*vec3(.013*sin(2.6*L.x+L.y),.042*sin(2.2*L.x-1.3*L.y)+.03*L.y,0.));
    float grazing=1.-clamp(dot(n,v),0.,1.);
    float fresnel=.044+.956*pow(grazing,5.);
    vec3 r=reflect(-v,n);
    vec3 transmit=refract(-v,n,.676);
    vec3 reflection=studio(r);
    vec3 prism=normalize(transmit+vec3(.15,.22,.05)*b);
    float caustic=dot(prism,vec3(.63,.78,.29))+.12*L.z+.04*sin(light);
    vec3 bands=.54+.46*cos(42.*caustic+vec3(0.,2.1,4.2));
    vec3 tint=vec3(.44,.66,.96);
    vec3 through=studio(prism)*vec3(.32,.63,.97)*(.11+.89*bands);
    vec3 c=reflection*(.6+.54*b)+b*(.56*through+.036*tint)+tint*.034;
    c+=b*bands*bell((caustic+.35)*11.)*1.1;
    float glint=smoothstep(.31,3.8,max(max(reflection.r,reflection.b),reflection.g));
    float opacity=mix(1.,.016,clarity)+clarity*(.42*glint+.19*bevel+.53*b+.47*fresnel);
    if(back>.5){
      c=mix(through+.025*tint,c,.44);
      opacity*=.14+.53*b;
    }
    if(rim>.5){
      c=reflection*vec3(.83,.89,.99)+.08*tint;
      opacity=mix(.96,.68,back);
    }
    float flare=bell((r.x+.37*r.y+.18*sin(light)-.1)*23.)+bell((r.y-.54*r.x+.28*cos(light)) * 19.);
    c+=vec3(.73,.9,1.)*flare*.78;
    opacity+=flare*(.17+.23*b);
    float a=clamp(opacity,0.,1.);
    vec3 color=film(c);
    if(refraction>0. && back<.5){
      // The centered logo covers only a portion of the 16:9 gradient.
      vec2 local=gl_FragCoord.xy/resolution-.5;
      vec2 bend=(transmit.xy+v.xy)*vec2(1.,1.6);
      vec2 uv=.5+coverage*(local*(1.-.15*refraction)
                          +bend*(.19+.22*b)*refraction);
      vec3 lens=texture2D(backdrop,uv).rgb;
      float shine=clamp(.14+.72*glint+.56*flare+.36*fresnel+.16*rim,0.,1.);
      float strength=min(refraction,1.)*clarity;
      color=mix(color,mix(lens,color,shine),strength);
      a=mix(a,1.,strength);
    }
    gl_FragColor=vec4(color*a,a);
  }`;

// Export a static GLB with transforms applied, packed positions/normals and
// indexed triangles. Material slot 0 is glass, slot 1 is the optional rim.
function readModel(buffer) {
  const header = new DataView(buffer);
  if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2)
    throw new Error("Expected a GLB 2.0 logo");
  const len = header.getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, len)));
  function get(i, components) {
    const a = gltf.accessors[i];
    const view = gltf.bufferViews[a?.bufferView];
    const Type = components === 3
      ? a?.componentType === 5126 && Float32Array
      : { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array }[a?.componentType];
    if (!view || !Type || a.sparse || (view.byteStride && view.byteStride !== components * Type.BYTES_PER_ELEMENT))
      throw new Error("Export packed, uncompressed positions, normals and indices");
    const offset = 28 + len + (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return new Type(buffer, offset, a.count * components);
  }
  const pos = [], normals = [], groups = [[], []];
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const mesh of gltf.meshes) {
    for (const part of mesh.primitives) {
      if ((part.mode ?? 4) !== 4) throw new Error("Expected triangles");
      const base = pos.length / 3;
      for (const value of get(part.attributes.POSITION, 3)) {
        const axis = pos.length % 3;
        min[axis] = Math.min(min[axis], value);
        max[axis] = Math.max(max[axis], value);
        pos.push(value);
      }
      for (const value of get(part.attributes.NORMAL, 3)) normals.push(value);
      const group = groups[part.material === 1 ? 1 : 0];
      for (const i of get(part.indices, 1)) group.push(i + base);
    }
  }
  // Fit replacements into the same space as the original mark.
  const center = min.map((v, i) => (v + max[i]) / 2);
  const scale = Math.min(8 / (max[0] - min[0]), 4 / (max[1] - min[1]), 4 / (max[2] - min[2]));
  for (let i = 0; i < pos.length; i++) pos[i] = (pos[i] - center[i % 3]) * scale;
  return { pos, normals, groups };
}

export function mountJPGlass(canvas,model,options={}){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true});
  if(!gl) return null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const follow=options.follow||canvas;
  const listeners=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:listeners.signal});
  let program,buffers,counts,loc,raf=0,visible=true,lost=false,destroyed=false;
  // Render the same color field without the CRT overlay or fine grain.
  const source=document.createElement("canvas");
  let gradient=options.gradient && options.refraction>0
    ? {...options.gradient, grain:0, effect:"none"} : null;
  const renderer=gradient && createRenderer(source);
  let texture, ready=false, sampled=-1, time=0;
  renderer?.resize(320,180);
  renderer?.ready.then(ok=>{if(!destroyed && ok){ready=true;request();}});
  let clarity=options.transparency??.82;
  let auto=options.auto??!reduce.matches, clock=0, last=0, drag=null;
  let px=0,py=0,yaw=0,pitch=0,tx=0,ty=0,spin=0;
  const mesh=readModel(model);
  const Index = mesh.pos.length / 3 > 65536 ? Uint32Array : Uint16Array;
  const indexType = Index === Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  function init(){
    if (Index === Uint32Array && !gl.getExtension('OES_element_index_uint'))
      throw new Error("This device requires a smaller logo mesh");
    program=gl.createProgram(); buffers=[];
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    loc=Object.fromEntries(['fit','turn','rim','rear','clarity','light','resolution','coverage','refraction'].map(k=>[k,gl.getUniformLocation(program,k)]));
    texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    sampled=-1;
    function buffer(t,a){
      const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(t,b);gl.bufferData(t,a,gl.STATIC_DRAW);
    }
    for(const [key,arr] of [['position',mesh.pos],['normal',mesh.normals]]){
      buffer(gl.ARRAY_BUFFER,new Float32Array(arr));
      const i=gl.getAttribLocation(program,key);
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0);
    }
    counts=mesh.groups.map(g=>g.length);
    buffer(gl.ELEMENT_ARRAY_BUFFER,new Index(mesh.groups.flat()));
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  function request(){
    if(!raf&&!lost&&visible&&!destroyed&&!document.hidden) raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(lost||!visible||destroyed||document.hidden){last=0;return;}
    const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;
    if(auto&&!drag) clock+=dt;
    const smooth=1-Math.exp(-dt*(drag?17:7));
    yaw+=(tx+px-yaw)*smooth;
    pitch+=(ty+py-pitch)*smooth;
    if(spin>0){
      const elapsed=Math.min(spin,dt),s=spin/1.65,t=(spin-elapsed)/1.65;
      yaw+=Math.PI*(Math.cos(t*Math.PI)-Math.cos(s*Math.PI));
      tx+=Math.PI*(Math.cos(t*Math.PI)-Math.cos(s*Math.PI));
      spin-=elapsed;
    }
    const ax=pitch-.095+.115*Math.sin(clock*.78), ay=yaw+.23*Math.sin(clock*.62-.37);
    const a=Math.sin(ax),b=Math.cos(ax),c=Math.sin(ay),d=Math.cos(ay);
    const w=canvas.width,h=canvas.height, fit=Math.min((options.scale||.207),h/w*.387);
    if(ready){
      if(!reduce.matches) time+=dt*gradient.speed;
      if(sampled<0 || time-sampled>=1/30){
        renderer.render(gradient,time);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        sampled=time;
      }
      const width=canvas.clientWidth/window.innerWidth;
      gl.uniform2f(loc.coverage,width,width*h/w*16/9);
      gl.uniform2f(loc.resolution,w,h);
      gl.uniform1f(loc.refraction,options.refraction);
    }
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(loc.turn,false,[d,0,-c,c*a,b,d*a,c*b,-a,d*b]);
    gl.uniform2f(loc.fit,fit,fit*w/h);
    gl.uniform1f(loc.light,clock*.52);
    gl.uniform1f(loc.clarity,clarity);
    for(const back of [1,0]){
      gl.cullFace(back?gl.FRONT:gl.BACK);
      gl.uniform1f(loc.rear,back);
      for(let i=0;i<2;i++){
        gl.uniform1f(loc.rim,i);
        gl.drawElements(gl.TRIANGLES,counts[i],indexType,i?counts[0]*Index.BYTES_PER_ELEMENT:0);
      }
    }
    if(auto||(ready&&!reduce.matches)||spin>0||Math.abs(tx+px-yaw)+Math.abs(ty+py-pitch)>.00005)request();
    else last=0;
  }
  function resize(){
    const ratio=Math.min(Math.max(1.6,devicePixelRatio||1),options.dpr||2,2600/Math.max(canvas.clientWidth,1));
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
    canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));request();
  }
  function reset(){px=py=ty=0;tx=Math.round(yaw/(Math.PI*2))*Math.PI*2;spin=0;request();}
  function setAuto(value){auto=!!value;request();}
  function rotate(){if(!spin){spin=1.65;request();}}
  init();
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;request();});io.observe(canvas);
  on(document,'visibilitychange',()=>{last=0;request();});
  on(reduce,'change',()=>{setAuto(!reduce.matches);if(reduce.matches)reset();});
  on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;});
  on(canvas,'webglcontextrestored',()=>{init();lost=false;request();});
  on(follow,'pointermove',e=>{
    const r=canvas.getBoundingClientRect();
    if(drag){
      if(drag.id!==e.pointerId)return;
      tx=drag.yaw+(e.clientX-drag.x)/r.width*7.3;
      ty=drag.pitch+(e.clientY-drag.y)/r.height*3.1;
    }else if(e.pointerType!=='touch'&&!reduce.matches){
      const clamp=x=>Math.max(-1,Math.min(1,x));
      px=.35*clamp((e.clientX-r.left)/r.width*2-1);
      py=.22*clamp((e.clientY-r.top)/r.height*2-1);
    }
    request();
  });
  on(follow,'pointerleave',()=>{if(!drag){px=py=0;request();}});
  on(canvas,'pointerdown',e=>{
    if(e.button!==0||drag)return;
    spin=px=py=0;tx=yaw;ty=pitch;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    canvas.setPointerCapture(e.pointerId);request();
  });
  on(canvas,'lostpointercapture',e=>{if(drag&&drag.id===e.pointerId){drag=null;reset();}});
  resize();
  return {setAuto,rotate,reset,
    setGradient(config){
      if(!renderer || !config) return;
      gradient={...config, grain:0, effect:"none"};
      sampled=-1;
      request();
    },
    setTransparency(value){clarity=Math.max(0,Math.min(1,value));request();},
    get transparency(){return clarity;}, get auto(){return auto;},destroy(){
    destroyed=true;listeners.abort();ro.disconnect();io.disconnect();cancelAnimationFrame(raf);
    renderer?.dispose();
    gl.deleteTexture(texture);
    for(const b of buffers)gl.deleteBuffer(b);gl.deleteProgram(program);
  }};
}
