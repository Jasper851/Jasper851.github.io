// Photo references and attribution in lake-credits.html.
// Stylized surface samples, in scene units. +y is up, +z faces the initial viewer.
function lakeSamples(){
  const {sin,cos,PI}=Math;
  // Write directly into GPU-ready storage instead of growing boxed JS arrays.
  let data=new Float32Array(640000*5),used=0;
  let reflection=new Float32Array(65536*5),mirrored=0;
  function grow(buffer,capacity){
    const next=new Float32Array(Math.max(buffer.length*2,capacity));
    next.set(buffer);
    return next;
  }
  let seed=851;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const noise=()=>rand()+rand()+rand()-1.5;
  const [far,leaf,stone,wall,tile,water,willow,shadow]=[0,1,2,3,4,5,6,7];
  function point(x,y,z,kind,light=rand()){
    if(used===data.length)data=grow(data,used+5);
    data[used++]=x;data[used++]=y;data[used++]=z;
    data[used++]=light;data[used++]=kind;
    // Compress the mirrored image into rippled bands. Only reflect the lake-facing shore.
    if(z< -95 || y<2 || kind===water || rand()>.24)return;
    const row=Math.round(y*.61/2.45);
    const dx=sin(row*7.3+x*.018)*(1+row*.1)+noise()*(2+row*.17);
    if(mirrored===reflection.length)reflection=grow(reflection,mirrored+5);
    reflection[mirrored++]=x+dx;reflection[mirrored++]=-row*2.45+noise()*.45;
    reflection[mirrored++]=z;reflection[mirrored++]=light*.8;reflection[mirrored++]=water;
  }
  function line(a,b,n,kind,width=.5){
    for(let i=0;i<n;i++){
      const t=rand();
      point(...a.map((v,k)=>v+(b[k]-v)*t+noise()*width),kind);
    }
  }

  // In the wide reference the tower is at 18.5% of frame width and the gate at 64%.
  // Crop to the main stretch of shore, leaving some space around both landmarks.
  function shoreline(x){return 10-26*sin((x+72)*.012)+7*sin(x*.034)}
  function terrain(){
    for(let i=0;i<8000;i++){
      const x=rand()*1020-510,z=shoreline(x)-rand()*215;
      const y=6+16*sin((shoreline(x)-z)*.015)+4*cos(x*.06);
      point(x,y+noise()*4,z,stone);
    }
    for(let i=0;i<460;i++){
      const x=rand()*1020-510,z=shoreline(x)+noise()*6,r=1+rand()*6;
      for(let n=0;n<28;n++){
        const t=rand()*2*PI,u=rand()*PI;
        point(x+r*cos(t)*sin(u),2+.83*r*cos(u),z+r*sin(t)*sin(u),stone);
      }
    }
    for(let i=0;i<2100;i++){
      const x=rand()*1020-510,z=shoreline(x)+6+rand()*383;
      line([x,0,z],[x+rand()*14,0,z],8,water,.64);
    }
  }

  // Measured on the close view: the eave span narrows only about 9% over 13 tiers.
  // A shared octagonal cross-section closes all eight faces, including the rear.
  function pagoda(cx,cz){
    const start=used;
    const pitch=10.55,first=74;
    for(let s=0;s<8;s++){
      const a=s*PI/4+.25;
      function face(u,r,y){
        const t=r*u*Math.tan(PI/8);
        return [cx+r*sin(a)+t*cos(a),y,cz+r*cos(a)-t*sin(a)];
      }
      for(let k=0;k<13;k++){
        const y=first+k*pitch,r=32-k*.24,core=r*.77,low=k?y-pitch+2:12;
        for(let i=0;i<(k?185:880);i++){
          const u=2*rand()-1;
          const [x,h,z]=face(u,core,low+rand()*(y-low));
          point(x,h,z,shadow,.2+.35*(1+cos(a-.65)));
        }
        for(const u of [-1,-.72,.72])line(face(u,core,low),face(u,core,y),21,wall);
        for(let j=0;j<22;j++){
          const u=j/11-1,tip=y+1.9*u**6;
          line(face(u,core,y+2.8),face(u,r,tip),6,tile,.23);
          if(j%2===0)line(face(u,core,y-2.9),face(u,r*.92,tip-.6),4,wall,.32);
          line(face(u,r,tip),face(u+.09,r,y+1.9*(u+.09)**6),3,wall,.22);
        }
      }
      const top=first+12*pitch;
      for(let j=0;j<24;j++){
        const u=j/12-1;
        for(let i=0;i<24;i++){
          const t=i/24;
          point(...face(u,29*(1-t)+.6,top+1.7*u**6*(1-t)+21*t**2),j===0?wall:tile);
        }
      }
    }
    line([cx,221,cz],[cx,229,cz],80,wall,1.5);
    // Avoid face-order bias when translucent samples overlap in the depth buffer.
    for(let i=used-5;i>start;i-=5){
      const j=start+5*Math.floor(rand()*((i-start)/5+1));
      for(let k=0;k<5;k++)[data[i+k],data[j+k]]=[data[j+k],data[i+k]];
    }
  }

  // Arched opening, flared tiled roof, lakeside steps and balustrades.
  function gate(x,z){
    for(const sign of [-1,1]){
      for(let i=0;i<1250;i++){
        const u=rand()*38-19,h=rand()*30;
        if(h<13+Math.sqrt(Math.max(0,64-u*u)) && Math.abs(u)<8)continue;
        point(x+u,6+h,z+sign*10,Math.abs(u)>16||h>26?wall:stone);
      }
      for(let i=0;i<550;i++)point(x+sign*19,6+rand()*30,z+rand()*20-10,wall);
      for(let i=0;i<250;i++){
        const t=rand()*PI,r=8+rand()*3;
        point(x+r*cos(t),19+r*sin(t),z+sign*10.4,wall);
      }
      for(let i=0;i<1400;i++){
        const t=rand(),u=rand()*2-1;
        point(x+u*(26-12*t),36+13*t*t+4*u**6,z+sign*16*(1-t),tile);
      }
      line([x+sign*8,6,z+11],[x+sign*8,19,z+11],50,wall,1);
      line([x+sign*19,36,z+11],[x+sign*19,6,z+11],70,wall);
      line([x+sign*21,6,z+15],[x+sign*52,6,z+15],60,stone);
      line([x+sign*21,12,z+15],[x+sign*52,12,z+15],65,wall);
      for(let u=21;u<54;u+=8)line([x+sign*u,6,z+15],[x+sign*u,12,z+15],16,wall);
    }
    line([x-16,49,z],[x+16,49,z],90,wall);
    for(let i=0;i<5;i++)line([x-24,6-i,z+15+i*2],[x+24,6-i,z+15+i*2],120,stone);
  }

  function tree(x,z,h,r,kind,drooping=false){
    const root=[x,5,z],fork=[x+noise()*7,h*.44,z];
    line(root,fork,230,stone,2.8);
    line([x+2,4,z],fork,90,shadow,1.4);
    for(let j=0;j<17;j++){
      const a=j*2.4,d=Math.sqrt(rand()),dx=r*d*cos(a),dz=r*d*sin(a);
      const top=[x+dx,h-r*(d*.55+rand()*.35),z+dz];
      const mid=[x+dx*.54,top[1]*.86,z+dz*.55];
      line(fork,mid,14,stone);line(mid,top,10,kind);
      for(let k=0;k<(h<40?12:58);k++){
        const u=rand()*2*PI,v=rand()*2-1,b=r*(.22+rand()*.26);
        const spread=b*Math.sqrt(1-v*v);
        point(top[0]+spread*cos(u),top[1]+b*v,top[2]+spread*sin(u),kind,.34+.26*v+rand()*.4);
      }
      if(!drooping)continue;
      for(let n=0;n<7;n++){
        const span=rand()*top[1]*.9,off=noise()*12;
        for(let k=0;k<29;k++){
          const t=rand();
          point(top[0]+off+4*t+sin(t*7)+noise(),top[1]-t*span,top[2]+off*.5+noise()*2,willow);
        }
      }
    }
  }
  // The return shore is an imagined extension, not surveyed campus geometry.
  // A footbridge spans the inlet between the two wooded banks.
  function bridge(cx,cz){
    function deck(t){return 11+35*(1-t*t)}
    for(const side of [-1,1]){
      const x=cx+side*17;
      for(let j=0;j<275;j++){
        const t=j/137-1,z=cz+t*136,y=deck(t);
        const bottom=34*Math.sqrt(Math.max(0,1-(t/.68)**2));
        line([x,bottom,z],[x,y,z],8,stone,1);
        point(x,bottom,z,wall);
        point(x,y+12,z,wall);
        point(x,y+7,z,wall);
        if(j%12===0)line([x,y,z],[x,y+15,z],28,wall,1.25);
        line([x,y,z],[cx,y,z],8,tile);
      }
    }
  }
  function pavilion(cx,cz){
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      function face(t,r,y){
        return [cx+r*(cos(a)-t*sin(a)*.577),y,cz+r*(sin(a)+t*cos(a)*.577)];
      }
      for(const [y,r] of [[10,51],[14,48],[26,41],[66,38],[71,40]]){
        line(face(-1,r,y),face(1,r,y),125,wall,1.1);
      }
      for(const v of [-1,0])line(face(v,37,14),face(v,37,71),210,wall,2.4);
      for(let j=0;j<12;j++)line(face(j/6-1,41,14),face(j/6-1,41,26),14,stone);
      for(let j=0;j<50;j++){
        const v=j/25-1;
        for(let k=0;k<36;k++){
          const t=k/36;
          point(...face(v,55*(1-t),71+34*t*t+12*v**6*(1-t)),j%5?tile:wall);
        }
      }
    }
    line([cx,104,cz],[cx,116,cz],62,wall,1.4);
  }
  function returnShore(){
    for(const side of [-1,1]){
      for(let i=0;i<30;i++){
        const z=-215-i*11;
        const x=side*(354+35*sin(i*.25));
        if(side===1 && i>3 && i<25)continue;
        tree(x+noise()*34,z,45+rand()*57,22+rand()*18,i%4?leaf:willow);
      }
    }
    for(let i=0;i<27000;i++){
      const x=rand()*840-420,z=-216-rand()*350;
      const ridge=z< -465 || x < -298;
      const y=ridge ? 9+8*cos(z*.05)+5*sin(x*.041) : 0;
      point(x,y+noise()*(ridge?4:.4),z,ridge?stone:water);
    }
    for(let i=0;i<37;i++){
      const x=-410+i*22;
      if(Math.abs(x+70)>73)tree(x,-521+noise()*39,42+rand()*51,28,leaf);
    }
    bridge(348,-345);
    pavilion(-70,-504);
    for(let j=0;j<6;j++){
      line([-128,12-j*2,-453+j*3],[-12,12-j*2,-453+j*3],250,stone);
    }
  }

  terrain();
  for(let i=0;i<49;i++){
    const x=-480+i*20+noise()*10;
    tree(x,-138-rand()*80,41+rand()*36+11*cos(x*.04),18+rand()*22,far);
  }
  for(let i=0;i<39;i++){
    const x=-489+i*26;
    tree(x,shoreline(x)-26-rand()*28,55+rand()*36,17+rand()*16,leaf);
  }
  for(const [x,h,r] of [[-450,115,46],[-363,99,42],[-192,80,35],[-111,75,30],
    [57,86,33],[150,94,40],[230,93,35],[396,104,47],[481,93,35]])
    tree(x,shoreline(x),h,r,willow,true);
  for(let i=0;i<83;i++){
    const x=rand()*996-498;
    if(Math.abs(x-303)<40)continue;
    tree(x,shoreline(x)-10,10+rand()*26,7+rand()*12,i%3===0?leaf:far);
  }
  pagoda(-264,-72);
  gate(303,shoreline(303)+3);
  returnShore();
  if(used+mirrored>data.length)data=grow(data,used+mirrored);
  data.set(reflection.subarray(0,mirrored),used);
  return {samples:data.subarray(0,used+mirrored),staticCount:used/5};
}
const lake=(()=>{
  const {sin,cos,PI}=Math;
  const canvas=document.getElementById("cloud");
  const {samples,staticCount}=lakeSamples();
  const overlay=document.getElementById("comparison");
  const photo=document.getElementById("real-lake");
  const split=document.getElementById("split");
  function divide(){
    // The 42px thumb stays fully reachable, even at either end of its track.
    const ratio=split.valueAsNumber/100;
    const offset=21*(1-2*ratio);
    const edge=ratio===0||ratio===1;
    const position="calc("+split.value+"% + "+offset+"px)";
    overlay.style.setProperty("--grip",position);
    overlay.style.setProperty("--cut",edge?split.value+"%":position);
    overlay.classList.toggle("endpoint",edge);
  }
  let followTower=true;
  split.oninput=()=>{followTower=false;divide()};
  divide();
  // Reference coordinates were measured in an 850px-wide preview. Tie the
  // photograph to the same scale as the camera, with its waterline at y=337.
  function alignPhoto(size,offset){
    const angle=Math.acos(clamp(cos(yaw),-1,1));
    const fade=clamp(1-angle/.22-Math.abs(pitch-.15)/.09-Math.max(0,1-zoom)*8,0,1);
    if(Number(overlay.style.opacity)!==fade||!overlay.style.opacity)overlay.style.opacity=fade;
    if(overlay.inert!==(fade<.8))overlay.inert=fade<.8;
    if(!fade)return;
    const unit=1.48*size;
    const towerX=canvas.clientWidth/2+offset+(157-330)*unit;
    if(followTower){
      const value=clamp(100*(towerX-21)/(canvas.clientWidth-42),0,100);
      if(Math.abs(split.valueAsNumber-value)>.05){
        split.value=value;
        divide();
      }
    }
    const transform="translate("+(offset-330*unit)+"px,"+(-294*unit)+"px)";
    if(photo.style.transform===transform)return;
    photo.style.width=850*unit+"px";
    photo.style.transform=transform;
  }
  const palettes=[
    ["90abc8","4279a8","487398","173b71","285395","5c92c3","367f90","758cb0"],
    ["294866","3c739e","507599","e4d4a6","a4cce7","4381a6","539eaa","587aa0"]
  ].map(colors=>new Float32Array(colors.flatMap(hex=>hex.match(/../g).map(v=>parseInt(v,16)/255))));
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const expanded=()=>canvas.parentElement.classList.contains("large");
  let yaw=0,pitch=.15,zoom=1;
  photo.onerror=()=>{overlay.hidden=true};
  if(photo.complete&&!photo.naturalWidth)overlay.hidden=true;
  const options={alpha:true,antialias:false};
  const gl2=canvas.getContext("webgl2",{...options,stencil:true});
  const gl=gl2 || canvas.getContext("webgl",options);
  function setupGPU(){
    const program=gl.createProgram();
    function shader(type,source){
      const part=gl.createShader(type);
      gl.shaderSource(part,source);
      gl.compileShader(part);
      if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(part));
      gl.attachShader(program,part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 pos;
      attribute vec2 sampleInfo;
      uniform vec3 colors[8];
      uniform vec4 rotation;
      uniform vec2 resolution;
      uniform float scale, pixel, phase, shift, footprint;
      varying lowp vec4 ink;
      void main(){
        // The pivot sits behind the shore so foreground points follow the pointer.
        float x=pos.x*rotation.x+(pos.z+125.)*rotation.y;
        float z=(pos.z+125.)*rotation.x-pos.x*rotation.y-125.;
        float y=pos.y*rotation.z-(z+125.)*rotation.w+18.68;
        float depth=z*rotation.z+pos.y*rotation.w;
        float lens=1050./(1050.-depth);
        vec2 p=vec2(x,y-64.)*scale*lens;
        p.x+=shift;
        gl_Position=vec4(2.*p/resolution,-depth/800.,1.);
        int kind=int(sampleInfo.y);
        float intensity=sampleInfo.x;
        float fade=clamp((p.y/resolution.y+.43)*9.,0.,1.);
        float opacity=(.35+.54*intensity)*fade*clamp(lens,.5,1.);
        if(kind==5){
          opacity*=.62;
          if(pos.y<0.){
            opacity*=smoothstep(-.35,.35,rotation.x);
            float wave=sin(phase+pos.y*.83+pos.x*.033)+.6*cos(phase*.8+pos.y*1.23);
            gl_Position.x+=wave*scale*min(6.,-pos.y*.06)/resolution.x;
          }
        }
        gl_PointSize=max(1.55*pixel,scale*2.05*lens)*footprint;
        ink=vec4(colors[kind]*(.84+.26*intensity),opacity);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying lowp vec4 ink;
      void main(){
        float a=ink.a*(1.-smoothstep(.23,.5,length(gl_PointCoord-.5)));
        if(a<.04)discard;
        gl_FragColor=vec4(ink.rgb,a);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,samples,gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,"pos");
    const info=gl.getAttribLocation(program,"sampleInfo");
    gl.enableVertexAttribArray(pos);
    gl.enableVertexAttribArray(info);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    const uniform=name=>gl.getUniformLocation(program,name);
    const rotation=uniform("rotation"),resolution=uniform("resolution"),colors=uniform("colors[0]");
    const scale=uniform("scale"),pixel=uniform("pixel"),phase=uniform("phase");
    const shift=uniform("shift"),footprint=uniform("footprint");
    const cache=gl2 && backdropCache(gl2);
    let stride=0;
    return (size,dpr,palette,offset,step,cacheable)=>{
      if(gl.isContextLost())return;
      if(stride!==step){
        stride=step;
        gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20*step,0);
        gl.vertexAttribPointer(info,2,gl.FLOAT,false,20*step,12);
        gl.uniform1f(footprint,Math.pow(step,.36));
      }
      gl.uniform1f(shift,offset*dpr);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(resolution,canvas.width,canvas.height);
      gl.uniform4f(rotation,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
      gl.uniform3fv(colors,palette);
      gl.uniform1f(scale,size);
      gl.uniform1f(phase,reduced.matches?0:(performance.now()*.0013)%(10*PI));
      gl.uniform1f(pixel,dpr);
      if(cache && cacheable && cache.restore(size,palette,offset)){
        gl.drawArrays(gl.POINTS,staticCount,samples.length/5-staticCount);
      }else{
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.POINTS,0,Math.ceil(samples.length/(5*step)));
      }
    };
  }

  // Cache both color and depth. Restoring depth keeps foreground trees and
  // architecture in front of the animated reflections at every viewing angle.
  function backdropCache(g){
    const mask=g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT;
    const depthFormat={24:g.DEPTH24_STENCIL8,32:g.DEPTH32F_STENCIL8}[g.getParameter(g.DEPTH_BITS)];
    let target,color,depth,key="",disabled=!depthFormat;
    function release(){
      if(!target)return;
      g.deleteFramebuffer(target);
      g.deleteRenderbuffer(color);
      g.deleteRenderbuffer(depth);
      target=null;key="";
    }
    function attachment(slot,format){
      const rb=g.createRenderbuffer();
      g.bindRenderbuffer(g.RENDERBUFFER,rb);
      g.renderbufferStorage(g.RENDERBUFFER,format,canvas.width,canvas.height);
      g.framebufferRenderbuffer(g.FRAMEBUFFER,slot,g.RENDERBUFFER,rb);
      return rb;
    }
    let width,height;
    function restore(size,palette,offset){
      if(width!==canvas.width || height!==canvas.height)release();
      // Bound the extra color + depth storage on large displays.
      if(disabled || canvas.width*canvas.height>4000000)return false;
      const next=[canvas.width,canvas.height,size,yaw,pitch,offset,palette===palettes[1]].join();
      const creating=!target;
      if(creating){
        width=canvas.width;height=canvas.height;
        target=g.createFramebuffer();
        g.bindFramebuffer(g.FRAMEBUFFER,target);
        color=attachment(g.COLOR_ATTACHMENT0,g.RGBA8);
        depth=attachment(g.DEPTH_STENCIL_ATTACHMENT,depthFormat);
        g.bindRenderbuffer(g.RENDERBUFFER,null);
        disabled=g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE;
        g.bindFramebuffer(g.FRAMEBUFFER,null);
        if(disabled){release();return false}
      }
      if(next!==key){
        g.bindFramebuffer(g.DRAW_FRAMEBUFFER,target);
        g.clear(mask);
        g.drawArrays(g.POINTS,0,staticCount);
        g.bindFramebuffer(g.DRAW_FRAMEBUFFER,null);
        key=next;
      }
      // Initialize the composited back buffer before binding the cached read target.
      g.clear(mask);
      g.bindFramebuffer(g.READ_FRAMEBUFFER,target);
      g.blitFramebuffer(0,0,width,height,0,0,width,height,mask,g.NEAREST);
      g.bindFramebuffer(g.READ_FRAMEBUFFER,null);
      // Some drivers expose a different depth format on the default buffer.
      if(creating && g.getError()!==g.NO_ERROR){disabled=true;release();return false}
      return true;
    }
    return {restore};
  }
  // Local files and devices with hardware acceleration disabled still support rotation.
  function software(size,dpr,palette,offset,step){
    const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    const colors=Array.from({length:8},(_,k)=>'rgb('+palette.slice(3*k,3*k+3).map(v=>Math.round(v*255)).join(',')+')');
    let last=-1;
    const footprint=Math.pow(step,.36);
    for(let i=0;i<samples.length;i+=5*step){
      const x=samples[i],y=samples[i+1],z=samples[i+2]+125,kind=samples[i+4];
      if(kind===5 && y<0 && c<0)continue;
      const depth=z*c-x*s-125,lens=1050/(1050-depth*cp-y*sp);
      const px=w/2+offset*dpr+(x*c+z*s)*size*lens,py=h/2+(64-y*cp+(depth+125)*sp-18.68)*size*lens;
      if(px>=w||py>=h*.93||px< -16||py< -16)continue;
      if(kind!==last)ctx.fillStyle=colors[last=kind];
      ctx.globalAlpha=(.28+.44*samples[i+3])*clamp((.93-py/h)*9,0,1)*(kind===5 ? .56 : 1);
      const r=Math.max(.95*dpr,size*1.32*lens)*footprint;
      ctx.fillRect(px,py,r,r);
    }
  }
  let paint=gl?setupGPU():software;
  function draw(step=1,moving=false){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    // Leave space for the controls above the tower on compact cards.
    const size=Math.max(.348,w/960,h/810,Math.min(w/900,h/430))*zoom*dpr;
    // Frame both layers together so the bilingual label clears the tower on narrow cards.
    const room=w<=410?80:w<=535?103:130;
    const offset=Math.max(0,room-w/2+173*1.48*size/(dpr*zoom));
    alignPhoto(size/dpr,offset);
    const cacheable=!moving && !reduced.matches && cos(yaw)>-.35;
    paint(size,dpr,palettes[Number(document.documentElement.classList.contains("dark"))],offset,step,cacheable);
  }
  canvas.onwebglcontextlost=e=>e.preventDefault();
  canvas.onwebglcontextrestored=()=>{paint=setupGPU();draw()};
  let drag=null,frame=0,vx=0,vy=0,lastTime=0;
  // Measure the next animation frame, not the time between touch events.
  // Slow swipes and a lone delayed frame should never reduce detail.
  let motion=false,step=1,slow=0,fast=0,lastMotion=-Infinity,refine;
  function measureFrame(ms){
    if(document.hidden || ms<=0)return;
    slow=ms>30 ? slow+1 : 0;
    fast=ms<22 ? fast+1 : 0;
    if(slow>=4 || fast>=24){
      step=slow>=4 ? Math.min(step*2,gl?4:16) : Math.max(step/2,1);
      slow=fast=0;
    }
  }
  function move(dx,dy){
    motion=true;
    yaw=(yaw+dx)%(2*Math.PI);
    pitch=clamp(pitch+dy,.015,.43);
  }
  function tick(now){
    frame=0;
    if(!drag && !reduced.matches && Math.hypot(vx,vy)>.00004){
      const dt=clamp(now-lastTime,0,40);
      lastTime=now;
      move(vx*dt,vy*dt);
      const decay=Math.exp(-dt/125);
      vx*=decay;vy*=decay;
      schedule();
    }
    if(motion){
      motion=false;
      if(now-lastMotion>250)slow=fast=0;
      if(now-lastMotion>2500)step=1;
      lastMotion=now;
      draw(step,true);
      requestAnimationFrame(next=>measureFrame(next-now));
      // A finger may rest on the screen without releasing pointer capture.
      // Refine even then, and when reduced motion disables the water timer.
      clearTimeout(refine);
      refine=setTimeout(()=>{if(!frame)draw()},140);
    }else{
      clearTimeout(refine);
      draw();
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
  function stop(){vx=vy=0}
  function reset(){
    stop();motion=false;yaw=0;pitch=.15;zoom=1;followTower=true;schedule();
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    stop();
    canvas.setPointerCapture(e.pointerId);
    drag=e;
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    // Leave vertical touch gestures to page scrolling until the view is expanded.
    const inlineTouch=e.pointerType==="touch"&&!expanded();
    if(inlineTouch && Math.abs(e.clientX-drag.clientX)<Math.abs(e.clientY-drag.clientY))return;
    const speed=1/Math.min(canvas.clientWidth,900)/zoom;
    const dx=(e.clientX-drag.clientX)*speed*2.8;
    const dy=inlineTouch?0:(e.clientY-drag.clientY)*speed*1.9;
    const dt=Math.max(8,e.timeStamp-drag.timeStamp);
    vx=clamp(dx/dt,-.0016,.0016);
    vy=clamp(dy/dt,-.0008,.0008);
    move(dx,dy);drag=e;schedule();
  };
  canvas.onlostpointercapture=e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    if(e.timeStamp-drag.timeStamp>75||reduced.matches)stop();
    drag=null;lastTime=performance.now();schedule();
  };
  canvas.onpointercancel=stop;
  canvas.ondblclick=reset;
  document.getElementById("reset").onclick=reset;
  function magnify(factor){
    stop();motion=true;zoom=clamp(zoom*factor,.55,2.4);schedule();
  }
  canvas.addEventListener("wheel",e=>{
    if(!expanded()||e.ctrlKey)return;
    e.preventDefault();
    magnify(Math.exp(-e.deltaY*(e.deltaMode? .035:.0015)));
  },{passive:false});
  canvas.onkeydown=e=>{
    const direction={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.055],ArrowDown:[0,.055]};
    if(Object.hasOwn(direction,e.key)){stop();move(...direction[e.key]);schedule()}
    else if(e.key==="Home")reset();
    else if(expanded()&&["+","=","-"].includes(e.key))magnify(e.key==="-"?1/1.15:1.15);
    else return;
    e.preventDefault();
  };
  // Animate reflections only on visible, hardware-rendered scenes.
  let visible=false,waterTimer;
  function updateWater(){
    clearInterval(waterTimer);
    if(gl && visible && !document.hidden && !reduced.matches){
      waterTimer=setInterval(()=>{
        if(!frame && !drag && !gl.isContextLost() && cos(yaw)>-.35 &&
           performance.now()-lastMotion>150)draw();
      },80);
    }
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    updateWater();
  }).observe(canvas);
  document.addEventListener("visibilitychange",updateWater);
  reduced.addEventListener("change",()=>{updateWater();schedule()});
  new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(canvas.clientWidth*dpr) ||
       canvas.height!==Math.round(canvas.clientHeight*dpr))draw();
  }).observe(canvas);
  return {draw,resize(){stop();motion=false;zoom=1;schedule()}};
})();
