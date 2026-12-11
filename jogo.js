// ===== Vila Cifrada — Guardiões da Muralha (combate por turnos) =====
const $=id=>document.getElementById(id);
const W=320,H=180,TAU=Math.PI*2,MAX_MURO=5,A0='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const COR={pedra:'#7d7566',pedraEsc:'#5f5a4f',pedraClara:'#948c7b',grama:'#3d6b3a',gramaEsc:'#2b4d2a',madeira:'#5a3a1f',ouro:'#d4a53a',pele:'#e8c39e',ninja:'#1a1a24',vermelho:'#b8352b',capa:'#2b5d8a',aco:'#c9d1dc',fundo:'#1c1a33'};

// ---------- fases ----------
// k = deslocamento da cifra de César; set = índice dos primos do RSA; hp = ninjas a derrubar
const FASES=[
 {nome:'Portão Norte',hp:3,k:3,set:0,
  falas:[['Mestre Akira','Os ninjas atacam o Portão Norte e cifram suas ordens com a cifra de César.'],['Lia','Vou decifrar cada palavra e derrubar os invasores. Atacar é rápido, mas causa pouco dano.']],
  pal:['VILA','CASA','NINJA','PORTA','PAZ','SINO','CHAVE','TORRE']},
 {nome:'Ponte do Rio',hp:4,k:5,set:1,
  falas:[['Mestre Akira','Na Ponte do Rio, os ninjas andam 5 passos no alfabeto.'],['Escriba Tomé','Se a muralha cair, a vila perde a chave. Quando precisar, defenda: os cadeados do RSA reparam a muralha.']],
  pal:['SENHA','CIFRA','ESCUDO','VENTO','TERRA','PRATA','MURO','LUA']},
 {nome:'Fortaleza do Escriba',hp:5,k:7,set:2,
  falas:[['Escriba Tomé','A fortaleza é a última linha. Eles deslocam 7 passos e trancam tudo com primos maiores.'],['Lia','Então vamos até o fim. Pela vila!']],
  pal:['SEGREDO','MENSAGEM','GUERREIRO','FORTALEZA','SAMURAI','LANTERNA','TEMPLO','VITORIA']}
];
// p, q, e e M de cada cadeado RSA (valores pequenos, para ensinar o conceito)
const SETS=[{p:3,q:11,e:3,M:4},{p:5,q:7,e:5,M:3},{p:7,q:11,e:7,M:5}];

// ---------- tutoriais com mini exemplo resolvido ----------
const TUT={
 cesar:{tit:'Pergaminho de César',
  txt:'Na cifra de César, cada letra foi trocada por outra, alguns passos à frente no alfabeto. Para decifrar, você volta o mesmo número de letras.',
  ex:'Palavra cifrada: HFXF (deslocamento 5)\nVolte 5 letras em cada uma:\n  H → C   F → A   X → S   F → A\nPalavra decifrada: CASA'},
 rsa:{tit:'Cadeados do RSA',
  txt:'No RSA, a chave pública (N e e) tranca a mensagem e a chave privada (d) abre. Para achar d, primeiro você precisa dos primos p e q.',
  ex:'Exemplo com p = 2 e q = 5:\n1) N = 2 × 5 = 10\n2) φ = (2 − 1) × (5 − 1) = 4\n3) e = 3 e d = 3: 3 × 3 = 9, resto 1 em 4\n4) Trancar M = 2: C = 2³ mod 10 = 8\n5) Abrir: 8³ mod 10 = 512 mod 10 = 2 ✓'}
};

// ---------- estado ----------
const S={};
let telaAtual='inicio',dlgFila=[],dlgCb=null,tutCb=null,efeitos=[],tutC=false,tutR=false,frame=0,ultimo=0;
const cv=$('cena'),g=cv.getContext('2d'),cf=$('cFundo'),gf=cf.getContext('2d');

function reset(){
 Object.assign(S,{fase:0,muralha:MAX_MURO,max:MAX_MURO,inimHP:0,inimMax:0,k:3,turno:0,modo:'espera',
  palavra:'',cifra:'',fila:[],ip:0,in:'',R:null,passo:0,dU:0,
  acertos:0,erros:0,cadeados:0,bloqueios:0});
 tutC=false;tutR=false;efeitos=[];
}

// ---------- utilidades ----------
const depois=(ms,fn)=>setTimeout(()=>{if(telaAtual==='jogo')fn()},ms);
const modpow=(b,e,m)=>{b=BigInt(b);e=BigInt(e);m=BigInt(m);let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return Number(r)};
const shuffle=a=>{const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return r};
const cesar=(w,k)=>[...w].map(c=>String.fromCharCode((c.charCodeAt(0)-65+k)%26+65)).join('');
const voltaLetra=(c,k)=>String.fromCharCode((c.charCodeAt(0)-65-k+26)%26+65);

// ---------- telas ----------
function tela(n){
 telaAtual=n;
 document.querySelectorAll('.tela').forEach(t=>t.classList.toggle('ativa',t.id==='tela-'+n));
 $('tutorial').hidden=true;tutCb=null;fechaDialogo();
 if(n!=='jogo')S.modo='espera';
}

// ---------- falas ----------
function fechaDialogo(){dlgFila=[];dlgCb=null;$('dialogo').hidden=true}
function falar(lista,cb){S.modo='dialogo';esconderPaineis();dlgFila=lista.slice();dlgCb=cb||null;mostraFala()}
function mostraFala(){
 if(!dlgFila.length){$('dialogo').hidden=true;const c=dlgCb;dlgCb=null;if(c)c();return}
 const [n,t]=dlgFila[0];
 $('falante').textContent=n;$('fala').textContent=t;$('dialogo').hidden=false;
}
function avancaFala(){if(!$('dialogo').hidden){dlgFila.shift();mostraFala()}}
$('dialogo').onclick=avancaFala;

// ---------- tutorial ----------
function abreTut(tipo,cb){
 const t=TUT[tipo];
 $('tutTit').textContent=t.tit;$('tutTxt').textContent=t.txt;$('tutEx').textContent=t.ex;
 tutCb=cb||null;$('tutorial').hidden=false;
}
$('tutOk').onclick=()=>{$('tutorial').hidden=true;const c=tutCb;tutCb=null;if(c)c()};

// ---------- painéis, textos e HUD ----------
function esconderPaineis(){
 ['menuTurno','painelAtaque','painelDefesa'].forEach(i=>$(i).hidden=true);
 $('calc').hidden=true;$('dicaR').hidden=true;
}
function logMsg(t){$('log').textContent=t}
function msgA(t,ok){const m=$('msgA');m.textContent=t;m.className='msg'+(ok===undefined?'':ok?' ok':' erro')}
function msgR(t,ok){const m=$('msgR');m.textContent=t;m.className='msg'+(ok===undefined?'':ok?' ok':' erro')}
function hud(){
 const F=FASES[S.fase];
 $('hFase').textContent='Fase '+(S.fase+1)+'/3 · '+F.nome;
 $('hTurno').textContent='Turno '+S.turno;
 $('hMuralha').textContent='Muralha '+'♥'.repeat(Math.max(0,S.muralha))+'♡'.repeat(Math.max(0,S.max-S.muralha));
 $('hInimigo').textContent='Ninjas '+S.inimHP+'/'+S.inimMax;
}

// ---------- fluxo de jogo ----------
function novoJogo(){reset();tela('jogo');iniciaFase()}
function iniciaFase(){
 const F=FASES[S.fase];
 S.inimHP=F.hp;S.inimMax=F.hp;S.k=F.k;S.ip=0;S.fila=shuffle(F.pal);S.turno=0;S.R=null;
 hud();
 falar(F.falas,startTurno);
}
function startTurno(){
 S.turno++;S.modo='menu';
 esconderPaineis();
 $('menuTurno').hidden=false;
 $('escolhaTxt').textContent='Turno '+S.turno+': o que você faz?';
 logMsg('Escolha Atacar para derrubar um ninja, ou Defender para reparar e bloquear o próximo ataque.');
 hud();
}
function vencerFase(){
 S.fase++;
 const fim=S.fase>=FASES.length;
 falar([['Mestre Akira',fim?'Os invasores foram derrotados! As chaves do Pergaminho estão a salvo.':'Os invasores recuaram. Preparem-se para a próxima fase!']],
  ()=>fim?terminou(true):iniciaFase());
}
// chamado após a ação do jogador. bloqueado = true quando o jogador defendeu.
function fimDeTurno(bloqueado){
 if(S.inimHP<=0){depois(600,vencerFase);return}
 S.modo='anim';
 if(bloqueado){
  S.bloqueios++;efeitos.push({t:0,d:.6,tipo:'escudo'});
  logMsg('O escudo da muralha bloqueou o ataque dos ninjas.');
 }else{
  S.muralha--;efeitos.push({t:0,d:.35,tipo:'impacto'});
  logMsg('Os ninjas atacam a muralha! −1 de vida.');
 }
 hud();
 if(S.muralha<=0){depois(900,()=>terminou(false));return}
 depois(900,startTurno);
}

// ---------- menu do turno ----------
$('btnAtacar').onclick=()=>{
 if(S.modo!=='menu')return;
 $('menuTurno').hidden=true;S.modo='tut';
 if(!tutC){tutC=true;abreTut('cesar',abreAtaque)}else abreAtaque();
};
$('btnDefender').onclick=()=>{
 if(S.modo!=='menu')return;
 $('menuTurno').hidden=true;S.modo='tut';
 if(!tutR){tutR=true;abreTut('rsa',abreDefesa)}else abreDefesa();
};
$('btnMenu').onclick=()=>tela('inicio');
function voltaMenu(){
 if(S.modo!=='ataque'&&S.modo!=='defesa')return;
 S.in='';esconderPaineis();S.modo='menu';$('menuTurno').hidden=false;hud();
}
$('btnVoltaA').onclick=voltaMenu;
$('btnVoltaR').onclick=voltaMenu;

// ---------- ATACAR: decifrar a palavra do ninja (César) ----------
function abreAtaque(){
 S.modo='ataque';esconderPaineis();$('painelAtaque').hidden=false;
 if(S.ip>=S.fila.length){S.fila=shuffle(FASES[S.fase].pal);S.ip=0}
 S.palavra=S.fila[S.ip++];S.cifra=cesar(S.palavra,S.k);S.in='';
 const k=S.k;
 $('enunciado').innerHTML='Palavra cifrada: <b>'+S.cifra+'</b>. Decifre voltando <b>'+k+' letras</b> no alfabeto e envie. Acerto derruba 1 ninja.';
 $('tabela').textContent='Original: '+A0.split('').join(' ')+'\nCifrado:  '+A0.slice(k).concat(A0.slice(0,k)).split('').join(' ');
 atualizaInput();msgA('');hud();
}
function tecla(c){if(S.modo!=='ataque'||S.in.length>=12)return;S.in+=c;atualizaInput()}
function apagar(){if(S.modo==='ataque'){S.in=S.in.slice(0,-1);atualizaInput()}}
function atualizaInput(){$('digitado').textContent=S.in||'_'}
function enviar(){
 if(S.modo!=='ataque'||!S.in)return;
 if(S.in===S.palavra)acerta();
 else{S.erros++;S.in='';msgA('Ainda não é essa palavra. Use a tabela: cada letra cifrada volta '+S.k+' posições.',false)}
 atualizaInput();
}
function acerta(){
 S.modo='anim';S.acertos++;S.inimHP--;
 esconderPaineis();
 efeitos.push({t:0,d:.45,tipo:'flecha'});
 logMsg('Você decifrou '+S.palavra+' e derrubou um ninja!');
 hud();
 depois(700,()=>fimDeTurno(false));
}
$('btnDicaA').onclick=()=>{
 if(S.modo!=='ataque')return;
 const c=S.cifra[0];
 msgA('Dica: a primeira letra cifrada é '+c+'. Volte '+S.k+' letras: '+c+' vira '+voltaLetra(c,S.k)+'.');
};
$('btnPergA').onclick=()=>{if(S.modo==='ataque')abreTut('cesar',null)};

// ---------- DEFENDER: cadeados do RSA ----------
function rsaSet(s,fase){
 const N=s.p*s.q,phi=(s.p-1)*(s.q-1);
 return {s,N,phi,fase,C:modpow(s.M,s.e,N)};
}
function passos(){
 const R=S.R,s=R.s;
 return [
  {t:'Cadeado 1 · Os dois primos',
   q:'A chave pública tem N = '+R.N+'. Descubra os dois primos p e q que, multiplicados, dão N.',
   h:'Teste os divisores de N começando por 2, 3, 5... Exemplo: 15 = 3 × 5.',ph:['p','q']},
  {t:'Cadeado 2 · O número φ',
   q:'Você achou p = '+s.p+' e q = '+s.q+'. Calcule φ = (p − 1) × (q − 1).',
   h:'(p − 1) = '+(s.p-1)+' e (q − 1) = '+(s.q-1)+'. Multiplique os dois.',ph:['φ']},
  {t:'Cadeado 3 · A chave privada d',
   q:'A chave pública tem e = '+s.e+'. Ache d tal que e × d, dividido por φ = '+R.phi+', deixe resto 1.',
   h:'Teste d = 1, 2, 3... Para cada um, calcule '+s.e+' × d e veja o resto da divisão por '+R.phi+'. Quando o resto for 1, você achou d.',ph:['d']},
  {t:'Cadeado 4 · Abrir a mensagem',
   q:'A mensagem trancada é C = '+R.C+'. Calcule M = C elevado a d, mod N (N = '+R.N+'). Use a Calculadora.',
   h:'Na calculadora: número = '+R.C+', expoente = '+(S.dU||'o d do cadeado 3')+', divisor = '+R.N+'.',ph:['M']}
 ];
}
function abreDefesa(){
 S.modo='defesa';esconderPaineis();$('painelDefesa').hidden=false;
 if(!S.R||S.R.fase!==S.fase){S.R=rsaSet(SETS[FASES[S.fase].set],S.fase);S.passo=0;S.dU=0}
 renderDefesa();hud();
}
function renderDefesa(){
 const R=S.R,s=R.s,p=passos()[Math.min(S.passo,3)];
 $('enunciadoR').innerHTML='<b>Defesa · '+p.t+'</b><br>'+p.q;
 $('infoR').textContent='Chave pública: N = '+R.N+'  ·  e = '+s.e+(S.passo>=3?'  ·  mensagem trancada C = '+R.C:'');
 $('in1').value='';$('in1').placeholder=p.ph[0];
 $('in2').value='';$('in2').hidden=p.ph.length<2;$('in2').placeholder=p.ph[1]||'';
 msgR('');$('dicaR').hidden=true;
}
function confirmaDefesa(){
 if(S.modo!=='defesa')return;
 const R=S.R,s=R.s,a=parseInt($('in1').value,10),b=parseInt($('in2').value,10),st=S.passo;
 let ok=false;
 if(st===0)ok=a>1&&b>1&&a*b===R.N;
 else if(st===1)ok=a===R.phi;
 else if(st===2)ok=a>=1&&a<R.phi&&(s.e*a)%R.phi===1;
 else ok=a===s.M;
 if(!ok){msgR(isNaN(a)?'Digite um número.':'Ainda não. Confira as contas ou use a Dica.',false);return}
 if(st===2)S.dU=a;
 S.passo++;
 if(S.passo<4){renderDefesa();msgR('Cadeado aberto! 🔓',true)}
 else concluiDefesa();
}
function concluiDefesa(){
 S.modo='anim';S.cadeados++;S.R=null;
 esconderPaineis();
 S.muralha=Math.min(S.max,S.muralha+1);
 logMsg('Os 4 cadeados do RSA foram abertos! A muralha ganhou 1 de vida.');
 hud();
 depois(700,()=>fimDeTurno(true));
}
$('btnConf').onclick=confirmaDefesa;
['in1','in2'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter')confirmaDefesa()}));
$('btnDicaR').onclick=()=>{
 if(S.modo!=='defesa'||!S.R)return;
 $('dicaR').textContent=passos()[Math.min(S.passo,3)].h;$('dicaR').hidden=false;
};
$('btnCalc').onclick=()=>{$('calc').hidden=!$('calc').hidden};
$('btnPergR').onclick=()=>{if(S.modo==='defesa')abreTut('rsa',null)};
$('cGo').onclick=()=>{
 const a=parseInt($('cA').value,10),b=parseInt($('cB').value,10),c=parseInt($('cC').value,10);
 $('cRes').textContent=(a>=0&&b>=0&&c>0)?'= '+modpow(a,b,c):'Preencha os 3 campos';
};

// ---------- fim ----------
function terminou(v){
 tela('fim');
 $('fimIcone').textContent=v?'🏆':'💀';
 $('fimTit').textContent=v?'A vila está salva!':'A muralha caiu';
 $('fimTxt').textContent=v
  ?'Você decifrou os ataques, defendeu a muralha com o RSA e recuperou as chaves do Pergaminho Mestre.'
  :'Os ninjas invadiram a vila. Revise o Pergaminho e tente de novo.';
 $('fimStats').innerHTML='<li>Fases vencidas: '+(v?FASES.length:S.fase)+'/'+FASES.length+'</li><li>Ninjas derrotados: '+S.acertos+'</li><li>Cadeados RSA abertos: '+S.cadeados+'</li><li>Turnos de defesa que bloquearam ataques: '+S.bloqueios+'</li><li>Erros de decifragem: '+S.erros+'</li>';
}

// ---------- menus ----------
$('btnIniciar').onclick=novoJogo;
$('btnNovo').onclick=novoJogo;
$('btnMenu2').onclick=()=>tela('inicio');
$('btnComo').onclick=()=>{$('comoJogar').hidden=false};
$('btnFechaComo').onclick=()=>{$('comoJogar').hidden=true};

// ---------- teclado físico ----------
addEventListener('keydown',e=>{
 if(telaAtual!=='jogo')return;
 if(!$('tutorial').hidden){if(e.key==='Enter'||e.key===' '){e.preventDefault();$('tutOk').click()}return}
 if(S.modo==='dialogo'){if(e.key==='Enter'||e.key===' '){e.preventDefault();avancaFala()}return}
 if(S.modo!=='ataque')return;
 if(/^[a-zA-Z]$/.test(e.key))tecla(e.key.toUpperCase());
 else if(e.key==='Backspace'){e.preventDefault();apagar()}
 else if(e.key==='Enter'){e.preventDefault();enviar()}
});

// ---------- teclado na tela (toque) ----------
function botao(txt,fn,cls){
 const b=document.createElement('button');
 b.textContent=txt;b.className='kb'+(cls?' '+cls:'');
 b.addEventListener('pointerdown',e=>{e.preventDefault();fn()});
 return b;
}
function montaTeclado(){
 const t=$('teclado');
 ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach(r=>{
  const d=document.createElement('div');d.className='kr';
  [...r].forEach(c=>d.appendChild(botao(c,()=>tecla(c))));
  if(r[0]==='Z'){d.appendChild(botao('⌫',apagar,'tb'));d.appendChild(botao('↵',enviar,'tb'))}
  t.appendChild(d);
 });
}

// ---------- desenho (arte em código) ----------
function ret(c,x,y,w,h,cor){c.fillStyle=cor;c.fillRect(Math.round(x),Math.round(y),w,h)}
function ceu(c){
 for(let y=0;y<H;y+=2){const t=y/H;c.fillStyle=`rgb(${24+t*40|0},${20+t*30|0},${52+t*35|0})`;c.fillRect(0,y,W,2)}
 c.fillStyle='#ffffff';for(let i=0;i<40;i++)c.fillRect((i*73)%W,(i*37)%80,1,1);
 c.fillStyle='#f3e7b0';c.beginPath();c.arc(290,30,9,0,TAU);c.fill();
}
function fundoCastelo(c){
 ret(c,200,70,96,62,COR.fundo);ret(c,194,54,18,78,COR.fundo);ret(c,286,54,18,78,COR.fundo);
 for(let x=194;x<304;x+=8)ret(c,x,48,4,6,COR.fundo);
 ret(c,244,106,16,26,'#0c0c16');ret(c,240,100,24,4,COR.vermelho);
}
function chao(c){ret(c,0,132,W,H-132,COR.grama);ret(c,0,132,W,3,COR.gramaEsc)}
function muralha(c){
 ret(c,56,70,28,H-70,COR.pedra);
 for(let y=72;y<H;y+=10)for(let x=56+((y/10|0)%2?0:4);x<84;x+=8){ret(c,x,y,6,6,COR.pedraEsc);ret(c,x+1,y+1,4,2,COR.pedraClara)}
 for(let x=54;x<88;x+=7)ret(c,x,62,4,9,COR.pedra);
 for(let i=0;i<S.max-S.muralha;i++)ret(c,60+i*5,96+i*12,2,12,'#2a2620');
}
function guerreiro(c,x,y,cor){
 ret(c,x-4,y-30,9,9,COR.pele);ret(c,x-5,y-33,11,4,COR.ouro);
 ret(c,x-5,y-21,11,11,cor);ret(c,x-6,y-20,4,8,COR.madeira);
 ret(c,x+5,y-22,2,14,COR.aco);
 ret(c,x-4,y-10,3,10,'#333');ret(c,x+1,y-10,3,10,'#333');
}
function ninja(c,x,y,f){
 ret(c,x-4,y-20,8,8,COR.ninja);ret(c,x-4,y-18,8,2,COR.vermelho);
 ret(c,x-2,y-16,1,1,'#fff');ret(c,x+1,y-16,1,1,'#fff');
 ret(c,x-5,y-12,10,8,COR.ninja);ret(c,x-5,y-8,10,1,COR.vermelho);
 ret(c,x-4,y-4,3,f?4:3,COR.ninja);ret(c,x+1,y-4,3,f?3:4,COR.ninja);
}
function balao(c,txt){
 c.font='bold 10px monospace';c.textAlign='center';
 const w=c.measureText(txt).width+12;
 ret(c,206-w/2,84,w,14,'#fffaf0');
 c.fillStyle=COR.vermelho;c.fillText(txt,206,95);
}
function desenhaCena(){
 g.setTransform(1,0,0,1,0,0);
 ceu(g);fundoCastelo(g);chao(g);muralha(g);
 guerreiro(g,36,138,COR.capa);guerreiro(g,18,138,'#6b4a2a');
 for(let i=0;i<S.inimHP;i++)ninja(g,196+i*22,138,(frame>>4)&1);
 if(S.modo==='ataque'&&S.inimHP>0)balao(g,S.cifra);
 efeitos.forEach(e=>{
  const p=e.t;
  if(e.tipo==='flecha'){const x=44+(196-44)*p;ret(g,x,118,10,2,COR.ouro)}
  else if(e.tipo==='impacto'){g.fillStyle=`rgba(220,50,40,${.45*(1-p)})`;g.fillRect(56,70,28,H-70)}
  else if(e.tipo==='escudo'){g.strokeStyle=`rgba(140,200,255,${1-p})`;g.lineWidth=2;g.beginPath();g.arc(70,110,30,0,TAU);g.stroke()}
 });
}
function quadro(t){
 const dt=Math.min(.05,(t-ultimo)/1000||0);ultimo=t;frame++;
 efeitos=efeitos.filter(e=>(e.t+=dt/e.d)<1);
 if(telaAtual==='jogo')desenhaCena();
 requestAnimationFrame(quadro);
}

// ---------- inicialização ----------
ceu(gf);fundoCastelo(gf);chao(gf);
montaTeclado();
requestAnimationFrame(quadro);