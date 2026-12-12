(function(){
  var $=function(x){return document.getElementById(x)},cw=$('cw'),core=$('core'),cap=$('cap'),sc=$('sl'),n=$('n'),pg=$('pg'),
      tiles=[].slice.call(document.querySelectorAll('.tile,.gp')),sl=[].slice.call(document.querySelectorAll('.slide')),
      N=sl.length,i=0,lock=1,MD=['r','l','c','r','l','r','l','r','l','c','c','r','c','r','l','r','c','l','r','c','c','c','r','l','r'],rm=matchMedia('(prefers-reduced-motion:reduce)').matches,calm=rm;try{if(localStorage.getItem('calmfx')==='1')calm=true}catch(e){}
  document.documentElement.classList.toggle('calm',calm);
  var FULL='inset(0px 0px 0px 0px round 0px 0px 0px 0px)';
  // hình khối mỗi slide: [x%, y%, rộng, cao (vmin), loại] c tròn/viên thuốc, a vòm, l lá, b khung hội thoại, s vuông
  var C=[[74,42,34,34,'c'],[72,46,30,40,'a'],[74,50,30,30,'s'],[72,44,40,18,'c'],[76,54,32,32,'l'],[72,48,20,40,'c'],
         [74,42,28,38,'a'],[70,52,40,28,'b'],[74,50,36,36,'c'],[72,46,32,32,'l'],[78,50,36,36,'c'],[74,48,30,30,'c'],[74,50,34,34,'c'],[72,46,30,40,'a'],[70,52,40,28,'b'],[74,50,36,36,'c'],[50,50,40,40,'s'],[74,48,32,32,'l'],[70,50,30,36,'a'],[50,50,34,34,'c'],[50,50,36,36,'c'],[50,50,30,30,'c'],[72,48,32,32,'c'],[74,42,28,38,'a'],[70,52,40,28,'b']];
  var TI=['Chủ đề 01','Mở đầu','Câu hỏi','Lớp 1 · Bản thân','Lớp 2 · Gia đình','Lớp 3 · Tập thể','Ý thức học tập','Cách ứng xử','Môi trường tích cực','Hình thức','Nghĩ khác, làm khác','Bắt đầu thôi','Tổng quan','Chuyên mục 1','Chuyên mục 2','Chuyên mục 3','Mảnh ghép','Tổng kết 1','Tổng kết 2','Tổng kết 3','Cảm ơn','Kết','Trách nhiệm','Học tập & ứng xử','Môi trường'];
  // 4 mẫu bố cục khối (vw/vh): 4 khung ảnh + 2 tấm kính, luôn tránh vùng chữ bên phải
  var L=[[[5,10,26,36],[20,36,22,34],[6,56,14,28],[34,72,18,20],[14,26,14,18],[40,10,10,14]],
         [[4,12,40,24],[4,40,18,30],[26,46,18,32],[56,5,18,12],[18,34,12,16],[80,6,12,16]],
         [[4,66,20,26],[26,72,18,20],[46,76,12,16],[4,10,16,22],[20,56,12,14],[62,84,10,8]],
         [[6,8,16,60],[24,16,16,44],[40,30,10,50],[8,72,30,18],[18,24,12,30],[34,60,10,16]]];
  var TP=[0,1,2,3,1,0,3,2,1,2,0,3];
  var CR=[['210%','60% 0%'],['300%','53% 90%'],['260%','6% 28%'],['320%','0% 92%'],['320%','100% 96%'],['260%','92% 25%']];
  var Z={1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1};   // slide đổi gần như toàn bộ -> khối mới zoom từ ngoài vào

  // bố cục: chữ bên r(phải) / l(trái) / c(giữa)
  var LC=[[2,8,14,30],[84,10,14,26],[3,62,16,30],[82,64,15,28],[28,3,16,12],[60,86,14,9]];
  function M(k){return 'm-'+MD[k]}
  function R(k,j){
    var m=MD[k],r=L[TP[k]][j];
    if(m==='c')return LC[j];
    if(m==='l')return [100-r[0]-r[2],r[1],r[2],r[3]];
    return r;
  }
  function side(k){
    var m=MD[k];
    sc.style.perspectiveOrigin=m==='l'?'72% 50%':m==='c'?'50% 50%':'28% 50%';
    var h=document.querySelector('.hud');
    h.style.left=m==='l'?'6vw':m==='c'?'14vw':'52vw';
    h.style.right=m==='l'?'52vw':m==='c'?'14vw':'6vw';
  }

  // nền động: màu + vị trí theo từng slide
  var PAL=[['#e0503f','#ff9a3c'],['#e0503f','#7a3cff'],['#ff8a3c','#e0503f'],['#e0503f','#ff6a3c'],['#d63a8a','#e0503f'],['#7a3cff','#e0503f'],
           ['#2fb8a8','#e0503f'],['#e0503f','#ffb13c'],['#d63a8a','#7a6cff'],['#ff8a3c','#d63a8a'],['#e0503f','#7a3cff'],['#e0503f','#ff9a3c'],['#e0503f','#7a3cff'],['#2fb8a8','#e0503f'],['#d63a8a','#e0503f'],['#ff8a3c','#d63a8a'],['#7a3cff','#ff9a3c'],['#e0503f','#2fb8a8'],['#e0503f','#ffb13c'],['#d63a8a','#7a6cff'],['#ff9a3c','#e0503f'],['#e0503f','#7a3cff'],['#e0503f','#ff9a3c'],['#2fb8a8','#e0503f'],['#ff8a3c','#d63a8a']];
  var fxEl=$('fx');

  // 5 bố cục nền [x,y,rộng,cao,xoay,độ đậm] cho 8 mảng; r = chữ phải (l lật gương), c = chữ giữa
  var BG=[
   [[56,-12,52,78,-10,.9],[49,16,47,64,0,1],[49,10,9,1.2,0,1],[80,70,18,26,-6,1],[88,8,9,14,0,1],[49,86,45,.2,0,1],[92,40,10,20,12,1],[34,60,14,26,0,.7]],
   [[66,-5,22,110,6,.8],[54,30,38,40,-4,1],[92,15,1.2,28,0,1],[50,70,24,22,0,1],[58,8,14,12,0,1],[48,0,.2,100,0,1],[84,76,14,9,0,1],[88,-4,16,24,0,.8]],
   [[40,62,70,30,-4,.9],[52,12,44,18,0,1],[52,80,12,1.2,0,1],[78,8,20,16,0,1],[50,50,10,12,0,1],[48,22,48,.2,0,1],[86,60,14,10,-8,1],[92,70,12,30,0,.7]],
   [[52,6,22,30,0,.85],[76,6,18,22,0,1],[76,32,12,1.2,0,1],[52,72,20,20,0,1],[74,60,22,16,0,1],[50,50,44,.2,0,1],[86,36,10,26,0,1],[58,38,18,30,0,.6]],
   [[-6,-10,48,40,-8,.8],[8,18,84,64,0,1],[8,12,10,1.2,0,1],[72,70,26,26,-5,1],[2,66,14,26,0,1],[8,88,84,.2,0,1],[78,4,16,10,0,1],[86,30,16,50,0,.7]]];
  var BP=[0,1,2,3,1,0,3,2,1,4,4,2,2,0,3,1,4,2,0,4,4,4,0,1,2];
  function bgTo(k){
    var m=MD[k],b=BG[m==='c'?4:BP[k]];
    [].forEach.call($('scn').children,function(el,j){
      var r=b[j],x=r[0],rot=r[4];
      if(m==='l'){x=100-r[0]-r[2];rot=-rot}
      el.style.left=x+'vw';el.style.top=r[1]+'vh';el.style.width=r[2]+'vw';el.style.height=r[3]+'vh';
      el.style.transform='rotate('+rot+'deg)';el.style.opacity=r[5];el.style.transitionDelay=(j*.05)+'s';
    });
  }
  function fxTo(k){
    var m=MD[k];
    document.body.style.setProperty('--tc1',PAL[k][0]);document.body.style.setProperty('--tc2',PAL[k][1]);fxEl.style.setProperty('--c1',PAL[k][0]);fxEl.style.setProperty('--c2',PAL[k][1]);
    fxEl.style.setProperty('--fx',m==='l'?'27vw':m==='c'?'50vw':'73vw');
    bgTo(k);
  }

  // ===== hình khối theo nội dung: ảnh được cắt thành biểu đồ / hình minh hoạ cho từng slide =====
  var NT=8,RB='inset(0 round 999px 999px 0 0)',CIR='circle(50%)',HOLE='radial-gradient(circle,transparent 41%,#000 42%)',PILL='inset(0 round 999px)',ST='inset(0)';
  var ARW=[[60,0],[100,0],[100,40],[84,24],[16,92],[4,80],[68,16]],CHV=[[0,0],[60,0],[100,50],[60,100],[0,100],[40,50]],
      HEX=[[50,0],[100,25],[100,75],[50,100],[0,75],[0,25]],TRI=[[50,0],[100,100],[0,100]],DIA=[[50,0],[100,50],[50,100],[0,50]],
      PG=[[0,14],[35,7],[70,4],[100,8],[100,94],[70,92],[35,96],[0,100]],RIB=[[0,0],[100,0],[100,100],[50,80],[0,100]],
      CHK=[[6,54],[20,40],[40,60],[78,14],[94,28],[40,88]];
  function poly(a,f){return 'polygon('+a.map(function(q){return (f?100-q[0]:q[0])+'% '+q[1]+'%'}).join(',')+')'}
  function pie(a0,a1){var p=['50% 50%'],n=Math.ceil((a1-a0)/12);
    for(var i=0;i<=n;i++){var a=(a0+(a1-a0)*i/n-90)*Math.PI/180;p.push((50+50*Math.cos(a)).toFixed(1)+'% '+(50+50*Math.sin(a)).toFixed(1)+'%')}
    return 'polygon('+p.join(',')+')'}
  function bub(f,left){var r=14,p=[],i,a,arc=function(cx,cy,a0){for(i=0;i<=4;i++){a=(a0+i*22.5)*Math.PI/180;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}};
    arc(100-r,r,-90);arc(100-r,84-r,0);p.push([34,84],[14,100],[14,84]);arc(r,84-r,90);arc(r,r,180);
    if(!left)p=p.map(function(q){return [100-q[0],q[1]]});return poly(p,f)}
  // vòng 6 mảnh: ops = độ sáng từng mảnh, rot = góc xoay (cửa sổ cắt xoay trên ảnh đứng yên)
  function ring(x,y,d,ops,rot){return [0,1,2,3,4,5].map(function(i){return [x,y,d,d,'',HOLE,ops[i],1,[i*60,i*60+60],rot]})}
  function hexes(cx,cy){var w=19.05,h=22,o=[[0,0],[w,0],[-w,0],[w/2,.75*h],[-w/2,.75*h],[w/2,-.75*h],[-w/2,-.75*h]];
    return o.map(function(q){return [cx+q[0]-8.9,cy+q[1]-10.25,17.8,20.5,poly(HEX,0),'',1,2]})}
  function bars(x0,step,w,base,hs,clip){return hs.map(function(h,i){return [x0+i*step,base-h,w,h,clip]})}
  // mỗi hàm trả về [các ô ảnh (tối đa 8), các ô kính (tối đa 4)]
  // [x,y,rộng,cao,clip,mask,độ đậm,đơn vị(1: rộng/cao theo vmin, 2: tất cả theo vmin),[góc đầu,góc cuối],góc xoay]
  var S=[
   function(f){return [bars(6,6.6,5.4,84,[18,26,36,46,58,72],RB),[[4,84.8,42,.9],[40.5,3,7,12,poly(ARW,f)]]]},                       // cột tăng dần
   function(f){return [[0,1,2,3,4].map(function(i){return [4+i*8.5,35,13,30,poly(CHV,f)]}),[[4,71,40,.6]]]},                       // mũi tên hành động
   function(f){return [ring(1.5,4,34,[1,1,1,1,1,1],30).concat([[80,64,30,30,CIR,'',1,1]]),[[2,82,16,.8]]]},                       // vòng 6 mảnh (nhỏ)
   function(f){return [ring(5,17,66,[1,1,.18,.18,.18,.18],0),[]]},                                                                // 2/6 sáng
   function(f){return [ring(5,17,66,[1,1,1,1,.18,.18],-120),[]]},                                                                 // 4/6 sáng
   function(f){return [ring(5,17,66,[1,1,1,1,1,1],-240),[]]},                                                                     // 6/6 sáng
   function(f){return [[[4,24,21,52,poly(PG,f)],[25,24,21,52,poly(PG,!f)]],[]]},  // cuốn sách mở + dải đánh dấu + dấu tick
   function(f){return [[[4,14,33,36,bub(f,true)],[20,50,27,27,bub(f,false)]],[[38,40,8,5,PILL]]]},                                // bong bóng lời nói
   function(f){return [hexes(32,50),[]]},                                                                                          // tổ ong 7 mảnh
   function(f){return [[[2,6,26,26,CIR,'',1,1],[80,60,30,30,poly(TRI,0),'',1,1],[84,6,22,22,poly(DIA,0),'',1,1],[2,70,16,16,'inset(0 round 24%)',1,1]],[]]}, // tròn / tam giác / thoi / bo góc
   function(f){return [bars(2,3.6,3.2,88,[20,20,20],RB).concat([[90,10,5,78,RB]]),[[2,88.5,12,.7]]]},                             // 3 cột như nhau, 1 cột khác biệt
   function(f){return [bars(6,8,8,84,[16,28,40,52,64],ST),[[40,6,8,14,poly(ARW,f)],[4,84.8,42,.9]]]}                               // bậc thang
  ,
   function(f){var T=[0,1,2].map(function(i){return [2,14+i*26,11,11,CIR,'',1,1]}).concat([0,1,2,3,4].map(function(i){return [89,8+i*18,8,8,CIR,'',1,1]}));return [T,[]]},   // 3 chuyên mục + 5 mục phụ
   function(f){return [bars(8,17,14,82,[62,44],RB).concat([[30,10,9,9,CIR,'',1,1]]),[[6,82.8,32,.8]]]},                       // chuyên mục 1: hai vòm
   function(f){return [[[4,18,30,34,bub(f,true)],[16,52,28,26,bub(f,false)]],[[38,44,8,5,PILL]]]},                               // chuyên mục 2: hai bong bóng
   function(f){return [[[8,27,39.8,46,poly(HEX,0),'',1,2],[49,14,17.3,20,poly(HEX,0),'',1,2],[50,56,13,15,poly(HEX,0),'',1,2]],[]]}, // chuyên mục 3: một ô lớn
   function(f){return [[],[]]},                                                                                               // câu hỏi mảnh ghép (tự dựng bằng DOM)
   function(f){return [ring(5,17,66,[1,1,1,1,1,1],60),[]]},                                                                    // tổng kết 1: vòng đủ sáng
   function(f){return [[0,1,2,3,4].map(function(i){return [5,14+i*15.5,[40,35,30,26,21][i],9,PILL]}),[]]},                     // tổng kết 2: 5 thanh ngang
   function(f){return [[[-10,28,44,44,CIR,'',1,1],[84,8,38,38,poly(DIA,0),'',1,1]],[]]},                                       // tổng kết 3
   function(f){return [ring(-4,-6,34,[1,1,1,1,1,1],0).concat([[82,66,26,26,CIR,'',1,1]]),[]]},                                 // cảm ơn
   function(f){return [[],[]]}                                                                                                 // kết + after credit
,
   function(f){return [ring(5,17,66,[1,1,1,1,1,1],30),[]]},                                                                    // mục 1: vòng đủ sáng
   function(f){return [bars(8,17,14,82,[56,40],RB).concat([[34,8,16,18,bub(f,false)]]),[[6,82.8,32,.8]]]},                      // mục 2: hai vòm + bong bóng
   function(f){return [[[8,27,39.8,46,poly(HEX,0),'',1,2],[49,14,17.3,20,poly(HEX,0),'',1,2],[50,56,13,15,poly(HEX,0),'',1,2]],[]]} // mục 3: ô lục giác
];
  var EN=['grow','march','spinin','spin','spin','spin','book','pop','assemble','spinin','grow','grow','pop','grow','pop','assemble','side','spinin','march','spinin','spinin','side','spinin','grow','assemble'],
      EX=['drop','march','burst','burst','burst','burst','side','side','burst','side','drop','side','burst','drop','side','burst','side','burst','march','side','burst','side','burst','drop','burst'];
  var FZ=[[.5,.5,1],[.2,.6,1.1],[.5,.9,1.3],[.5,.8,1.2],[.45,.8,1.2],[.5,.7,1.1],[.15,.3,1.2],[.5,.5,1.2],[.4,.6,1.3],[.6,.2,1.1],[.5,.8,1.4],[.5,.5,1.1],[.5,.5,1.2],[.3,.6,1.2],[.6,.5,1.3],[.5,.6,1.2],[.5,.5,1.1],[.4,.7,1.2],[.5,.4,1.2],[.6,.5,1.1],[.5,.7,1.3],[.5,.5,1.1],[.5,.5,1.2],[.3,.6,1.2],[.5,.6,1.2]],CUR=[];
  function geo(e){var W=innerWidth,H=innerHeight,m=Math.min(W,H)/100,u=e[7]||0;
    return {x:u===2?e[0]*m:e[0]*W/100,y:u===2?e[1]*m:e[1]*H/100,w:u?e[2]*m:e[2]*W/100,h:u?e[3]*m:e[3]*H/100}}
  // ----- ảnh trong khung: assets/khung/01.jpg ... 20.jpg (số = số slide). Thiếu ảnh thì khung lấy ảnh nền -----
  var FR=[],GL={},VN={};
  ['vom-to','vom-nho','bong-bong','sach','bong1','bong2','luc1','luc2','luc3','luc4','vai-do','halong'].forEach(function(n){var im=new Image();im.onload=function(){VN[n]=VN[n.replace('-','')]={url:'url("assets/'+n+'.jpg")',r:im.naturalWidth/im.naturalHeight};if(i>=7&&i<=16&&CUR)layout(i,'morph')};im.src='assets/'+n+'.jpg'});
  (function(){var im=new Image();im.onload=function(){GL.url='url("assets/vong.jpg")';GL.r=im.naturalWidth/im.naturalHeight;if(i>=2&&i<=6&&CUR)layout(i,'morph')};im.src='assets/vong.jpg'})();
  sl.forEach(function(s,k){var im=new Image(),p='assets/khung/'+('0'+(k+1)).slice(-2)+'.jpg';
    im.onload=function(){FR[k]={url:'url("'+p+'")',r:im.naturalWidth/im.naturalHeight};if(k===i&&CUR)layout(k,'morph')};im.src=p});
  function build(k){
    var W=innerWidth,H=innerHeight,f=MD[k]==='l',sp_=S[k](f),e=[],out=[],b=[1e9,1e9,-1e9,-1e9],z=FZ[k],j,g;
    for(j=0;j<NT;j++)e.push(sp_[0][j]||null);for(j=0;j<4;j++)e.push(sp_[1][j]||null);
    for(j=0;j<e.length;j++){
      if(!e[j]){out.push(null);continue}
      g=geo(e[j]);if(f)g.x=W-g.x-g.w;
      g.clip=e[j][4]===RB?'inset(0 round '+(g.w/2)+'px '+(g.w/2)+'px 0 0)':(e[j][4]||'none');g.mask=e[j][5]||'none';g.op=e[j][6]==null?1:e[j][6];g.sl=e[j][8]||null;g.rot=e[j][9]||0;out.push(g);
      if(j<NT){b[0]=Math.min(b[0],g.x);b[1]=Math.min(b[1],g.y);b[2]=Math.max(b[2],g.x+g.w);b[3]=Math.max(b[3],g.y+g.h)}
    }
    // slide 1 có ảnh riêng: các cột cao gần bằng nhau để không cắt mất người, ảnh canh theo đúng vùng cột
    if(!k&&FR[0]){
      var bars=out.filter(function(g,j){return g&&j<NT&&g.h>g.w*1.2}).sort(function(p,q){return p.x-q.x});
      if(bars.length>1){
        var base=Math.max.apply(null,bars.map(function(g){return g.y+g.h})),top=Math.max.apply(null,bars.map(function(g){return g.h}));
        bars.forEach(function(g,n){g.h=top*(.76+.24*n/(bars.length-1));g.y=base-g.h});
        b=[bars[0].x,base-top,bars[bars.length-1].x+bars[bars.length-1].w,base];z=[.5,.5,1];
      }
    }
    // slide 2 có ảnh riêng: mũi tên cao hơn để thấy được nhiều ảnh hơn
    if(k===1&&FR[1]){
      var arr=out.filter(function(g,j){return g&&j<NT&&g.h>60});
      if(arr.length){
        arr.forEach(function(g){g.y-=g.h*.18;g.h*=1.36});
        b=[Math.min.apply(null,arr.map(function(g){return g.x})),Math.min.apply(null,arr.map(function(g){return g.y})),Math.max.apply(null,arr.map(function(g){return g.x+g.w})),Math.max.apply(null,arr.map(function(g){return g.y+g.h}))];z=[.5,.3,1];
      }
    }
    var gw=b[2]-b[0],gh=b[3]-b[1],NW=FR[k]?708*FR[k].r:1418,sc_=Math.max(gw/NW,gh/708)*z[2],iw=NW*sc_,ih=708*sc_,ix=b[0]+(gw-iw)*z[0],iy=b[1]+(gh-ih)*z[1];
    out.forEach(function(g,j){if(g&&j<NT){g.bs=iw+'px '+ih+'px';g.bp=(ix-g.x)+'px '+(iy-g.y)+'px'}});
    // slide 3: vòng và hình tròn nằm xa nhau nên mỗi hình hiện trọn ảnh riêng của nó
    if(k===2&&FR[2])out.forEach(function(g,j){if(g&&j<NT){var q=Math.max(g.w/FR[2].r,g.h),w=q*FR[2].r;g.bs=w+'px '+q+'px';g.bp=(g.w-w)/2+'px '+(g.h-q)/2+'px'}});
    // slide 3: vòng 6 mảnh dùng ảnh vong.jpg, hình tròn giữ ảnh khung/03.jpg
    if(k===2&&GL.r)out.forEach(function(g,j){if(g&&j<6){var q=Math.max(g.w/GL.r,g.h),w=q*GL.r;g.img=GL.url;g.bs=w+'px '+q+'px';g.bp=(g.w-w)/2+'px '+(g.h-q)/2+'px'}});
    // slide 8: mỗi ô có ảnh riêng: [số ô, ảnh, tâm ngang]
    if(k===7)[[0,'vom-to',.5],[1,'vom-nho',.47],[2,'bong-bong',.5]].forEach(function(o){var v=VN[o[1]],gv=out[o[0]];
      if(v&&gv){var qv=Math.max(gv.w/v.r,gv.h),wv=qv*v.r;gv.img=v.url;gv.bs=wv+'px '+qv+'px';gv.bp=(gv.w/2-o[2]*wv)+'px '+(gv.h-qv)/2+'px'}});
    // slide 9: quyển sách mở dùng ảnh sach.jpg trải liền qua hai trang
    if(k===8&&VN.sach&&out[0]&&out[1]){var v9=VN.sach,x0=Math.min(out[0].x,out[1].x),y0=Math.min(out[0].y,out[1].y),x1=Math.max(out[0].x+out[0].w,out[1].x+out[1].w),y1=Math.max(out[0].y+out[0].h,out[1].y+out[1].h),
      q9=Math.max((x1-x0)/v9.r,y1-y0),w9=q9*v9.r,ix9=x0+(x1-x0-w9)/2,iy9=y0+(y1-y0-q9)/2;
      [0,1].forEach(function(j){var g=out[j];g.img=v9.url;g.bs=w9+'px '+q9+'px';g.bp=(ix9-g.x)+'px '+(iy9-g.y)+'px'})}
    // slide 10: hai bong bóng đổi thành hai hình tròn (lớn + nhỏ), mỗi hình một ảnh
    if(k===9&&out[0]&&out[1]){var mv=Math.min(W,H)/100;
      [[0,'bong1',.46,.45,48,78,40],[1,'bong2',.45,.5,30,57,68]].forEach(function(o){var v=VN[o[1]],d=o[4]*mv,gv=out[o[0]];
        gv.x=o[5]*W/100-d/2;gv.y=o[6]*H/100-d/2;gv.w=d;gv.h=d;gv.clip='circle(50%)';gv.nb=1;gv.mask='none';gv.sl=null;gv.rot=0;
        if(v){var qv=Math.max(d/v.r,d),wv=qv*v.r;gv.img=v.url;gv.bs=wv+'px '+qv+'px';gv.bp=(d/2-o[2]*wv)+'px '+(d-qv)/2+'px'}});
      out[NT]=null}
    // slide 11: ba ô lục giác, mỗi ô một ảnh [số ô, ảnh, tâm ngang, tâm dọc]
    if(k===10)[[0,'luc3',.5,.5],[1,'luc1',.55,.5],[2,'luc2',.5,.55]].forEach(function(o){var v=VN[o[1]],gv=out[o[0]];
      if(v&&gv){var qv=Math.max(gv.w/v.r,gv.h),wv=qv*v.r;gv.img=v.url;gv.bs=wv+'px '+qv+'px';gv.bp=(gv.w/2-o[2]*wv)+'px '+(gv.h/2-o[3]*qv)+'px'}});
    // slide 12: tổ ong 7 ô ghép thành một lục giác lớn, ảnh luc4.jpg trải liền qua cả cụm
    if(k===11&&VN.luc4){var v12=VN.luc4,hs=out.slice(0,7).filter(Boolean);
      if(hs.length){var X0=Math.min.apply(null,hs.map(function(g){return g.x})),Y0=Math.min.apply(null,hs.map(function(g){return g.y})),X1=Math.max.apply(null,hs.map(function(g){return g.x+g.w})),Y1=Math.max.apply(null,hs.map(function(g){return g.y+g.h})),
        q12=Math.max((X1-X0)/v12.r,Y1-Y0),w12=q12*v12.r,ix12=X0+(X1-X0-w12)*.5,iy12=Y0+(Y1-Y0-q12)*.55;
        hs.forEach(function(g){g.img=v12.url;g.bs=w12+'px '+q12+'px';g.bp=(ix12-g.x)+'px '+(iy12-g.y)+'px'})}}
    // slide 16: vòng 6 mảnh dùng ảnh vai-do.jpg
    if(k===15&&VN.vaido)out.forEach(function(g,j){if(g&&j<6){var v=VN.vaido,q=Math.max(g.w/v.r,g.h),w=q*v.r;g.img=v.url;g.bs=w+'px '+q+'px';g.bp=(g.w-w)/2+'px '+(g.h-q)/2+'px'}});
    // slide 17: 5 thanh bậc thang dùng ảnh vịnh Hạ Long halong.jpg trải liền qua cả cụm
    if(k===16&&VN.halong){var v17=VN.halong,bs17=out.slice(0,5).filter(Boolean);
      if(bs17.length){var A0=Math.min.apply(null,bs17.map(function(g){return g.x})),B0=Math.min.apply(null,bs17.map(function(g){return g.y})),A1=Math.max.apply(null,bs17.map(function(g){return g.x+g.w})),B1=Math.max.apply(null,bs17.map(function(g){return g.y+g.h})),
        q17=Math.max((A1-A0)/v17.r,B1-B0),w17=q17*v17.r,ix17=A0+(A1-A0-w17)*.45,iy17=B0+(B1-B0-q17)*.5;
        bs17.forEach(function(g){g.img=v17.url;g.bs=w17+'px '+q17+'px';g.bp=(ix17-g.x)+'px '+(iy17-g.y)+'px'})}}
    // slide 4-7: vòng/khối dùng ảnh vong.jpg phủ trọn cụm khi chưa có ảnh khung riêng
    if(k>=3&&k<=6&&!FR[k]&&GL.r){var cw_=b[2]-b[0],ch_=b[3]-b[1],q2=Math.max(cw_/GL.r,ch_),w2=q2*GL.r,ox=b[0]+(cw_-w2)/2,oy=b[1]+(ch_-q2)/2;
      out.forEach(function(g,j){if(g&&j<NT){g.img=GL.url;g.bs=w2+'px '+q2+'px';g.bp=(ox-g.x)+'px '+(oy-g.y)+'px'}})}
    return out;
  }
  function pieS(a0,a1){return pie(a0,a1)}
  // ----- các kiểu chuyển cảnh -----
  function ctr(){var x=0,y=0,n=0;tiles.forEach(function(el){var r=el.getBoundingClientRect();if(r.width>2&&parseFloat(el.style.opacity)>0){x+=r.left+r.width/2;y+=r.top+r.height/2;n++}});return n?[x/n,y/n]:[innerWidth/2,innerHeight/2]}
  function vec(el,cx,cy,j){var r=el.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,L=Math.hypot(dx,dy),a;
    if(el._sl){a=((el._sl[0]+el._sl[1])/2+(el._rotv||0)-90)*Math.PI/180;return [Math.cos(a),Math.sin(a)]}
    if(L<4){a=j*1.05;return [Math.cos(a),Math.sin(a)]}return [dx/L,dy/L]}
  function exitT(el,j,st,c){
    var W=innerWidth,H=innerHeight,m=Math.min(W,H),v=vec(el,c[0],c[1],j),sg=j%2?1:-1,r;
    if(st==='burst')return ['translate('+v[0]*m*.75+'px,'+v[1]*m*.75+'px) rotate('+sg*85+'deg) scale(1.2)','transform .62s cubic-bezier(.6,0,.9,.4) '+j*.02+'s,opacity .35s ease '+(.1+j*.02)+'s'];
    if(st==='drop')return ['translateY('+H*.85+'px) rotate('+sg*10+'deg)','transform .62s cubic-bezier(.6,0,.9,.4) '+j*.03+'s,opacity .35s ease '+(.12+j*.03)+'s'];
    if(st==='march')return ['translateX('+W*.45+'px)','transform .6s cubic-bezier(.6,0,.9,.4) '+j*.04+'s,opacity .35s ease '+(.12+j*.04)+'s'];
    r=el.getBoundingClientRect();
    return ['translate('+((r.left+r.width/2<W/2?-1:1)*30)+'vw,'+(j%2?14:-14)+'vh) scale(2.2)','transform .6s cubic-bezier(.6,0,.9,.4),opacity .45s ease'];
  }
  function enterT(el,j,st,cx,cy,f){
    var W=innerWidth,H=innerHeight,m=Math.min(W,H),g=CUR[j]||{x:0,y:0,w:0,h:0},sg=j%2?1:-1,d=j*.08,e='cubic-bezier(.16,.84,.3,1)',dx,dy,L;
    el.style.transformOrigin='50% 50%';
    if(st==='grow'){el.style.transformOrigin='50% 100%';return ['scaleY(0)','transform .95s '+e+' '+(.05+d)+'s,opacity .25s ease '+(.05+d)+'s']}
    if(st==='march')return ['translateX('+(-W*.45)+'px)','transform 1s '+e+' '+d+'s,opacity .5s ease '+d+'s'];
    if(st==='spinin')return ['rotate(-160deg) scale(.15)','transform 1.2s '+e+' '+d*.6+'s,opacity .6s ease '+d*.6+'s'];
    if(st==='pop')return ['scale(0)','transform .85s cubic-bezier(.34,1.56,.64,1) '+(.05+j*.14)+'s,opacity .2s ease '+(.05+j*.14)+'s'];
    if(st==='assemble'){dx=g.x+g.w/2-cx;dy=g.y+g.h/2-cy;L=Math.hypot(dx,dy)||1;
      return ['translate('+dx/L*m*.8+'px,'+dy/L*m*.8+'px) rotate('+sg*100+'deg) scale(.35)','transform 1.25s '+e+' '+d*.7+'s,opacity .6s ease '+d*.7+'s']}
    if(st==='book'){var fl=MD[i]==='l',o=j===0?(fl?'0% 50%':'100% 50%'):j===1?(fl?'100% 50%':'0% 50%'):'50% 0%';
      el.style.transformOrigin=o;return [j<2?'scaleX(0)':j===2?'scaleY(0)':'scale(0)','transform 1s '+e+' '+(j<2?.05+j*.15:.6)+'s,opacity .3s ease '+(j<2?.05+j*.15:.6)+'s']}
    return ['translate('+((g.x+g.w/2<W/2?-1:1)*50)+'vw,'+(j%2?20:-20)+'vh) scale(1.8)','transform 1.2s '+e+' '+(.05+Math.min(j,5)*.1)+'s,opacity .8s ease '+(.05+Math.min(j,5)*.1)+'s'];
  }
  function spinAnim(el,sl,r0,r1,D,dur){var t0=performance.now();
    (function f(){var p=Math.min(1,(performance.now()-t0)/dur),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,r=r0+(r1-r0)*e,
      a=((sl[0]+sl[1])/2+r-90)*Math.PI/180,rad=D*Math.sin(Math.PI*p);
      el.style.clipPath=pieS(sl[0]+r,sl[1]+r);el._rotv=r;
      el.style.transform=p<1?'translate('+Math.cos(a)*rad+'px,'+Math.sin(a)*rad+'px)':'none';
      if(p<1)requestAnimationFrame(f)})();
  }
  function sweepAnim(el,sl,r0,r1,D,dur,delay){var t0=performance.now()+delay,bk=function(x){var c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
    (function f(){var p=Math.max(0,Math.min(1,(performance.now()-t0)/dur)),e=bk(p),r=r0+(r1-r0)*e-95*(1-e),
      a=((sl[0]+sl[1])/2+r-90)*Math.PI/180,rad=D*Math.sin(Math.PI*p),sc=1+.07*Math.sin(Math.PI*p);
      el.style.clipPath=pieS(sl[0]+r,sl[1]+r);el._rotv=r1;
      el.style.transform=p<1?'translate('+Math.cos(a)*rad+'px,'+Math.sin(a)*rad+'px) scale('+sc+')':'none';
      if(p<1)requestAnimationFrame(f);else el.style.clipPath=pieS(sl[0]+r1,sl[1]+r1)})();
  }
  function convergeAnim(el,sl,r0,r1,D,dur,delay){var t0=performance.now()+delay,op=el._o;
    el.style.opacity=0;
    (function f(){var p=Math.max(0,Math.min(1,(performance.now()-t0)/dur)),e=1-Math.pow(1-p,4),r=r0+(r1-r0)*e+170*(1-e),
      a=((sl[0]+sl[1])/2+r1-90)*Math.PI/180,rad=D*(1-e),sc=.55+.45*e;
      el.style.clipPath=pieS(sl[0]+r,sl[1]+r);el._rotv=r1;el.style.opacity=op*Math.min(1,p*4);
      el.style.transform=p<1?'translate('+Math.cos(a)*rad+'px,'+Math.sin(a)*rad+'px) scale('+sc+')':'none';
      if(p<1)requestAnimationFrame(f);else{el.style.clipPath=pieS(sl[0]+r1,sl[1]+r1);el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},1000)}})();
  }
  function bookClear(){
    if(window._bkfx){window._bkfx.forEach(function(e){e.remove()});window._bkfx=null}
    tiles.forEach(function(el){if(el._bk){el._bk.forEach(function(a){a.cancel()});el._bk=null}});
  }
  function bookFx(){
    var a=CUR[0],b=CUR[1];if(!a||!b)return;
    var x0=Math.min(a.x,b.x),y0=Math.min(a.y,b.y),x1=Math.max(a.x+a.w,b.x+b.w),y1=Math.max(a.y+a.h,b.y+b.h),w=x1-x0,h=y1-y0,sx=(a.x<b.x?a.x+a.w:b.x+b.w),mk=function(css){var d=document.createElement('div');d.style.cssText='position:fixed;pointer-events:none;'+css;document.body.appendChild(d);return d};
    var halo=mk('z-index:0;left:'+(x0-w*.35)+'px;top:'+(y0-h*.35)+'px;width:'+w*1.7+'px;height:'+h*1.7+'px;background:radial-gradient(ellipse at center,rgba(255,170,90,.55),rgba(226,86,62,.22) 40%,transparent 68%);opacity:0'),
        spine=mk('z-index:3;left:'+(sx-1.5)+'px;top:'+y0+'px;width:3px;height:'+h+'px;background:linear-gradient(transparent,rgba(255,210,150,1) 20%,rgba(255,210,150,1) 80%,transparent);box-shadow:0 0 22px 6px rgba(255,160,90,.75);opacity:0;transform-origin:50% 50%'),
        box=mk('z-index:3;left:'+x0+'px;top:'+y0+'px;width:'+w+'px;height:'+h+'px;overflow:hidden'),
        shine=document.createElement('div');
    shine.style.cssText='position:absolute;top:-10%;left:0;width:22%;height:120%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-160%) skewX(-18deg);opacity:0';box.appendChild(shine);
    window._bkfx=[halo,spine,box];
    halo.animate([{opacity:0,transform:'scale(.55)'},{opacity:1,transform:'scale(1.05)',offset:.55},{opacity:.5,transform:'scale(1)'}],{duration:2600,easing:'ease-out',fill:'forwards'});
    spine.animate([{opacity:0,transform:'scaleY(.05)'},{opacity:1,transform:'scaleY(1)',offset:.35},{opacity:.9,offset:.6},{opacity:0,transform:'scaleY(1)'}],{duration:1900,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
    shine.animate([{opacity:0,transform:'translateX(-160%) skewX(-18deg)'},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0,transform:'translateX(560%) skewX(-18deg)'}],{duration:1500,delay:1250,easing:'ease-in-out',fill:'both'});
  }
  function bookOpen(el,j,fl){
    el.style.transformOrigin=j===0?(fl?'0% 50%':'100% 50%'):(fl?'100% 50%':'0% 50%');
    var sg=(j===0?1:-1)*(fl?-1:1),P='perspective(1500px) ';
    var open=el.animate([{transform:P+'rotateY('+(sg*88)+'deg) scale(.9)',opacity:0,filter:'brightness(.5)'},{transform:P+'rotateY('+(sg*-9)+'deg) scale(1.03)',opacity:1,filter:'brightness(1.6)',offset:.72},{transform:P+'rotateY(0deg) scale(1)',opacity:1,filter:'brightness(1)'}],{duration:1600,delay:j*190,easing:'cubic-bezier(.22,.8,.24,1)',fill:'backwards'});
    var bob=el.animate([{transform:'translateY(0px) rotateZ(0deg)'},{transform:'translateY(-7px) rotateZ('+(sg*.35)+'deg)'},{transform:'translateY(0px) rotateZ(0deg)'}],{duration:4200,delay:1900+j*350,iterations:Infinity,easing:'ease-in-out'});
    el._bk=[open,bob];
  }
  function clip(k){
    var c=C[k],W=innerWidth,H=innerHeight,m=Math.min(W,H)/100,w=c[2]*m,h=c[3]*m,cx=MD[k]==='l'?100-c[0]:MD[k]==='c'?50:c[0],x=cx*W/100,y=c[1]*H/100,
        mn=Math.min(w,h)/2,t=c[4],r=t==='c'?[mn,mn,mn,mn]:t==='a'?[w/2,w/2,3,3]:t==='l'?[mn,3,mn,3]:t==='b'?(MD[k]==='l'?[mn*.7,mn*.7,3,mn*.7]:[mn*.7,mn*.7,mn*.7,3]):[3,3,3,3];
    return 'inset('+(y-h/2)+'px '+(W-x-w/2)+'px '+(H-y-h/2)+'px '+(x-w/2)+'px round '+r.join('px ')+'px)';
  }
  function settle(s){s.classList.add('nt');s.classList.remove('on','out');void s.offsetWidth;s.classList.remove('nt')}
  window.__setCalm=function(on){calm=on;bookClear()};
  function hud(k){n.textContent=('0'+(k+1)).slice(-2)+' / '+N;pg.style.setProperty('--w',(k/(N-1)*100)+'%')}

  // bóng loáng: mỗi ô nhận một bộ thông số riêng (góc, độ đậm, tốc độ, độ trễ, kiểu) để không bị đồng bộ
  function gloss(el,j,k){
    var n=k*17+j*5+3,r=function(a){var x=Math.sin(n*12.9898+a*78.233)*43758.5453;return x-Math.floor(x)},st=el.style;
    el.setAttribute('data-gl',(j+k+Math.floor(r(1)*3))%4);
    st.setProperty('--ga',(105+r(2)*75).toFixed(0)+'deg');st.setProperty('--g1',(.08+r(3)*.16).toFixed(2));st.setProperty('--gs',(22+r(4)*38).toFixed(0)+'%');
    st.setProperty('--sa',(95+r(5)*50).toFixed(0)+'deg');st.setProperty('--si',(.16+r(6)*.26).toFixed(2));st.setProperty('--sd',(5+r(7)*6).toFixed(1)+'s');
    st.setProperty('--sl','-'+(r(8)*10).toFixed(1)+'s');st.setProperty('--bd',(6+r(9)*6).toFixed(1)+'s');st.setProperty('--bl','-'+(r(10)*6).toFixed(1)+'s');
  }

  // ----- ánh sáng giả lập (một hướng sáng, mỗi cụm một kiểu bóng, cả cụm đồng bộ) -----
  var LI=0,LA=118,LDX=Math.sin(LA*Math.PI/180),LDY=-Math.cos(LA*Math.PI/180),LD=null,LT=0,LE=1,LW=80;
  function lightTarget(){
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    CUR.forEach(function(g){if(g){x0=Math.min(x0,g.x);y0=Math.min(y0,g.y);x1=Math.max(x1,g.x+g.w);y1=Math.max(y1,g.y+g.h)}});
    if(x1<x0)return;
    LE=Math.abs((x1-x0)*LDX)+Math.abs((y1-y0)*LDY);
    LT=(x0+x1)/2*LDX+(y0+y1)/2*LDY-LE*.1;          // vệt sáng đi qua gần giữa cụm, lệch về phía nguồn sáng
    LW=Math.max(36,Math.min(130,Math.hypot(x1-x0,y1-y0)*.05));
    if(LD===null)LD=LT;
  }
  var lt=0;
  (function lp(t){
    var dt=Math.min(400,t-lt);lt=t;
    if(LD!==null){
      LD+=(LT-LD)*(1-Math.exp(-dt/350));
      var mo=0;
      tiles.forEach(function(el){
        if(!(parseFloat(el.style.opacity)>0)||!el.offsetWidth){el._pr=null;return}
        var r=el.getBoundingClientRect(),m=getComputedStyle(el).transform,rot=0;
        if(el._pr)mo=Math.max(mo,Math.abs(r.left-el._pr[0])+Math.abs(r.top-el._pr[1])+(Math.abs(r.width-el._pr[2])+Math.abs(r.height-el._pr[3]))*.5);
        el._pr=[r.left,r.top,r.width,r.height];
        if(m&&m!=='none'){var q=new DOMMatrix(m);rot=Math.atan2(q.b,q.a)*180/Math.PI}
        el.style.setProperty('--d',(LD-((r.left+r.width/2)*LDX+(r.top+r.height/2)*LDY)).toFixed(1)+'px');
        el.style.setProperty('--w',LW.toFixed(0)+'px');el.style.setProperty('--la',(LA-rot).toFixed(1)+'deg');
      });
      mo=mo*16.7/Math.max(8,dt);var tg=Math.max(0,Math.min(1,(mo-.5)/4));      // có chuyển động -> sáng lên nhanh; dừng -> mờ dần rồi tắt hẳn
      LI+=(tg-LI)*(1-Math.exp(-dt/(tg>LI?70:420)));if(LI<.004)LI=0;
      tiles.forEach(function(el){el.style.setProperty('--gi',LI.toFixed(3))});
    }
    requestAnimationFrame(lp);
  })(0);
  function rect(el,j,k,nc){
    var g=CUR[j];
    if(!g){el.style.width='0px';el.style.height='0px';el._o=0;el._sl=null;return}
    el.style.left=g.x+'px';el.style.top=g.y+'px';el.style.width=g.w+'px';el.style.height=g.h+'px';
    el._o=g.op;el._sl=g.sl;
    if(!nc){el.style.clipPath=g.sl?pieS(g.sl[0]+g.rot,g.sl[1]+g.rot):g.clip;el._rotv=g.sl?g.rot:0}
    el.style.webkitMaskImage=el.style.maskImage=g.mask;
    if(j<NT){var nb_=g.nb||/^(inset|circle)\(/.test(g.clip||'');el.style.border=nb_?'0':'';el.style.boxShadow=nb_?'none':'';el.style.backgroundImage=g.img?g.img:FR[k]?FR[k].url:'';el.style.backgroundSize=g.bs;el.style.backgroundPosition=g.bp}
  }
  // bố cục trên màn hình: đổi mượt (morph) hoặc khối mới zoom từ ngoài vào
  function layout(k,mode,first,o){
    bookClear();CUR=build(k);lightTarget();
    if(mode==='fade'){
      tiles.forEach(function(el,j){clearTimeout(el._ft);el.style.transitionDelay='0s';el.style.transition='opacity .35s ease';el.style.opacity=0;
        el._ft=setTimeout(function(){el.style.transition='none';rect(el,j,k);el.style.transform='none';el.style.opacity=0;void el.offsetWidth;el.style.transition='opacity .8s ease '+(j*.05)+'s';el.style.opacity=el._o},380)});
      return;
    }
    if(mode==='morph'){
      tiles.forEach(function(el,j){el.style.transition='';el.style.transitionDelay=(j*.04)+'s';rect(el,j,k);el.style.transform='none';el.style.opacity=el._o});
      return;
    }
    if(mode==='spin'){      // vòng xoay: các mảnh tách ra, xoay rồi khép lại, thay vì zoom
      var m=Math.min(innerWidth,innerHeight),base='left 1.5s var(--ease),top 1.5s var(--ease),width 1.5s var(--ease),height 1.5s var(--ease),opacity .6s ease';
      tiles.forEach(function(el,j){
        var g=CUR[j],old=el._rotv||0,wasSl=!!el._sl;
        el.style.transformOrigin='50% 50%';el.style.transitionDelay='0s';
        if(g&&g.sl&&wasSl&&k===5){rect(el,j,k,true);el.style.transition='none';convergeAnim(el,g.sl,old,g.rot,m*.5,1150,Math.round(g.sl[0]/60)*110)}
        else if(g&&g.sl&&wasSl){var dl=Math.round(g.sl[0]/60)*120;rect(el,j,k,true);el.style.transition=base+',opacity .5s ease '+(dl/1000)+'s';el.style.opacity=el._o;sweepAnim(el,g.sl,old,g.rot,m*.1,1100,dl)}
        else{rect(el,j,k);el.style.transition=base+',transform .6s ease';el.style.transform='none';el.style.opacity=el._o;if(k===6&&g&&!g.sl&&j<2){bookOpen(el,j,MD[k]==='l');if(j===0)bookFx()}}
      });
      return;
    }
    var c0=first?[0,0]:ctr(),exs=EX[o==null?0:o]||'side',ens=EN[k]||'side';
    if(!first)tiles.forEach(function(el,j){var t=exitT(el,j,exs,c0);el.style.transformOrigin='50% 50%';el.style.transition=t[1];el.style.transform=t[0];el.style.opacity=0});
    setTimeout(function(){
      var cx=0,cy=0,n=0;CUR.forEach(function(g,j){if(g&&j<NT){cx+=g.x+g.w/2;cy+=g.y+g.h/2;n++}});cx/=n||1;cy/=n||1;
      tiles.forEach(function(el,j){
        el.style.transition='none';el.style.transitionDelay='0s';rect(el,j,k);
        var t=enterT(el,j,ens,cx,cy);el._tr=t[1];el.style.transform=t[0];el.style.opacity=0;
      });
      void core.offsetWidth;
      tiles.forEach(function(el,j){el.style.transition=el._tr;el.style.transform='none';el.style.opacity=el._o});
    },first?0:680);
  }
  function showCap(k){
    var c=C[k];cap.firstChild.textContent=('0'+(k+1)).slice(-2);cap.lastChild.textContent=TI[k];
    cap.style.left=(MD[k]==='l'?100-c[0]:MD[k]==='c'?50:c[0])+'vw';cap.style.top='calc('+c[1]+'vh + '+(c[3]/2)+'vmin + 2.6vh)';
    cap.style.transition='opacity .6s ease .7s';cap.style.opacity=1;
  }
  // ----- nền theo từng slide: sửa số ở đây để đổi (1 = nen1.jpg ... 9 = nen9.jpg) -----
  var NEN=[1,2,2,3,3,3,3,4,4,4,5,5,6,6,7,8,8,8,9,9],cur=1;
  function setBg(k){
    var v=NEN[k]||1;if(v===cur)return;
    var u=function(x){return 'url("'+new URL('assets/nen'+x+'.jpg',document.baseURI).href+'")'},o=document.createElement('div');
    o.className='old';o.style.backgroundImage=u(cur);document.querySelector('.cin').appendChild(o);setTimeout(function(){o.remove()},1100);
    document.documentElement.style.setProperty('--img',u(v));cur=v;
  }
  function go(d,force){
    var k=i+d;if(lock||k<0||k>=N)return;
    if(d>0&&i===QI&&!force&&QD.filter(Boolean).length<6){nag();return}
    lock=1;var o=i;i=k;fxTo(k);setTimeout(function(){setBg(k)},calm?0:680);if(o===N-1)endReset();
    var mode='zoom',sp=o>=2&&o<=6&&k>=2&&k<=6;
    sc.style.setProperty('--zin',d>0?'-1800px':'520px');sc.style.setProperty('--zout',d>0?'520px':'-1800px');
    sl.forEach(function(s,j){if(j!==o&&j!==k)settle(s)});
    sl[o].classList.remove('on');sl[o].classList.add('out');
    if(calm){settle(sl[o]);cw.className='cw '+M(k)+' s'+k;side(k);layout(k,'fade');sl[k].classList.add('on');hud(k);lock=0;return}
    cw.className='cw '+(sp?'':'small ')+M(k)+' s'+k;                              // camera tiến sâu + hình khối thu nhỏ
    if(!sp){core.style.transition='clip-path 1s cubic-bezier(.16,.84,.3,1)';core.style.clipPath=clip(k)}
    layout(k,sp?'spin':mode,false,o);if(!sp)showCap(k);
    setTimeout(function(){settle(sl[o])},750);
    setTimeout(function(){                                    // hình khối zoom to ra full
      cap.style.transition='opacity .25s ease';cap.style.opacity=0;cw.className='cw '+M(k)+' s'+k;
      core.style.transition='clip-path .7s cubic-bezier(.7,0,.84,0)';core.style.clipPath=FULL;
    },1350);
    setTimeout(function(){sl[k].classList.add('on');hud(k);side(k);endHook(k)},1950);
    setTimeout(function(){lock=0},2300);
  }

  // ----- tách chữ + gán kiểu hiện cho từng slide -----
  var TX=['scatter','mask','flip','chars','drop','focus','wipe','flip','mask','scatter','focus','wipe','mask','wipe','flip','focus','scatter','chars','drop','mask','scatter','focus','mask','wipe','flip'],
      SX=['fly','rise','rise','left','right','left','right','rise','left','rise','fly','right','rise','right','left','right','rise','left','right','rise','rise','rise','rise','right','left'],sd=7;
  function rnd(){sd=(sd*9301+49297)%233280;return sd/233280}
  function split(el){
    var wi=0,ci=0;
    (function walk(node){
      [].slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var fr=document.createDocumentFragment();
          n.textContent.normalize('NFC').split(/(\s+)/).forEach(function(part){
            if(!part)return;
            if(/^\s+$/.test(part)){fr.appendChild(document.createTextNode(' '));return}
            var w=document.createElement('span'),in_=document.createElement('span'),cs=[];
            w.className='w';w.style.setProperty('--w',wi++);in_.className='wi';
            Array.from(part).forEach(function(c){if(/[\u0300-\u036f]/.test(c)&&cs.length)cs[cs.length-1]+=c;else cs.push(c)});
            cs.forEach(function(c){var x=document.createElement('span');x.className='ch';x.textContent=c;
              x.style.setProperty('--i',ci++);x.style.setProperty('--dx',(rnd()*80-40).toFixed(1)+'vw');
              x.style.setProperty('--dy',(rnd()*70-35).toFixed(1)+'vh');x.style.setProperty('--dr',(rnd()*360-180).toFixed(0)+'deg');in_.appendChild(x)});
            w.appendChild(in_);fr.appendChild(w);
          });
          n.parentNode.replaceChild(fr,n);
        }else if(n.nodeType===1&&n.tagName!=='BR')walk(n);
      });
    })(el);
  }

  // ----- thứ tự slide mới: [chỉ số dữ liệu gốc] -----
  var ORD=[0,1,2,22,3,4,5,23,6,7,24,8,9,10,16,17,18,19,20,21];
  [MD,C,TI,PAL,TX,SX,S,EN,EX,FZ,BP].forEach(function(a){var b=ORD.map(function(o){return a[o]});a.length=0;b.forEach(function(v){a.push(v)})});
  MD[8]='r';MD[9]='l';TI[2]='Nội dung chính';TI[12]='Kết luận';
  sl.forEach(function(s,k){s.setAttribute('data-tx',TX[k]);if(SX[k]!=='fly')s.setAttribute('data-sx',SX[k]);var h=s.querySelector('h1,h2');if(h)split(h)});

  // ----- slide câu hỏi: 6 mảnh ghép -----
  var QI=14,QD=[0,0,0,0,0,0],QO=-1,eh=0;
  var QZ=[ { "q": "Trưởng nhóm đã báo trước là bận và nhờ bạn P thay họp, P đồng ý nhưng quên. Nhóm phải làm lại bài. Ai có trách nhiệm chính?", "o": [ "Trưởng nhóm, vì là người đứng đầu nên phải chịu hậu quả chung", "P, vì đã nhận lời thay trưởng nhóm nên việc đó là của P", "Cả nhóm chia đều, vì bài chung thì lỗi cũng là lỗi chung", "Không ai cả, vì P quên chứ không hề cố ý bỏ buổi họp" ], "a": 1, "e": "P đã chủ động nhận lời nên trách nhiệm thuộc về P; quên không xóa được cam kết. Trưởng nhóm chỉ nên rút kinh nghiệm cách giao việc." }, { "q": "A đọc lại ghi chú 5 lần và thấy mình \"nhớ hết\". B cất sách, tự viết lại những gì nhớ rồi đối chiếu. B được điểm cao hơn. Vì sao?", "o": [ "B dành nhiều thời gian ôn hơn nên nhớ được nhiều kiến thức hơn", "Viết tay luôn hiệu quả hơn đọc, dù học theo cách nào đi nữa", "Việc tự kiểm tra làm lộ ra những chỗ hổng để mình kịp sửa lại", "A nhớ hết nhưng bị áp lực phòng thi làm ảnh hưởng bài làm" ], "a": 2, "e": "Đọc lại chỉ tạo cảm giác quen thuộc. Tự kiểm tra cho thấy mình chưa biết gì để sửa, đó là ý thức học tập thật sự." }, { "q": "Bạn bị cô hỏi bài và nhận ra mình đã chép bài của bạn cùng bàn. Cách nào thể hiện trách nhiệm đầy đủ nhất?", "o": [ "Nhận đã chép, xin làm lại và báo cho bạn kia biết để sửa", "Xin lỗi cô vì chưa làm kỹ rồi hứa lần sau sẽ cố gắng hơn", "Im lặng nhận điểm thấp và không nhắc đến bạn để giữ tình bạn", "Nói thật hết và nêu rõ bạn kia cũng chép của người khác nữa" ], "a": 0, "e": "Nhận lỗi trung thực, sửa việc đã sai và xử lý phần liên quan là đủ. Xin lỗi chung chung, che giấu hay đổ lỗi đều thiếu." }, { "q": "Nhóm đùa với T: \"Mày giỏi mỗi môn ngồi một mình\". T cười theo nhưng mấy hôm sau ít nói hẳn. Dấu hiệu nào cho thấy câu đùa đã quá giới hạn?", "o": [ "T đã cười theo nên rõ ràng câu đùa không có vấn đề gì cả", "Nhóm chỉ đùa chứ không có ý xấu nên không cần xét lại gì", "T cần học cách chịu đùa nhiều hơn để hòa nhập với tập thể", "Hành vi của em T thay đổi kéo dài sau câu đùa đó vài ngày" ], "a": 3, "e": "Tiếng cười xã giao có thể che giấu tổn thương. Thay đổi kéo dài ở người nghe đáng tin hơn phản ứng tại chỗ." }, { "q": "Lớp có nội quy \"mỗi người tự dọn chỗ mình\" nhưng sàn ngày càng bẩn, dù ai cũng nói mình luôn dọn. Điều gì giải thích hợp lý nhất?", "o": [ "Vài bạn nói dối nên cần tìm ra và xử phạt để làm gương", "Khu vực chung không thuộc \"chỗ mình\" của riêng một ai cả", "Nội quy quá dễ nên không ai coi trọng và thực hiện nghiêm", "Cần thêm lịch trực nhật và phạt nặng hơn để mọi người sợ" ], "a": 1, "e": "Khi trách nhiệm chỉ gắn với phạm vi riêng, vùng chung bị bỏ trống. Cần giao rõ phần chung, không chỉ siết hay tìm người sai." }, { "q": "Một bạn đề xuất đổi cách báo cáo nhóm khác hẳn truyền thống của lớp. Điều kiện nào cần nhất để \"nghĩ khác, làm khác\" có giá trị?", "o": [ "Có mục tiêu rõ ràng, thử ở quy mô nhỏ và đo được kết quả", "Cách mới phải thật độc đáo và khác biệt với mọi lớp khác", "Được đa số các bạn trong lớp ủng hộ trước khi bắt đầu thử", "Do bạn học giỏi nhất lớp đề xuất thì mới có đủ uy tín" ], "a": 0, "e": "Khác biệt chỉ là phương tiện. Giá trị đến từ mục tiêu rõ, thử nghiệm kiểm chứng được và sẵn sàng bỏ nếu không hiệu quả." } ];
  function pzPath(t){
    var a=.2/1.4,b=1-a;
    function edge(x0,y0,x1,y1,nx,ny,s){
      var ex=x1-x0,ey=y1-y0,L=Math.hypot(ex,ey),m=function(u,v){return (x0+ex*u+nx*v*s*L).toFixed(4)+' '+(y0+ey*u+ny*v*s*L).toFixed(4)},e=x1.toFixed(4)+' '+y1.toFixed(4);
      if(!s)return 'L'+e+' ';
      return 'L'+m(.37,0)+' C'+m(.37,.03)+','+m(.33,.07)+','+m(.35,.11)+' C'+m(.37,.17)+','+m(.43,.19)+','+m(.5,.19)+' C'+m(.57,.19)+','+m(.63,.17)+','+m(.65,.11)+' C'+m(.67,.07)+','+m(.63,.03)+','+m(.63,0)+' L'+e+' ';
    }
    return 'M'+a+' '+a+' '+edge(a,a,b,a,0,-1,t[0])+edge(b,a,b,b,1,0,t[1])+edge(b,b,a,b,0,1,t[2])+edge(a,b,a,a,-1,0,t[3])+'Z';
  }
  function tabs(r,c){
    var R=function(r,c){return c<2?((r+c)%2?1:-1):0},B=function(r,c){return r<1?(c%2?1:-1):0};
    return [r>0?-B(r-1,c):0,R(r,c),B(r,c),c>0?-R(r,c-1):0];
  }
  var PZ={r:1.5,url:new URL('assets/loigiai.jpg',document.baseURI).href};
  (function(){var im=new Image();im.onload=function(){PZ.r=im.naturalWidth/im.naturalHeight;PZ.ok=1;if(i===QI&&$('pzw'))buildPuzzle()};im.src=PZ.url})();
  function buildPuzzle(){
    var host=$('pzw'),size=Math.round(innerHeight*.25),GW=size*3,GH=size*2,m=size*.2,NW_=708*PZ.r,sc_=Math.max(GW/NW_,GH/708),iw=NW_*sc_,ih=708*sc_,ix=(GW-iw)*.5,iy=(GH-ih)*.3,defs=document.querySelector('#pzdefs defs'),h='',r,c,n;
    host.style.width=GW+'px';host.style.height=GH+'px';host.innerHTML='';
    for(r=0;r<2;r++)for(c=0;c<3;c++){
      n=r*3+c;
      h+='<clipPath id="pzc'+n+'" clipPathUnits="objectBoundingBox"><path d="'+pzPath(tabs(r,c))+'"/></clipPath>';
      var el=document.createElement('div');el.className='pz'+(QD[n]&&document.querySelector('#pzw')&&el&&0?'':'');
      el.className='pz'+(QD[n]?' ok':'');el.setAttribute('data-i',n);
      el.style.cssText='left:'+(c*size-m)+'px;top:'+(r*size-m)+'px;width:'+size*1.4+'px;height:'+size*1.4+'px;--pimg:url("'+PZ.url+'");--bs:'+iw+'px '+ih+'px;--bp:'+(ix-(c*size-m))+'px '+(iy-(r*size-m))+'px';
      el.innerHTML='<div class="pi" style="clip-path:url(#pzc'+n+')"><div class="pn"><small>Câu</small>'+(n+1)+'</div></div>';
      (function(n){el.addEventListener('click',function(ev){ev.stopPropagation();if(!QD[n])openQ(n)})})(n);
      host.appendChild(el);
    }
    defs.innerHTML=h;
    var d=QD.filter(Boolean).length;$('pzc').textContent=d;host.classList.toggle('all',d===6);if(d===6)$('pzs').innerHTML='<b id="pzc">6</b> / 6 · Đã ghép xong! Nhấn → để sang phần tổng kết';
  }
  function openQ(n){
    if(QO>=0||QD[n])return;var q=QZ[n],o=$('qo');QO=n;
    $('qn').textContent='Câu '+(n+1)+' / 6';$('qq').textContent=q.q;o.innerHTML='';o.className='';$('qf').textContent='';$('qf').className='';
    $('qd').innerHTML=QD.map(function(v,x){return '<i class="'+(x===n?'now':v?'done':'')+'"></i>'}).join('');
    q.o.forEach(function(t,j){var b=document.createElement('button');b.className='qopt';b.innerHTML='<i>'+'ABCD'[j]+'</i>'+t;b.addEventListener('click',function(ev){ev.stopPropagation();pick(n,j,b)});o.appendChild(b)});
    $('qp').classList.add('open');
  }
  function closeQ(){QO=-1;$('qp').classList.remove('open')}
  function pick(n,j,b){
    var q=QZ[n];if(QD[n])return;
    if(j===q.a){b.classList.add('good');b.firstChild.textContent='✓';$('qo').className='solved';$('qf').className='ok';QD[n]=1;$('qf').textContent=q.e;[].forEach.call($('qo').children,function(x){x.disabled=true});setTimeout(function(){closeQ();snap(n)},1500)}
    else{b.classList.add('bad');b.disabled=true;b.firstChild.textContent='✕';$('qf').className='no';$('qf').textContent='Chưa đúng, thử lại nhé.'}
  }
  function snap(n){
    var el=document.querySelector('.pz[data-i="'+n+'"]'),d=QD.filter(Boolean).length;
    if(el){el.classList.add('ok','snap')}
    $('pzc').textContent=d;
    if(d===6){$('pzw').classList.add('all');$('pzs').innerHTML='<b id="pzc">6</b> / 6 · Đã ghép xong! Nhấn → để sang phần tổng kết'}
  }
  function nag(){var s=$('pzs');s.classList.remove('nag');void s.offsetWidth;s.classList.add('nag')}
  function qKey(e){
    if(e.key==='Escape'){closeQ();return}
    var j='1234'.indexOf(e.key);if(j<0)j='abcd'.indexOf(e.key.toLowerCase());
    if(j>=0&&j<4){var b=$('qo').children[j];if(b&&!b.disabled)b.click()}
  }
  $('qx').addEventListener('click',function(e){e.stopPropagation();closeQ()});
  $('qp').addEventListener('click',function(e){e.stopPropagation();if(e.target===$('qp'))closeQ()});
  buildPuzzle();addEventListener('resize',buildPuzzle);
  // ----- slide cuối: credits cuộn rồi after credit -----
  var ev=0,vanims=[],vdot=null;
  function voidGo(){
    var root=document.documentElement;
    if(calm){root.classList.add('void');return}
    root.classList.add('void');
    var cc=[core,fxEl],d=2800;
    cc.forEach(function(el){if(!el)return;vanims.push(el.animate([{clipPath:'circle(150% at 50% 50%)'},{clipPath:'circle(6% at 50% 50%)',offset:.74},{clipPath:'circle(.5% at 50% 50%)',offset:.92},{clipPath:'circle(0% at 50% 50%)'}],{duration:d,easing:'cubic-bezier(.65,0,.3,1)',fill:'forwards'}))});
    vdot=document.createElement('div');
    vdot.style.cssText='position:fixed;left:50%;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;pointer-events:none;z-index:50;background:radial-gradient(circle,#fff 0,#ffb27a 38%,rgba(255,90,40,0) 72%);box-shadow:0 0 26px 8px rgba(255,100,50,.75);opacity:0';
    document.body.appendChild(vdot);
    vanims.push(vdot.animate([{opacity:0,transform:'scale(.4)'},{opacity:0,transform:'scale(.7)',offset:.7},{opacity:1,transform:'scale(1.2)',offset:.9},{opacity:0,transform:'scale(.2)'}],{duration:d+500,easing:'ease-in-out',fill:'forwards'}));
  }
  function endHook(k){if(k!==N-1)return;var s=sl[k];s.classList.remove('rolling','after');void s.offsetWidth;s.classList.add('rolling');clearTimeout(eh);clearTimeout(ev);eh=setTimeout(function(){s.classList.add('after');ev=setTimeout(voidGo,3800)},22800)}
  function endReset(){clearTimeout(eh);clearTimeout(ev);sl[N-1].classList.remove('rolling','after');document.documentElement.classList.remove('void');vanims.forEach(function(a){a.cancel()});vanims=[];if(vdot){vdot.remove();vdot=null}}
  addEventListener('keydown',function(e){
    if(QO>=0){e.preventDefault();qKey(e);return}
    if(i===QI&&/^[1-6]$/.test(e.key)){openQ(+e.key-1);return}
    if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].indexOf(e.key)>-1){e.preventDefault();go(1,e.shiftKey)}
    else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].indexOf(e.key)>-1){e.preventDefault();go(-1)}
  });
  addEventListener('click',function(e){if(QO>=0||(e.target.closest&&e.target.closest('.pz')))return;go(e.clientX<innerWidth*.3?-1:1)});
  var x0=null;
  addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  addEventListener('touchend',function(e){
    if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;
    if(Math.abs(d)>40&&QO<0){go(d<0?1:-1);e.preventDefault()}
  });
  addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>30&&QO<0)go(e.deltaY>0?1:-1)},{passive:true});
  setTimeout(function(){document.body.classList.add('rdy');cw.className='cw '+M(0)+' s0';side(0);fxTo(0);sl[0].classList.add('on');layout(0,'zoom',true)},350);
  setTimeout(function(){lock=0},2200);
})();

(function(){
  var b=document.getElementById('calmb');if(!b)return;
  function paint(){b.setAttribute('aria-pressed',document.documentElement.classList.contains('calm')?'true':'false');b.title=document.documentElement.classList.contains('calm')?'Đang ở chế độ hiệu ứng nhẹ - bấm để bật lại hiệu ứng đầy đủ':'Bấm để chuyển sang hiệu ứng nhẹ (chủ yếu mờ dần)'}
  paint();
  b.addEventListener('click',function(e){e.stopPropagation();var on=!document.documentElement.classList.contains('calm');document.documentElement.classList.toggle('calm',on);window.__setCalm&&window.__setCalm(on);try{localStorage.setItem('calmfx',on?'1':'0')}catch(x){}paint();b.blur()});
  b.addEventListener('keydown',function(e){e.stopPropagation()});
})();
