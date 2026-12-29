// Chest-light drawings are in camera pixels. Project the moving joints before
// drawing contact points, including the real satellite and the two palms.
function projection(c,{id,i,r,pulse,show,breathe,test,error,fix,late,travel,flick,wrist}){
  const screenAt=(joint,x=0,y=0,z=0)=>{
    const p=joint.localToWorld(V(x,y,z)).project(camera);
    return [120*(1+p.x),120*(1-p.y)];
  };
  const [cx,cy]=screenAt(core), [bx,by]=screenAt(buoy);
  const aqua='#88f6ff', white='#fff9da', amber='#ffc653', navy='#16386c';
  function dot(x,y,w,color,h=w){
    c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU); c.fillStyle=color; c.fill();
  }
  function line(points,color=aqua,width=2,fill){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    if(fill){ c.closePath(); c.fillStyle=fill; c.fill(); }
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function local(x,y,angle,scale,draw){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale); draw(); c.restore();
  }
  function sail(x,y,angle,scale,dim=false){
    local(x,y,angle,scale,()=>{
      line([[-20,-7],[20,-7],[11,1],[-13,1]],dim?navy:aqua,1.6,dim?navy:'#247aba');
      line([[0,-8],[0,-32],[14+2*flick,-10]],dim?navy:white,1.5,dim?navy:amber);
      line([[-3,-10],[-3,-26],[-15,-10]],dim?navy:aqua,1.5,dim?navy:white);
    });
  }
  const samples=(n,fn)=>Array.from({length:n+1},(_,k)=>fn(k/n));
  c.save();
  c.lineCap=c.lineJoin='round'; c.globalAlpha=show;
  c.shadowColor='#157be8'; c.shadowBlur=4;
  switch(id){
    case 'detour': {
      const arc=r(133,145), draw=Math.max(test,r(112,122));
      const start=r(165,179), y=172+3*breathe;
      const path=t=>[56+128*t,y-(5+30*arc)*sin(pi*t)];
      for(let j=0;j<3;j++){
        const [x,h]=path(j/2);
        if(Math.hypot(x-bx,h-by)>12)dot(x,h,4,white);
      }
      for(let j=1;j<=64;j++){
        const t=j/64,[x,h]=path(t);
        if(t<start||t>draw||Math.hypot(x-bx,h-by)<12)continue;
        line([path(t-1/64),[x,h]],aqua,2.6);
      }
      break;
    }
    case 'convoy': {
      for(let k=0;k<3;k++){
        const tail=k===2, u=pulse(8+4*k,19+4*k,163+4*k,177+4*k);
        const pass=r(128+4*k,151+4*k);
        const x=tail ? 39+4*flick*breathe+96*pass : 165-28*k+19*error+19*pass;
        const y=tail ? 141+38*sin(pi*pass)+12*pass : 148+14*k-13*error-16*pass;
        local(120+(x-120)*u,130+(y-130)*u,.84+.4*pass,u,()=>{
          line([[-4,0],[0,-14],[5,0]],aqua,1.5,tail?'#147bff':'#ffa635');
          dot(0,1,6,tail?'#3cbaff':amber); dot(-2,0,2.7,white);
        });
      }
      break;
    }
    case 'beacon': {
      const sweep=.46*test+.89*pulse(113,125,126,143)+.41*fix;
      const axis=50+128*sweep, boat=44+136*r(118,161);
      const fog=c.createLinearGradient(0,134,0,187);
      fog.addColorStop(0,'#9adeff00'); fog.addColorStop(.6,'#aeedffd0'); fog.addColorStop(1,'#628dff15');
      for(let k=0;k<6;k++)dot(57+25*k,161+5*sin(k+3*breathe),26,fog,17);
      if(i>118)sail(boat,166,0,.82*pulse(118,131,158,170),true);
      c.globalAlpha*=pulse(14,28,163,175);
      const beam=c.createLinearGradient(cx,cy,axis,172);
      beam.addColorStop(0,'#fffce9'); beam.addColorStop(1,'#ffef9d66');
      line([[cx,cy],[axis-15,174],[axis+15,174]],'#fff7bdaa',1,beam);
      dot(axis,174,16,white,2);
      break;
    }
    case 'dock': {
      const wave=pulse(115,124,129,145), drift=r(117,133)-r(144,156);
      const y=171+4*fix;
      line(samples(54,t=>[58+t*138,y+wave*5*sin(16*t-i*.49)]),aqua,2.3);
      if(wave)dot(117,y+4,36*r(119,137),'#90efff80',wave*3);
      sail(154+27*drift-15*fix,y+3*wave*flick,.21*wave*flick,.94);
      break;
    }
    case 'shoal': {
      const leave=r(145,165), connect=r(133,148);
      dot(82,175,38,'#ffc561bc',7); dot(160,174,34,'#43cdffab',6);
      line([[51,174],[62+121*connect,174-6*connect]],aqua,3);
      const x=77+9*error+109*leave, y=172+3*error-6*connect;
      const pull=test+pulse(113,120,129,138);
      if(pull)line([[x+13,y-6],[x+13+50*pull,y-6-14*pull]],white);
      sail(x,y,-.35*error+.12*pulse(139,145,146,153),1-r(161,174));
      break;
    }
    case 'letter':
    case 'tide': {
      const [[ax,ay],[dx,dy]]=arms.map(({hand})=>screenAt(hand,0,0,.25));
      const mid=(ax+dx)/2, bottom=(ay+dy)/2;
      const paper=id==='letter';
      const u=pulse(9,24,166,184);
      local(cx+(mid-cx)*u,cy+(bottom-cy+(paper?3:1))*u,wrist,u,()=>{
        if(paper){
          const curl=3*breathe+10*error+4*fix;
          const w=Math.max(17,Math.hypot(ax-dx,ay-dy)/2-3);
          line([[-w,0],[-w,-20-curl],[w,-20+curl*.6],[w,0]],'#aa6e2e',1.6,'#ffedbb');
          line([[-w,-20-curl],[0,-8],[w,-20+curl*.6]],'#bb793b',1.8);
          dot(0,-8,4,'#c15332'); dot(-1,-9,1.5,amber);
          line([[-w,-20-curl],[-w+7,-19],[-w,-15]],white,1,white);
        }else{
          const glass=[[-12,-19],[12,-19],[10,-10],[3,0],[10,10],[12,19],[-12,19],[-10,10],[-3,0],[-10,-10]];
          line(glass,aqua,2,'#145493ca');
          for(const side of [-1,1])line([[-12,side*20],[12,side*20]],amber,4);
          for(let k=0;k<18;k++){
            const fall=r(148+k*.37,153+k*.37);
            const t=k===0 ? -13+26*r(114,129) : 15-30*fall;
            const x=((k%6)-2.5)*2.6*Math.min(1,abs(t)/13);
            dot(x+(k===1?2*breathe:0),t-Math.sign(t)*Math.floor(k/6)*2,1.55,amber);
          }
        }
      });
      break;
    }
    case 'cloudglint': {
      const cloud=(x,y,scale)=>local(x,y,0,scale,()=>{
        dot(-8,0,8,'#efffffdb',4); dot(0,-2,8,'#fffef9df',7); dot(9,0,6,'#dcffffdd',4);
      });
      const [x,y]=screenAt(head,-.38+.36*breathe,1.02,.88);
      cloud(x,y,.87*(1-.85*error));
      const a=-1.32+.16*breathe+1.96*travel;
      const [hx,hy]=screenAt(track,2.41*sin(a),.08,2.41*cos(a));
      cloud(hx,hy,.98*(1-error)*(1-.85*test)*(1-r(154,164)));
      break;
    }
    case 'hide': {
      const radius=75+8*test-15*fix, x=120+53*fix;
      local(cx+(x-cx)*show,cy+(112-cy)*show,-.36,show,()=>{
        const planet=c.createRadialGradient(-29,-38,4,0,0,radius);
        planet.addColorStop(0,'#cdfcff9e'); planet.addColorStop(.68,'#4371eab5'); planet.addColorStop(1,'#412585d9');
        dot(0,0,radius,planet);
        c.strokeStyle='#aadaff'; c.lineWidth=2; c.stroke();
        c.save(); c.clip();
        for(const v of [-42,21,32,51])
          line(samples(24,t=>[radius*(2*t-1),v+7*sin(t*pi)+3*breathe]),'#a0e6ff55',v===21?9:3);
        c.restore();
      });
      break;
    }
    case 'meteor': {
      c.shadowColor='#ff8723';
      function streak(t,dir,alpha,tail){
        if(alpha<=0)return;
        const at=f=>{
          const x=dir*(f*1.88-.94), y=1.01+.14*sin(f*pi)-.18*f;
          return screenAt(head,x,y,1.44*sqrt(Math.max(0,1-(x/1.51)**2-((y-.148)/1.31)**2))-.096);
        };
        c.save(); c.globalAlpha*=alpha;
        if(tail)line(samples(12,k=>at(Math.max(0,t-tail*k))),amber,2.1);
        dot(...at(t),3,white); c.restore();
      }
      streak(.14+.81*r(135,158),1,(.48+.46*breathe)*(1-r(155,162)),.19*late);
      streak(r(83,103),1,test,.27);
      streak(r(112,130),1,pulse(112,117,127,132),.36);
      streak(r(118,137),-1,pulse(118,122,132,139),.3);
      break;
    }
  }
  c.restore();
}
