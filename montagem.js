// Montagem em 3D: uma cena por fase (3 a 12).
// Coordenadas em metros, no sistema do desenho: x = da frente para trás (bico em 0), y = lateral, z = altura do chão.
// Tudo aqui é ESTUDO: medidas estimadas para mostrar onde cada coisa fica. Não é desenho de fabricação.
import * as THREE from './lib/three.module.js';

const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.1,...o});
export const COR={chassi:0x5b7a99,susp:0xd9822b,dir:0x2f9a5a,freio:0xc0392b,motor:0x4a4d52,agua:0x2f7fd1,comb:0xd8a520,esc:0x9c6b3c,elet:0xe0c020,piloto:0xd9c2a0,gab:0xc9a26b,oficina:0x8a8f96,pneu:0x1a1a1a,inspe:0x2f7fd1,banco:0x6b3a1e,cinto:0xc0392b};
const M={};for(const k in COR)M[k]=mat(COR[k]);
M.piloto=mat(COR.piloto,{transparent:true,opacity:.55,depthWrite:false});
M.chao=mat(0xd8d4cc,{roughness:.9});M.area=mat(0xb5352b,{transparent:true,opacity:.12,depthWrite:false});M.areaL=mat(0x2f7fd1,{transparent:true,opacity:.12,depthWrite:false});

function tube(g,a,b,r,m){const d=b.clone().sub(a),L=d.length();const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,14),m);
 c.position.copy(a).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());c.castShadow=true;g.add(c);return c}
function line(g,pts,r,m){for(let i=0;i<pts.length-1;i++)tube(g,pts[i],pts[i+1],r,m);for(const p of pts){const s=new THREE.Mesh(new THREE.SphereGeometry(r*1.02,12,8),m);s.position.copy(p);g.add(s)}}
function box(g,c,s,m,rotY=0){const b=new THREE.Mesh(new THREE.BoxGeometry(s[0],s[2],s[1]),m);b.position.copy(V(...c));b.rotation.z=rotY;b.castShadow=true;g.add(b);return b}
function cyl(g,c,r,w,m,axis='y'){const k=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,40),m);k.position.copy(V(...c));if(axis==='y')k.rotation.x=Math.PI/2;if(axis==='x')k.rotation.z=Math.PI/2;k.castShadow=true;g.add(k);return k}
const both=f=>{f(1);f(-1)};

// rodas simples (cenas de estrutura)
function rodas(g){for(const [x,r,w,y] of [[.80,.312,.20,.748],[3.22,.325,.235,.752]])both(s=>{cyl(g,[x,s*y,r],r,w,M.pneu);cyl(g,[x,s*(y+.001),r],r*.68,w+.004,mat(0x9a9a9a,{metalness:.8,roughness:.3}))})}
// piloto de 1,82 m, encosto a 35 graus (mesma posição usada no cálculo de folga)
function piloto(g,y=.30){const P=(x,z)=>V(x,y,z);const q=M.piloto;
 const hip=P(1.95,.24),sh=P(2.29,.71),hd=P(2.356,.89),kn=P(1.53,.40),an=P(1.10,.30),toe=P(1.04,.42);
 line(g,[hip,sh],.13,q);line(g,[hip,kn],.075,q);line(g,[kn,an],.055,q);line(g,[an,toe],.045,q);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.11,24,16),q);h.position.copy(hd);g.add(h);line(g,[sh,P(2.05,.50),P(1.84,.60)],.04,q)}

// ---------- chassi tubular (estudo) ----------
function chassi(g,m=M.chassi,fino=false){
 const R1=fino?.012:.019,R2=fino?.009:.0127;
 const half=s=>{const P=(x,y,z)=>V(x,s*y,z);
  line(g,[P(.45,.35,.17),P(.95,.40,.15),P(1.30,.62,.15),P(2.65,.62,.15),P(3.00,.45,.17),P(3.85,.40,.20)],R1,m);   // longarina inferior
  line(g,[P(.45,.35,.45),P(.95,.45,.48),P(1.30,.66,.50),P(2.65,.66,.50),P(3.00,.50,.55),P(3.85,.45,.52)],R1,m);   // longarina superior (soleira)
  for(const [a,b] of [[[.45,.35,.17],[.45,.35,.45]],[[.95,.40,.15],[.95,.45,.48]],[[1.30,.62,.15],[1.30,.66,.50]],[[2.00,.62,.15],[2.00,.66,.50]],[[2.65,.62,.15],[2.65,.66,.50]],[[3.00,.45,.17],[3.00,.50,.55]],[[3.85,.40,.20],[3.85,.45,.52]]])tube(g,P(...a),P(...b),R2,m);
  tube(g,P(1.30,.62,.15),P(2.00,.66,.50),R2,m);tube(g,P(2.00,.66,.50),P(2.65,.62,.15),R2,m);                    // diagonais laterais
  tube(g,P(1.30,.64,.32),P(2.65,.64,.32),R1,m);                                                                     // barra de impacto lateral
  tube(g,P(.45,.35,.17),P(.95,.45,.48),R2,m);tube(g,P(3.00,.45,.17),P(3.85,.45,.52),R2,m);tube(g,P(.95,.40,.15),P(1.30,.66,.50),R2,m);
  line(g,[P(2.65,.66,.50),P(2.65,.45,.90),P(2.65,0,.94)],R1,m);                                                     // arco principal
  tube(g,P(2.65,.45,.90),P(3.30,.47,.54),R2,m);                                                                     // escora do arco
  line(g,[P(1.50,.66,.50),P(1.50,.50,.64),P(1.50,0,.67)],R2,m);                                                     // arco do painel
  tube(g,P(1.00,.12,.15),P(2.65,.12,.15),R2,m);tube(g,P(1.00,.12,.38),P(2.65,.12,.38),R2,m);                        // túnel
  for(const x of[1.3,2.0,2.65])tube(g,P(x,.12,.15),P(x,.12,.38),R2,m);
 };half(1);half(-1);
 for(const [x,y,z] of [[.45,.35,.17],[.45,.35,.45],[.95,.40,.15],[.95,.45,.48],[1.30,.62,.15],[2.00,.62,.15],[2.65,.62,.15],[2.65,.66,.50],[3.00,.45,.17],[3.85,.40,.20],[3.85,.45,.52],[1.50,.66,.50]])tube(g,V(x,y,z),V(x,-y,z),x===2.65||x===1.3?R1:R2,m);
 tube(g,V(1.30,.62,.15),V(2.65,-.62,.15),R2,m);tube(g,V(1.30,-.62,.15),V(2.65,.62,.15),R2,m);                       // X do assoalho
 tube(g,V(3.00,.45,.17),V(3.85,-.40,.20),R2,m);
}
// ---------- suspensão, direção, freios (estudo) ----------
function suspensao(g,simples=false){
 const C=[[.80,.748,.318,.13],[3.22,.752,.325,.135]];
 for(const [x,yw,zw,rd] of C)both(s=>{const P=(a,b,c)=>V(a,s*b,c);const fr=x<2;
  box(g,[x,s*.655,zw],[.07,.05,.30],M.susp);                                                                       // manga de eixo
  line(g,[P(x-.20,fr?.38:.42,.17),P(x,.66,.20),P(x+.20,fr?.40:.40,.18)],.012,M.susp);                              // bandeja inferior
  line(g,[P(x-.15,fr?.42:.48,fr?.46:.53),P(x,.64,fr?.46:.47),P(x+.17,fr?.44:.46,fr?.47:.52)],.011,M.susp);         // bandeja superior
  tube(g,P(x+.02,.58,.21),P(x+.05,.44,fr?.52:.60),.028,mat(0xf2c14e));                                              // mola e amortecedor
  cyl(g,[x,s*.62,zw],rd,.022,mat(0x777777,{metalness:.8,roughness:.35}));                                          // disco
  box(g,[x+.09,s*.60,zw+.09],[.11,.05,.06],M.freio);                                                               // pinça
 });
 // direção: caixa atrás do eixo dianteiro, barras até as mangas, coluna até o volante
 tube(g,V(.95,-.38,.28),V(.95,.38,.28),.022,M.dir);both(s=>tube(g,V(.95,s*.38,.28),V(.90,s*.64,.29),.010,M.dir));
 line(g,[V(.95,.30,.29),V(1.30,.30,.42),V(1.80,.30,.61)],.012,M.dir);
 const vol=new THREE.Mesh(new THREE.TorusGeometry(.17,.014,10,48),M.dir);vol.position.copy(V(1.86,.30,.63));vol.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),V(.5,0,.19).normalize());g.add(vol);
 if(simples)return;
 // pedais e cilindro-mestre
 box(g,[1.04,.30,.30],[.10,.24,.06],M.freio);cyl(g,[1.08,.30,.42],.02,.12,M.freio,'x');
 // linhas de freio (duplo circuito)
 const lf=mat(0xe06a5a);for(const s of[1,-1]){line(g,[V(1.08,.30,.42),V(1.0,s*.20,.18),V(.92,s*.55,.20),V(.82,s*.62,.30)],.004,lf);line(g,[V(1.08,.30,.42),V(1.0,.06,.16),V(2.65,s*.06,.16),V(3.0,s*.40,.19),V(3.22,s*.62,.30)],.004,lf)}
}
// ---------- motor e sistemas (volumes reservados) ----------
function motor(g){
 box(g,[2.95,0,.44],[.46,.60,.46],M.motor);box(g,[3.40,0,.33],[.44,.40,.25],mat(0x63676d));                       // motor (volume) e câmbio
 both(s=>tube(g,V(3.32,s*.18,.32),V(3.22,s*.66,.325),.018,mat(0x888888,{metalness:.7})));                         // semieixos
 const rad=box(g,[.32,0,.33],[.05,.62,.32],M.agua);rad.rotation.z=.35;                                            // radiador
 both(s=>line(g,[V(.36,s*.16,.25),V(.95,s*.07,.20),V(2.62,s*.07,.20),V(2.74,s*.14,.36)],.016,M.agua));
 box(g,[2.54,0,.33],[.16,.90,.32],M.comb);                                                                          // tanque (entre os eixos, atrás dos bancos)
 line(g,[V(2.85,.20,.30),V(3.30,.25,.22),V(3.55,.20,.24)],.022,M.esc);line(g,[V(2.85,-.20,.30),V(3.30,-.25,.22),V(3.55,-.20,.24)],.022,M.esc);
 box(g,[3.68,0,.25],[.26,.70,.17],M.esc);both(s=>tube(g,V(3.80,s*.42,.265),V(3.95,s*.42,.265),.03,M.esc));         // silencioso e ponteiras
 line(g,[V(2.10,0,.36),V(2.62,0,.30),V(3.30,0,.30)],.006,mat(0x222222));                                           // cabos do câmbio
}
// ---------- elétrica e interior ----------
function eletrica(g){
 const el=M.elet;box(g,[.62,.30,.27],[.25,.17,.19],mat(0x333333));box(g,[1.62,-.36,.50],[.06,.20,.14],el);box(g,[2.05,0,.40],[.06,.06,.06],M.freio);
 for(const s of[1,-1]){line(g,[V(1.62,-.30,.48),V(1.10,s*.50,.40),V(.40,s*.55,.42),V(.10,s*.55,.42)],.006,el);line(g,[V(1.62,-.30,.48),V(2.0,s*.10,.30),V(2.65,s*.30,.30),V(3.50,s*.55,.45),V(3.85,s*.55,.45)],.006,el)}
 line(g,[V(.62,.30,.36),V(1.1,.25,.20),V(2.05,0,.40)],.009,mat(0xb03020));
 // bancos e pontos de cinto
 for(const s of[1,-1]){box(g,[2.05,s*.30,.21],[.48,.44,.09],mat(0x6b3a1e));const e=box(g,[2.30,s*.30,.50],[.10,.44,.60],mat(0x6b3a1e));e.rotation.z=-.61;
  for(const p of[[2.15,s*.55,.17],[2.15,s*.08,.17],[2.65,s*.45,.88]]){const k=new THREE.Mesh(new THREE.SphereGeometry(.03,16,10),M.freio);k.position.copy(V(...p));g.add(k)}}
}
// ---------- oficina ----------
function oficina(g){
 const ch=new THREE.Mesh(new THREE.PlaneGeometry(7,5),M.chao);ch.rotation.x=-Math.PI/2;ch.position.set(2.0,.002,0);g.add(ch);
 const pd=mat(0xcfc9be,{transparent:true,opacity:.35,depthWrite:false});
 box(g,[2.0,2.5,1.25],[7,.02,2.5],pd);box(g,[-1.5,0,1.25],[.02,5,2.5],pd);                                         // paredes
 box(g,[2.0,0,.80],[4.0,1.6,.04],mat(0x7a7f86,{metalness:.6}));                                                    // mesa/gabarito do chassi
 for(const x of[.2,3.8])both(s=>box(g,[x,s*.7,.39],[.08,.08,.78],mat(0x55595f)));
 box(g,[2.4,2.15,.45],[2.0,.6,.90],mat(0x8b5e3c));                                                                  // bancada
 const ar=new THREE.Mesh(new THREE.PlaneGeometry(2,2),M.areaL);ar.rotation.x=-Math.PI/2;ar.position.copy(V(4.4,-1.4,.006));g.add(ar); // área de lixamento
 const pt=new THREE.Mesh(new THREE.PlaneGeometry(6.16,3.785),M.area);pt.rotation.x=-Math.PI/2;pt.position.copy(V(2.0,0,.004));g.add(pt); // carro + 1 m
 cyl(g,[-1.3,2.2,.30],.08,.55,M.freio,'z');                                                                        // extintor
}
// ---------- gabaritos da carroceria (cortes a cada 200 mm) ----------
function gabaritos(g,S){const m=M.gab;let n=0;
 for(const k in S){const x=+k,{b,c}=S[k];for(const L of[b,c]){if(L.length<3)continue;const pts=[...L.map(([y,z])=>V(x,y,z)),...L.slice().reverse().map(([y,z])=>V(x,-y,z))];
  const cv=new THREE.CatmullRomCurve3(pts,L===b);g.add(new THREE.Mesh(new THREE.TubeGeometry(cv,pts.length,.007,6,L===b),m));}n++}
 return n}
// ---------- fases ----------
const AV='Estudo: medidas estimadas para mostrar a posição de cada parte. A validação é do engenheiro responsável, com ART.';
const AV2='Medidas estimadas, para planejar. Não é desenho de fabricação.';
export function fases(secoes){
 const F={};
 const nova=(n,o)=>{const g=new THREE.Group();g.visible=false;F[n]={g,lbl:[],dims:[],...o};return F[n]};
 const L=(f,p,t)=>f.lbl.push([V(...p),t]),D=(f,a,b,t)=>f.dims.push([V(...a),V(...b),t]);

 let f=nova(3,{t:'Engenharia: arranjo geral',corpo:'fantasma',aviso:AV,leg:['chassi','piloto','motor','agua','comb'],
  itens:['Piloto de 1,82 m com encosto a 35°: quadril a 1,15 m do eixo dianteiro, cabeça 3 cm abaixo do teto','Motor e câmbio atrás dos bancos (central-traseiro): volume reservado de 0,46 × 0,60 × 0,46 m. O motor só será escolhido depois da resposta do Ibama','Radiador na frente, tanque entre os eixos atrás dos bancos (cerca de 40 L úteis)','Entre-eixos 2.420 mm, bitola (distância entre rodas) cerca de 1.500 mm','Próximo passo do engenheiro: peso de cada peça e centro de gravidade']});
 rodas(f.g);piloto(f.g,.30);piloto(f.g,-.30);motor(f.g);chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.35}),true);
 D(f,[.80,-.95,.02],[3.22,-.95,.02],'entre-eixos 2.420');D(f,[.80,.748,.02],[.80,-.748,.02],'bitola 1.496');D(f,[.80,-.30,.10],[1.95,-.30,.10],'eixo ao quadril 1.150');
 L(f,[2.95,0,.70],'motor (volume reservado)');L(f,[.32,0,.52],'radiador');L(f,[2.54,0,.52],'tanque');L(f,[2.36,.30,1.02],'cabeça: 3 cm de folga');

 f=nova(4,{t:'Oficina: espaço mínimo',corpo:'nao',aviso:AV2,leg:['oficina','area','areaL'],
  itens:['Piso de 7 × 5 m (35 m²): o carro com 1 m livre em volta (área vermelha) mais bancada e corredor','Mesa de chassi (gabarito) de 4,0 × 1,6 m, plana e nivelada, na altura de 0,80 m','Bancada de 2,0 × 0,6 m na parede, com tomadas 220 V','Área de lixamento de fibra separada (azul), com cortina plástica e exaustão','Portão de pelo menos 2,5 m e extintor perto da saída']});
 oficina(f.g);D(f,[-1.5,-2.5,.01],[5.5,-2.5,.01],'7,0 m');D(f,[5.6,2.5,.01],[5.6,-2.5,.01],'5,0 m');D(f,[0,-.9,.83],[4,-.9,.83],'mesa 4,0 m');
 L(f,[2,0,.9],'mesa de chassi');L(f,[2.4,2.15,.95],'bancada');L(f,[4.4,-1.4,.1],'lixamento');L(f,[-1.3,2.2,.65],'extintor');

 f=nova(5,{t:'Chassi tubular',corpo:'fantasma',aviso:AV,leg:['chassi'],
  itens:['Comprimento do chassi 3.400 mm, largura máxima 1.320 mm na cabine','Tubo principal: aço de 38,1 mm × 2,0 mm (estimativa). Tubos secundários: 25,4 mm × 1,5 mm','Arco atrás dos bancos com topo a 0,94 m do chão. A cabine limita a altura, e ele fica abaixo do topo do capacete. O engenheiro decide se ele é exigido e como','Barra de impacto lateral a 0,32 m do chão, em X no assoalho, túnel central para tubos e cabos','Células triangulares: cada retângulo recebe uma diagonal']});
 chassi(f.g);rodas(f.g);D(f,[.45,-.95,.02],[3.85,-.95,.02],'chassi 3.400');D(f,[2.65,.66,.04],[2.65,-.66,.04],'1.320');D(f,[2.65,-.85,0],[2.65,-.85,.94],'arco 940');
 L(f,[2.65,0,.98],'arco principal');L(f,[1.95,-.66,.36],'barra lateral');L(f,[2.0,0,.17],'X do assoalho');L(f,[.45,0,.50],'quadro dianteiro');

 f=nova(6,{t:'Suspensão, direção e freios',corpo:'fantasma',aviso:AV,leg:['chassi','susp','dir','freio'],
  itens:['Duplo A (duas bandejas por roda) nas quatro rodas, com mola e amortecedor juntos','Caixa de direção atrás do eixo dianteiro, a 0,28 m do chão, com coluna até o volante','Discos de cerca de 260 mm na frente e 270 mm atrás, com pinça (estimativa)','Freio em dois circuitos a partir do cilindro-mestre junto aos pedais','Use mangas, rolamentos, pinças e terminais novos e de linha']});
 chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.3}),true);rodas(f.g);suspensao(f.g);
 D(f,[.80,.748,.02],[.80,-.748,.02],'bitola 1.496');D(f,[3.22,.752,.02],[3.22,-.752,.02],'bitola 1.504');
 L(f,[.80,-.66,.55],'bandejas');L(f,[.95,0,.33],'caixa de direção');L(f,[1.08,.30,.50],'cilindro-mestre');L(f,[3.31,-.60,.48],'pinça e disco');

 f=nova(7,{t:'Motor, câmbio e sistemas',corpo:'fantasma',aviso:AV+' O motor ainda não foi escolhido: aguarda a resposta do Ibama.',leg:['chassi','motor','agua','comb','esc'],
  itens:['Motor e câmbio atrás dos bancos, presos ao chassi por coxins (apoios de borracha)','Semieixos do câmbio até as rodas traseiras','Água: radiador na frente, dois tubos pelo túnel até o motor (cerca de 2,5 m cada)','Tanque protegido entre os eixos, longe do escape','Escape com catalisador e silencioso atrás, saídas na traseira']});
 chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.3}),true);rodas(f.g);motor(f.g);
 D(f,[.32,-.45,.05],[2.74,-.45,.05],'tubos de água 2.400');L(f,[2.95,0,.72],'motor');L(f,[3.40,.30,.55],'câmbio');L(f,[.32,0,.55],'radiador');L(f,[2.54,0,.53],'tanque');L(f,[3.70,-.35,.30],'silencioso');

 f=nova(8,{t:'Carroceria: modelo, moldes e peças',corpo:'fantasma',aviso:AV2,leg:['gab','chassi'],
  itens:[]});
 const ng=gabaritos(f.g,secoes);chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.25}),true);rodas(f.g);
 f.itens=[`Modelo em tamanho real (plug) feito sobre ${ng} gabaritos de MDF, um a cada 200 mm (linhas marrons)`,'Cada gabarito é o corte da carroceria naquele ponto e sai do modelo 3D, para corte a laser ou CNC','Depois vêm massa, lixa e primer no modelo; do modelo saem os moldes em partes e deles as peças em fibra de vidro','Peças previstas: frente com capô, cabine, duas portas, traseira com tampa do motor','Faróis, lanternas e retrovisores precisam ser homologados'];
 D(f,[-.12,-1.05,.02],[4.04,-1.05,.02],'carroceria 4.160');L(f,[2.0,0,1.15],'gabaritos a cada 200 mm');

 f=nova(9,{t:'Elétrica e interior',corpo:'fantasma',aviso:AV+' Os pontos de cinto também são cálculo do engenheiro.',leg:['elet','banco','cinto'],
  itens:['Bateria na frente, perto do radiador; caixa de fusíveis sob o painel, lado do passageiro','Chicote novo pelo túnel até a traseira, com conectores vedados','Chave geral no console, ao alcance do piloto','Três pontos de cinto por banco (vermelho): dois no assoalho e um no arco','Isolamento de calor e ruído na parede do motor, no túnel e no assoalho']});
 chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.25}),true);rodas(f.g);eletrica(f.g);
 L(f,[.62,.30,.42],'bateria');L(f,[1.62,-.36,.62],'fusíveis');L(f,[2.05,0,.48],'chave geral');L(f,[2.65,.45,.98],'cinto (ponto alto)');

 f=nova(10,{t:'Testes e ajustes',corpo:'cheio',aviso:AV2,leg:['inspe'],
  itens:['Pesar com uma balança sob cada roda (quatro pontos azuis)','Reapertar e marcar com tinta: rodas, bandejas, pinças e terminais, a cada sessão','Medir temperatura de água, óleo, cabine e tanque','Velocidades por etapas: 20, 40, 60 e 80 km/h, só em local fechado','Rodar de 300 a 500 km antes de pintar']});
 for(const [x,y] of [[.80,.748],[3.22,.752]])both(s=>{box(f.g,[x,s*y,.01],[.45,.30,.02],M.inspe)});
 L(f,[.80,-.75,.75],'balança e reaperto');L(f,[3.22,-.75,.80],'balança e reaperto');L(f,[.32,0,.70],'temperatura da água');

 f=nova(11,{t:'Pintura e montagem final',corpo:'cheio',aviso:AV2,leg:[],
  itens:['Desmontar e identificar cada peça e parafuso','Primer, lixa em bloco e conferência dos reflexos com luz lateral','Todas as peças pintadas juntas, com cor de código comercial','Remontar seguindo a lista de torques. Refazer alinhamento, faróis e sangria de freio','Pesar e fotografar frente, traseira e laterais para a Senatran']});
 L(f,[1.1,-.85,.75],'conferir reflexos');L(f,[2.0,0,1.18],'pintar tudo junto');

 f=nova(12,{t:'Legalização',corpo:'cheio',aviso:AV2+' Exigências a confirmar com o Detran/RS e a ITL.',leg:[],
  itens:['Placa traseira já no modelo; falta desenhar a luz de placa','Placa dianteira: o bico em ponta ainda não tem lugar para ela. Precisa ser resolvido antes dos moldes','Número do chassi gravado na estrutura e nos vidros','Faróis, lanternas, setas e retrovisores homologados, na altura e posição legais','Cinto de três pontos nos dois bancos']});
 L(f,[3.87,0,.50],'placa traseira e luz');L(f,[-.05,0,.45],'placa dianteira: falta lugar');L(f,[2.0,-.62,.25],'número do chassi');L(f,[.15,-.55,.50],'faróis e setas');L(f,[3.85,-.55,.55],'lanternas');L(f,[1.47,-.86,.90],'retrovisor');
 return F;
}
