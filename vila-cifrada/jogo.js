// ===== Vila Cifrada — jogo educativo de criptografia (César e RSA) =====
const IMGS={tiles:'img/tiles.png',chars:'img/personagens.png',torii:'img/torii.png',lamp:'img/lanterna.png'};
const $=id=>document.getElementById(id);

// ---------- estado do jogo ----------
let pausa=true,B=null,R=null;
let chaves=0,gateOk=false,escOk=false,fimOk=false,portaoVisto=false,escVisto=false;
function updCh(){$('ch').textContent='Chaves: '+chaves+'/2'}
function checaFim(){if(chaves>=2&&!fimOk){fimOk=true;abre(FINAL,null,'Fechar ✓')}}

// ---------- textos dos livros (cada página: t = título, p = texto) ----------
const INTRO=[
 [{t:'Capítulo I — A Vila Silenciosa',p:'Você sempre foi vista como uma aprendiz comum da Vila Cifrada.\n\nPor anos, o Pergaminho Mestre protegeu os moradores, trancado por duas chaves guardadas pelos sábios locais.'},
  {t:'Capítulo II — A Invasão',p:'Numa noite sem lua, ninjas invadiram a vila e roubaram as chaves.\n\nPara que ninguém as recuperasse, protegeram o portão e as pistas com cifras antigas.'}],
 [{t:'Capítulo III — Sua Missão',p:'Vença pela mente:\n\n1) Converse com os moradores.\n2) Consulte o 📖 Caderno quando quiser.\n3) Quebre os códigos no Portão Norte e na Casa do Escriba!'},
  {t:'Controles',p:'Andar: setas ou W A S D\nFalar e entrar: Espaço, Enter ou botão A'}]
];
const PORTAO=[
 [{t:'O Portão do Templo',p:'Os ninjas guardam uma das chaves. Eles vêm da direita, e cada um carrega uma palavra embaralhada.'},
  {t:'Seu objetivo',p:'Derrote 4 ninjas, um de cada vez.\n\nSe um passar por você, perde 1 vida (são 3) e ele volta.'}],
 [{t:'Como lutar',p:'1. Leia a palavra cifrada na plaquinha.\n2. Ache cada letra na linha “Ninja” da tabela e leia a letra de baixo.\n3. Digite a palavra e toque em ↵.'},
  {t:'Cifra de César',p:'Cada letra foi trocada por outra, 3 passos à frente no alfabeto: A vira D, B vira E.\n\nPara ler, volte 3 letras: D vira A.\nExemplo: FDVD vira CASA.'}]
];
const ESCRIBA=[
 [{t:'A Casa do Escriba',p:'O Escriba trancou a chave dele com quatro cadeados. Eles usam uma cifra chamada RSA.'},
  {t:'O que é o RSA',p:'No RSA existem duas chaves.\n\nA chave pública (N e e) serve para trancar, e qualquer pessoa pode usá-la.\nA chave privada (d) serve para abrir, e só o dono a conhece.'}],
 [{t:'A receita',p:'1. Escolha dois primos, p e q.\n2. Calcule N = p × q.\n3. Calcule φ = (p − 1) × (q − 1).\n4. Ache d: e × d, dividido por φ, deixa resto 1.'},
  {t:'Trancar e abrir',p:'Trancar: C = M elevado a e, mod N.\nAbrir: M = C elevado a d, mod N.\n\n“mod” é o resto da divisão. Exemplo: 7 mod 5 = 2.'}],
 [{t:'Por que é seguro',p:'Multiplicar p × q é fácil. Mas descobrir p e q a partir de N é muito difícil quando N é gigante.\n\nOs números reais têm centenas de dígitos!'},
  {t:'Como jogar',p:'Cada cadeado é um passo da receita: ache os primos, calcule φ, ache d e abra a mensagem.\n\nUse a 💡 Dica e a Calculadora quando precisar.'}]
];
const CADERNO=PORTAO.concat(ESCRIBA);
const FINAL=[
 [{t:'Vitória na Vila Cifrada!',p:'Parabéns! Você derrotou os ninjas, abriu os cadeados do Escriba e recuperou as duas chaves da vila.\n\nO Pergaminho Mestre está seguro novamente!'},
  {t:'Fim da Jornada',p:'A vila voltou a viver em paz graças à sua inteligência.\n\nVocê pode continuar explorando ou reler o 📖 Caderno quando quiser.'}]
];

// ---------- livro ----------
let LVR=INTRO,PG=0,LVCB=null,LBL='Fechar ✓';
function pagina(o,n){return o?'<h3>'+o.t+'</h3><div class="txt">'+o.p+'</div><div class="num">— '+n+' —</div>':''}
function renderLivro(){
 const par=LVR[PG];
 [['p1',0],['p2',1]].forEach(a=>{const el=$(a[0]);el.innerHTML=pagina(par[a[1]],PG*2+a[1]+1);el.classList.remove('virar');void el.offsetWidth;el.classList.add('virar')});
 $('p2').style.display=par[1]?'':'none';
 $('bAnt').style.visibility=PG?'visible':'hidden';
 $('bProx').textContent=PG===LVR.length-1?LBL:'Próxima ▶';
}
function abre(l,cb,lbl){LVR=l;PG=0;LVCB=cb||null;LBL=lbl||'Fechar ✓';pausa=true;renderLivro();$('livro').style.display='flex'}
function fechaLivro(){$('livro').style.display='none';pausa=!!(B||R);if(LVCB){const f=LVCB;LVCB=null;f()}}
$('bAnt').onclick=()=>{if(PG>0){PG--;renderLivro()}};
$('bProx').onclick=()=>{if(PG<LVR.length-1){PG++;renderLivro()}else fechaLivro()};
$('bPul').onclick=fechaLivro;
$('bCad').onclick=()=>{if(!B&&!R)abre(CADERNO,null,'Fechar ✓')};
$('bAj').onclick=()=>abre(PORTAO,null,'Voltar');
$('rAj').onclick=()=>abre(ESCRIBA,null,'Voltar');

// ---------- mapa ----------
const T=16,W=32,H=30,VW=240,VH=176,cv=$('c'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
const im={};let pend=Object.keys(IMGS).length;
for(const k in IMGS){const i=new Image();i.onload=()=>{if(--pend===0){prep();requestAnimationFrame(loop)}};i.src=IMGS[k];im[k]=i}

const casas=[
 {x:3,y:6,k:0,t:'npc',n:'Casa da Anciã',txt:'Há duas chaves: uma com os ninjas no portão do templo, ao norte, e outra na Casa do Escriba. Vá primeiro onde quiser!'},
 {x:25,y:6,k:1,t:'chave',n:'Casa do Escriba'},
 {x:8,y:6,k:1,t:'deco'},{x:20,y:6,k:0,t:'deco'},{x:3,y:13,k:1,t:'deco'},{x:8,y:13,k:0,t:'deco'},
 {x:20,y:13,k:0,t:'npc',n:'Casa do Mensageiro',txt:'Dizem que Júlio César escondia seus recados deslocando as letras do alfabeto. Será que isso ajuda?'},
 {x:25,y:13,k:1,t:'deco'},
 {x:3,y:20,k:1,t:'deco'},{x:8,y:20,k:0,t:'deco'},{x:20,y:20,k:1,t:'deco'},{x:25,y:20,k:0,t:'deco'}
];
const tor={x:223,y:14};
const DT={ta:[3,0,16,32],tb:[4,0,16,32],sa:[3,2,16,16],sb:[4,2,16,16],mu:[5,2,16,16],bu:[5,0,16,16]};
const deco=[];
for(let x=0;x<W*T;x+=20){if(x<190||x>300)deco.push([x%40?'ta':'tb',x,(x%3)*4]);deco.push([x%40?'tb':'ta',x,H*T-32-(x%3)*4])}
for(let y=36;y<H*T-40;y+=22){deco.push([y%44?'tb':'ta',0,y]);deco.push([y%44?'ta':'tb',W*T-16,y])}
[[200,64,'ta'],[216,80,'tb'],[200,112,'sb'],[218,130,'mu'],[276,64,'tb'],[296,76,'ta'],[280,108,'sa'],[300,128,'bu'],[200,200,'sa'],[220,214,'tb'],[200,236,'bu'],[222,252,'mu'],[278,200,'tb'],[300,214,'sa'],[280,238,'mu'],[300,252,'bu'],[200,330,'ta'],[218,346,'sb'],[198,366,'mu'],[278,330,'tb'],[298,350,'sa'],[280,368,'bu'],[112,130,'bu'],[384,130,'bu'],[112,236,'bu'],[384,236,'bu'],[112,350,'bu'],[384,350,'bu']].forEach(q=>deco.push([q[2],q[0],q[1]]));
deco.push(['lamp',tor.x-16,tor.y+22],['lamp',tor.x+66,tor.y+22]);
const FEN=[];[11,18,25].forEach(y=>[3,8,20,25].forEach(x=>FEN.push([x,y,4])));
const FENROW=6; // linha do pacote Tiny Town onde está a cerca horizontal

const sol=[];
casas.forEach(c=>sol.push([c.x*T,c.y*T,64,54]));
sol.push([tor.x+15,tor.y+22,9,22],[tor.x+44,tor.y+22,9,22]);
deco.forEach(d=>{const k=d[0];if(k==='ta'||k==='tb')sol.push([d[1]+4,d[2]+22,8,8]);else if(k==='sa'||k==='sb')sol.push([d[1]+4,d[2]+8,8,8]);else if(k==='lamp')sol.push([d[1]+5,d[2]+22,8,8])});
FEN.forEach(f=>sol.push([f[0]*T,f[1]*T+6,f[2]*T,6]));
const npcs=casas.filter(c=>c.t==='npc').map((c,k)=>({x:c.x*T+40,y:(c.y+4)*T+14,txt:['Ah, uma viajante! Cuidado com os ninjas no portão norte. As chaves estão no portão e na Casa do Escriba.','As mensagens deles parecem embaralhadas... cada letra anda 3 passos no alfabeto. Veja o 📖 Caderno!'][k]}));

// pré-desenha o chão e as casas (deixa o jogo mais leve)
const HC=[];let CHAO=null;
function prep(){
 [0,1].forEach(k=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im.tiles,k*64,64,64,64,0,0,64,64);
  x.globalCompositeOperation='destination-over';x.fillStyle='#3b2a34';x.fillRect(0,32,64,32); // preenche o buraco da porta
  HC[k]=c});
 CHAO=document.createElement('canvas');CHAO.width=W*T;CHAO.height=H*T;
 const mg=CHAO.getContext('2d');mg.imageSmoothingEnabled=false;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)mg.drawImage(im.tiles,((x*7+y*13)%9===0?32:0),0,16,16,x*T,y*T,T,T);
 const dirt=(x,y)=>mg.drawImage(im.tiles,5*T,3*T,T,T,x*T,y*T,T,T);
 for(let y=4;y<25;y++){dirt(15,y);dirt(16,y)}
 for(let x=3;x<29;x++){dirt(x,10);dirt(x,17);dirt(x,24)}
}

// ---------- controles ----------
const P={x:256,y:176,d:'down',t:0,m:false};
const K={up:0,down:0,left:0,right:0};
const map={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
addEventListener('keydown',e=>{
 if($('livro').style.display==='flex'){
  if(e.key==='ArrowRight'||e.key==='Enter'||e.key===' '){e.preventDefault();$('bProx').click()}
  else if(e.key==='ArrowLeft')$('bAnt').click();
  return;
 }
 if(B){if(/^[a-zA-Z]$/.test(e.key))tecla(e.key.toUpperCase());else if(e.key==='Backspace')apagar();else if(e.key==='Enter')enviar();return}
 if(R)return;
 if(pausa)return;
 if(map[e.key]){K[map[e.key]]=1;e.preventDefault()}
 else if(e.key===' '||e.key==='Enter'){e.preventDefault();agir()}
});
addEventListener('keyup',e=>{if(map[e.key])K[map[e.key]]=0});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();K[k]=1},off=e=>{e.preventDefault();K[k]=0};
 b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,off))});
$('bA').addEventListener('pointerdown',e=>{e.preventDefault();agir()});

const dlg=$('dlg');
function falar(n,t){dlg.innerHTML='<b>'+n+'</b><br>'+t;dlg.style.display='block'}
function hit(x,y){const r=[x-5,y-4,10,5];return sol.some(s=>r[0]<s[0]+s[2]&&r[0]+r[2]>s[0]&&r[1]<s[1]+s[3]&&r[1]+r[3]>s[1])||x<8||x>W*T-8||y<8||y>H*T-2||npcs.some(n=>Math.abs(n.x-x)<9&&Math.abs(n.y-y)<6)}
function perto(x,y,r){return Math.hypot(P.x-x,P.y-y)<r}

function portao(){
 if(gateOk){falar('Portão do Templo','Os ninjas já foram derrotados e você pegou esta chave!');return}
 if(!portaoVisto){portaoVisto=true;abre(PORTAO,iniciarBatalha,'Lutar ▶');return}
 iniciarBatalha();
}
function escriba(){
 if(escOk){falar('Casa do Escriba','Você já pegou a chave aqui.');return}
 if(!escVisto){escVisto=true;abre(ESCRIBA,iniciarRsa,'Entrar ▶');return}
 iniciarRsa();
}
function agir(){
 if(dlg.style.display==='block'){dlg.style.display='none';checaFim();return}
 for(const n of npcs)if(perto(n.x,n.y,20)){falar('Aldeã',n.txt);return}
 for(const c of casas)if(perto(c.x*T+32,(c.y+4)*T+8,26)){
  if(c.t==='chave')escriba();else falar(c.n||'Casa',c.txt||'A porta está trancada.');
  return;
 }
 if(perto(tor.x+31,tor.y+46,26)){portao();return}
}

// ---------- laço principal e desenho ----------
function loop(){
 if(dlg.style.display!=='block'&&!pausa){
  let dx=K.right-K.left,dy=K.down-K.up;P.m=!!(dx||dy);
  if(P.m){
   if(Math.abs(dx)>=Math.abs(dy))P.d=dx>0?'right':'left';else P.d=dy>0?'down':'up';
   const v=2.2,n=Math.hypot(dx,dy);dx=dx/n*v;dy=dy/n*v;
   if(!hit(P.x+dx,P.y))P.x+=dx;
   if(!hit(P.x,P.y+dy))P.y+=dy;
   P.t++;
   if(!gateOk&&P.x>tor.x+22&&P.x<tor.x+46&&P.y>tor.y+26&&P.y<tor.y+44)portao();
  }
 }
 if(B){batStep();desenhaBat()}
 desenha();
 requestAnimationFrame(loop);
}
const LIN={down:16,up:48,left:80,right:112};
function spr(col,dir,fr,x,y){const sx=[0,3,6,9][fr]+col;g.drawImage(im.chars,sx*16,LIN[dir],16,16,Math.round(x-8),Math.round(y-15),16,16)}
function desenha(){
 const cx=Math.max(0,Math.min(W*T-VW,Math.round(P.x-VW/2))),cy=Math.max(0,Math.min(H*T-VH,Math.round(P.y-VH/2)));
 g.setTransform(1,0,0,1,-cx,-cy);
 g.drawImage(CHAO,0,0);
 const itens=[];
 casas.forEach(c=>itens.push({y:(c.y+4)*T,f:()=>g.drawImage(HC[c.k],c.x*T,c.y*T)}));
 itens.push({y:tor.y+46,f:()=>g.drawImage(im.torii,tor.x,tor.y)});
 deco.forEach(d=>{if(d[0]==='lamp'){const i=im.lamp;itens.push({y:d[2]+i.height,f:()=>g.drawImage(i,d[1],d[2])})}else{const t=DT[d[0]];itens.push({y:d[2]+t[3],f:()=>g.drawImage(im.tiles,t[0]*16,t[1]*16,t[2],t[3],d[1],d[2],t[2],t[3])})}});
 FEN.forEach(f=>itens.push({y:(f[1]+1)*T,f:()=>{for(let n=0;n<f[2];n++)g.drawImage(im.tiles,(8+(n===0?0:n===f[2]-1?2:1))*16,FENROW*16,16,16,(f[0]+n)*T,f[1]*T,T,T)}}));
 npcs.forEach(n=>itens.push({y:n.y,f:()=>spr(1,'down',0,n.x,n.y)}));
 if(!gateOk){if(!NIN)mkNin();itens.push({y:tor.y+48,f:()=>g.drawImage(NIN[0],Math.round(tor.x+34-8),tor.y+48-15)})}
 const fr=P.m?[0,1,0,2][Math.floor(P.t/6)%4]:0;
 itens.push({y:P.y,f:()=>spr(0,P.d,fr,P.x,P.y)});
 itens.sort((a,b)=>a.y-b.y).forEach(it=>it.f());
}

// ---------- desafio 1: batalha dos ninjas (cifra de César) ----------
const PAL=['VILA','CASA','NINJA','CHAVE','SENHA','CIFRA','PORTA','PAZ'],LAN=[44,84,124],TOTAL=4;
const cesar=w=>[...w].map(c=>String.fromCharCode((c.charCodeAt(0)-65+3)%26+65)).join('');
let NIN=null;
function mkNin(){NIN=[0,3,6,9].map(c=>{const k=document.createElement('canvas');k.width=k.height=16;const x=k.getContext('2d');x.drawImage(im.chars,c*16,80,16,16,0,0,16,16);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(15,15,25,.8)';x.fillRect(0,0,16,16);x.fillStyle='#c0392b';x.fillRect(3,6,10,2);return k})}
function iniciarBatalha(){if(!NIN)mkNin();B={en:[],sp:0,vid:3,vit:0,t:0,in:'',fim:0,fl:0,fr:0,usadas:[],gap:90};pausa=true;$('bat').style.display='flex';$('bmsg').style.display='none';
 const A0='ABCDEFGHIJKLMNOPQRSTUVWXYZ';$('btab').innerHTML='Ninja&nbsp;&nbsp;&nbsp;&nbsp;'+A0.slice(3)+A0.slice(0,3)+'<br>Original '+A0;
 $('bdica').innerHTML='Ache cada letra da plaquinha do ninja na linha <b>Ninja</b> da tabela e leia a letra de baixo. Digite a palavra e toque em ↵. Derrote <b>4 ninjas</b>. Se um passar, você perde 1 vida e ele volta.';att()}
function att(){$('bhud').textContent='Vidas '+'♥'.repeat(B.vid)+'  ·  Derrotados '+B.vit+'/'+TOTAL;$('bin').textContent=B.in}
function tecla(c){if(!B||B.fim||B.in.length>=12)return;B.in+=c;const i=B.en.findIndex(e=>e.w===B.in);if(i>=0){B.en.splice(i,1);B.vit++;B.in='';B.fl=8;B.gap=90}att()}
function enviar(){if(!B||B.fim||!B.in)return;const i=B.en.findIndex(e=>e.w===B.in);if(i>=0){B.en.splice(i,1);B.vit++;B.fl=8;B.gap=90}else B.fr=8;B.in='';att()}
function apagar(){if(B&&!B.fim){B.in=B.in.slice(0,-1);att()}}
function fimBat(v){B.fim=v;const m=$('bmsg');m.style.display='block';
 if(v>0){if(!gateOk){gateOk=true;chaves++;updCh()}m.innerHTML='<b>Você derrotou os ninjas e pegou uma chave!</b><br><br><button id="bOk">Voltar à vila</button>';$('bOk').onclick=sai}
 else{m.innerHTML='<b>Os ninjas passaram pelo portão.</b><br><br><button id="bOk">Tentar de novo</button> <button id="bSai">Sair</button>';$('bOk').onclick=iniciarBatalha;$('bSai').onclick=sai}}
function sai(){B=null;$('bat').style.display='none';pausa=!!R;P.x=tor.x+33;P.y=tor.y+64;checaFim()}
function batStep(){if(B.fim)return;B.t++;
 if(B.sp<TOTAL&&!B.en.length&&B.gap--<=0){let w;do{w=PAL[Math.random()*PAL.length|0]}while(B.usadas.includes(w));B.usadas.push(w);const ocup=B.en.map(e=>e.l);let l;do{l=Math.random()*3|0}while(ocup.includes(l)&&ocup.length<3);B.en.push({w,c:cesar(w),x:250,l});B.sp++}
 for(const e of B.en)e.x-=0.07;
 const pass=B.en.filter(e=>e.x<44);if(pass.length){B.en=B.en.filter(e=>e.x>=44);B.vid-=pass.length;B.gap=90;B.sp-=pass.length;pass.forEach(e=>{B.usadas=B.usadas.filter(w=>w!==e.w)});att();if(B.vid<=0){fimBat(-1);return}}
 if(B.vit>=TOTAL)fimBat(1)}
function desenhaBat(){const b=$('bc').getContext('2d');b.imageSmoothingEnabled=false;
 for(let y=0;y<11;y++)for(let x=0;x<15;x++)b.drawImage(im.tiles,0,0,16,16,x*16,y*16,16,16);
 for(const l of LAN)for(let x=0;x<15;x++)b.drawImage(im.tiles,5*16,3*16,16,16,x*16,l-16,16,16);
 b.drawImage(im.lamp,4,6);b.drawImage(im.lamp,4,136);
 b.drawImage(im.chars,((B.t>>4)&1?3:0)*16,112,16,16,16,LAN[1]-15,16,16);
 b.font='bold 9px monospace';b.textAlign='center';
 for(const e of B.en){const y=LAN[e.l];b.drawImage(NIN[(e.x/8|0)%4],Math.round(e.x-8),y-15);const w=b.measureText(e.c).width+6;b.fillStyle='#fffaf0';b.fillRect(e.x-w/2,y-27,w,11);b.strokeStyle='#7a5230';b.strokeRect(e.x-w/2+.5,y-26.5,w-1,10);b.fillStyle='#b8352b';b.fillText(e.c,e.x,y-18)}
 if(B.fl>0){B.fl--;b.fillStyle='rgba(255,255,255,.35)';b.fillRect(0,0,240,176)}if(B.fr>0){B.fr--;b.fillStyle='rgba(200,40,40,.3)';b.fillRect(0,0,240,176)}}
const kb=$('kb');['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫↵'].forEach(r=>{const d=document.createElement('div');d.className='kr';[...r].forEach(c=>{const k=document.createElement('button');k.textContent=c;k.addEventListener('pointerdown',e=>{e.preventDefault();c==='⌫'?apagar():c==='↵'?enviar():tecla(c)});d.appendChild(k)});kb.appendChild(d)});

// ---------- desafio 2: cadeados RSA (Casa do Escriba) ----------
const modpow=(b,e,m)=>{b=BigInt(b);e=BigInt(e);m=BigInt(m);let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return Number(r)};
const SETS=[{p:3,q:11,e:3,M:4},{p:5,q:7,e:5,M:3},{p:7,q:11,e:7,M:5}];
function iniciarRsa(){
 const s=SETS[Math.random()*SETS.length|0],N=s.p*s.q,phi=(s.p-1)*(s.q-1);let d=1;while((s.e*d)%phi!==1)d++;
 R={s,N,phi,d,C:modpow(s.M,s.e,N),st:0,dica:0};
 pausa=true;$('rsa').style.display='flex';$('rFim').style.display='none';$('rsa').querySelector('.rcard').scrollTop=0;rsaTela();
}
function passos(){
 const s=R.s,N=R.N,phi=R.phi;
 return [
  {t:'Cadeado 1 · Os dois primos',q:'O número N da chave pública do Escriba é '+N+'. Descubra os dois números primos p e q que, multiplicados, dão N.',h:'Um número primo só se divide por 1 e por ele mesmo. Teste dividir N por 2, 3, 5, 7... Exemplo: 15 = 3 × 5.',ph:['p','q']},
  {t:'Cadeado 2 · O número φ (fi)',q:'Você achou p = '+s.p+' e q = '+s.q+'. Agora calcule φ = (p − 1) × (q − 1).',h:'(p − 1) = '+(s.p-1)+' e (q − 1) = '+(s.q-1)+'. Multiplique os dois.',ph:['φ']},
  {t:'Cadeado 3 · A chave privada d',q:'A chave pública tem e = '+s.e+'. Ache o número d tal que e × d, dividido por φ ('+phi+'), deixe resto 1.',h:'Teste d = 1, 2, 3... Para cada um, calcule '+s.e+' × d e veja o resto da divisão por '+phi+'. Quando o resto for 1, você achou d. Na calculadora, use expoente 1.',ph:['d']},
  {t:'Cadeado 4 · Abrir a mensagem',q:'A mensagem trancada é C = '+R.C+'. Calcule M = C elevado a d, mod N, ou seja, '+R.C+' elevado a '+R.d+', e o resto da divisão por '+N+'. Use a calculadora.',h:'Na calculadora: número = '+R.C+', expoente = '+R.d+', divisor = '+N+'.',ph:['M']}
 ];
}
function rsaTela(){
 const s=R.s,st=R.st,ps=passos(),p=ps[Math.min(st,3)];
 $('rTit').textContent='Casa do Escriba — '+p.t;
 $('rCad').textContent=[0,1,2,3].map(i=>i<st?'🔓':'🔒').join(' ');
 $('rInfo').innerHTML='Chave pública: <b>N = '+R.N+'</b>'+(st>=2?' · <b>e = '+s.e+'</b>':'')+(st>=3?' · mensagem trancada <b>C = '+R.C+'</b>':'');
 $('rQ').textContent=p.q;
 $('rIn1').placeholder=p.ph[0];$('rIn1').value='';
 $('rIn2').style.display=p.ph.length>1?'':'none';$('rIn2').placeholder=p.ph[1]||'';$('rIn2').value='';
 $('rMsg').textContent='';$('rMsg').className='';
 $('rDica').style.display='none';
 $('rCalc').style.display=st>=2?'block':'none';
 $('rIn1').focus({preventScroll:true});
}
function rsaMsg(t,ok){const m=$('rMsg');m.textContent=t;m.className=ok?'ok':'erro'}
function rsaConfere(){
 if(!R||R.st>3)return;
 const a=parseInt($('rIn1').value,10),b=parseInt($('rIn2').value,10),s=R.s;let ok=false;
 if(R.st===0)ok=a>1&&b>1&&a*b===R.N;
 else if(R.st===1)ok=a===R.phi;
 else if(R.st===2)ok=a>=1&&a<R.phi&&(s.e*a)%R.phi===1;
 else ok=a===s.M;
 if(!ok){rsaMsg(isNaN(a)?'Digite um número.':'Ainda não. Confira as contas ou use a 💡 Dica.',false);return}
 R.st++;
 if(R.st>=4)rsaFim();else{rsaTela();rsaMsg('Cadeado aberto! 🔓',true)}
}
function rsaFim(){
 $('rCad').textContent='🔓 🔓 🔓 🔓';
 ['rQ','rInfo','rMsg','rDica','rCalc'].forEach(i=>$(i).style.display='none');document.querySelector('.rin').style.display='none';
 if(!escOk){escOk=true;chaves++;updCh()}
 const f=$('rFim');f.style.display='block';
 f.innerHTML='<b>O baú se abriu!</b><br>A mensagem secreta era M = '+R.s.M+'.<br>Você abriu os quatro cadeados do Escriba e pegou a chave dele.<br>Só quem sabe o d (a chave privada) consegue isso. É essa a força do RSA!<br><button id="rVolta">Voltar à vila</button>';
 $('rVolta').onclick=saiRsa;
}
function saiRsa(){
 R=null;$('rsa').style.display='none';
 ['rQ','rInfo','rMsg'].forEach(i=>$(i).style.display='');document.querySelector('.rin').style.display='';
 pausa=!!B;checaFim();
}
$('rOk').onclick=rsaConfere;
['rIn1','rIn2'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter')rsaConfere()}));
$('rHint').onclick=()=>{if(!R||R.st>3)return;const d=$('rDica');d.textContent=passos()[R.st].h;d.style.display='block'};
$('rSai').onclick=saiRsa;
$('cGo').onclick=()=>{
 const a=parseInt($('cA').value,10),b=parseInt($('cB').value,10),c=parseInt($('cC').value,10);
 $('cRes').textContent=(a>=0&&b>=0&&c>0)?'= '+modpow(a,b,c):'Preencha os 3 campos';
};

abre(INTRO,null,'Começar ▶');
