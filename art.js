const {sin,cos,PI}=Math;
function cover(canvas,index=0){
  canvas.width=1080;canvas.height=620;
  const ctx=canvas.getContext("2d");
  const colors=[["#cadbff","#779cef"],["#ffe9cb","#fab186"],["#dcefe4","#93c1b4"]][index%3];
  const gradient=ctx.createLinearGradient(0,0,460,650);
  gradient.addColorStop(0,colors[0]);
  gradient.addColorStop(1,colors[1]);
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,1080,620);
  if(index%3===0){
    for(let i=0;i<150;i++){
      ctx.beginPath();
      for(let x=-4;x<=1090;x+=4){
        const ridge=(center,width)=>Math.exp(-(((x-center)/width)**2));
        const y=285+i*3.6-220*ridge(710-i*2,178)-112*ridge(155+i*4,155)
          +36*sin(x*.012+i*.052)+16*cos(x*.024-i*.07)+7*sin(x*.044+i*.05);
        ctx.lineTo(x,y);
      }
      ctx.lineTo(1090,630);ctx.lineTo(-4,630);ctx.closePath();
      ctx.fillStyle=`hsl(224 78% ${58-i*.24}%)`;ctx.fill();
      ctx.strokeStyle="#c6e6ff";ctx.lineWidth=1.6;ctx.stroke();
    }
  }else if(index%3===1){
    ctx.translate(540,294);ctx.scale(.74,.74);ctx.rotate(-.4);
    for(let i=0;i<230;i++){
      const t=i/230*PI*2;
      ctx.beginPath();
      ctx.ellipse(263*cos(t),123*sin(2*t),202,103,t*.5,0,PI*2);
      ctx.strokeStyle="rgba(141,48,11,.64)";ctx.lineWidth=1.6;ctx.stroke();
    }
  }else{
    function face(color,...vertices){
      ctx.beginPath();
      for(const [x,y] of vertices)ctx.lineTo(x,y);
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
      ctx.strokeStyle="#bce5d7";ctx.lineWidth=1.5;ctx.stroke();
    }
    for(let z=0;z<6;z++)for(let x=0;x<6;x++)for(let y=0;y<6;y++){
      if((x>2&&y>2&&z>2)||(x===1&&z===5)||(y===4&&z>=4))continue;
      ctx.save();ctx.translate(540+(x-y)*42,288+(x+y)*20.16-z*44.52);ctx.scale(.84,.84);
      face("#2b786e",[-48,0],[0,23],[0,74],[-48,51]);
      face("#135150",[0,23],[48,0],[48,51],[0,74]);
      face("#e2fff1",[-48,0],[0,-23],[48,0],[0,23]);
      ctx.restore();
    }
  }
}
