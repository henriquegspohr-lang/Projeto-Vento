// Montagem em 3D: uma cena por fase (3 a 12).
// Coordenadas em metros, no sistema do desenho: x = da frente para trás (bico em 0), y = lateral, z = altura do chão.
// Tudo aqui é ESTUDO: medidas estimadas para mostrar onde cada coisa fica. Não é desenho de fabricação.
import * as THREE from './lib/three.module.js';

const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.1,...o});
export const COR={chassi:0x5b7a99,susp:0xd9822b,dir:0x2f9a5a,freio:0xc0392b,motor:0x4a4d52,agua:0x2f7fd1,comb:0xd8a520,esc:0x9c6b3c,elet:0xe0c020,piloto:0xd9c2a0,gab:0xc9a26b,oficina:0x8a8f96,pneu:0x1a1a1a,inspe:0x2f7fd1,solda:0xf0a030,ponto:0x1f6fd1,banco:0x6b3a1e,cinto:0xc0392b};
const M={};for(const k in COR)M[k]=mat(COR[k]);
M.piloto=mat(COR.piloto,{transparent:true,opacity:.55,depthWrite:false});
M.chao=mat(0xd8d4cc,{roughness:.9});M.area=mat(0xb5352b,{transparent:true,opacity:.12,depthWrite:false});M.areaL=mat(0x2f7fd1,{transparent:true,opacity:.12,depthWrite:false});

export const EST={tubos:{},nos:new Map()};let CONTA=false;
function tube(g,a,b,r,m){const d=b.clone().sub(a),L=d.length();if(CONTA){const k=Math.round(r*2000*10)/10;EST.tubos[k]=(EST.tubos[k]||0)+L;for(const p of[a,b]){const key=p.toArray().map(v=>v.toFixed(2)).join(',');EST.nos.set(key,(EST.nos.get(key)||0)+1)}}const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,14),m);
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
  line(g,[P(1.50,.50,.64),P(1.95,.36,.95),P(2.35,.30,1.00),P(2.65,.45,.90)],R2,m);                                  // tubo do teto (dobradiças da porta)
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
 line(g,[V(.95,-.30,.29),V(1.30,-.30,.42),V(1.80,-.30,.61)],.012,M.dir);
 const vol=new THREE.Mesh(new THREE.TorusGeometry(.17,.014,10,48),M.dir);vol.position.copy(V(1.86,-.30,.63));vol.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),V(.5,0,.19).normalize());g.add(vol);
 if(simples)return;
 // pedais e cilindro-mestre
 box(g,[1.04,-.30,.30],[.10,.24,.06],M.freio);cyl(g,[1.08,-.30,.42],.02,.12,M.freio,'x');
 // linhas de freio (duplo circuito)
 const lf=mat(0xe06a5a);for(const s of[1,-1]){line(g,[V(1.08,-.30,.42),V(1.0,s*.20,.18),V(.92,s*.55,.20),V(.82,s*.62,.30)],.004,lf);line(g,[V(1.08,-.30,.42),V(1.0,.06,.16),V(2.65,s*.06,.16),V(3.0,s*.40,.19),V(3.22,s*.62,.30)],.004,lf)}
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
 const el=M.elet;box(g,[.62,.30,.27],[.25,.17,.19],mat(0x333333));box(g,[1.62,.36,.50],[.06,.20,.14],el);box(g,[2.05,0,.40],[.06,.06,.06],M.freio);
 for(const s of[1,-1]){line(g,[V(1.62,.30,.48),V(1.10,s*.50,.40),V(.40,s*.55,.42),V(.10,s*.55,.42)],.006,el);line(g,[V(1.62,.30,.48),V(2.0,s*.10,.30),V(2.65,s*.30,.30),V(3.50,s*.55,.45),V(3.85,s*.55,.45)],.006,el)}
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

// ---------- detalhes clicáveis (estudo para o engenheiro, com ART) ----------
const MD={aco:mat(0x8d969e,{metalness:.75,roughness:.35}),solda:mat(0xc8a060,{metalness:.6,roughness:.5}),parafuso:mat(0x4b4f55,{metalness:.8,roughness:.3}),
 chapa:mat(0x7d8790,{metalness:.7,roughness:.4}),borracha:mat(0x1c1c1c,{roughness:.9}),fibra:mat(0xb5352b,{roughness:.4}),bucha:mat(0xd9822b),rot:mat(0xb8bcc2,{metalness:.9,roughness:.2})};
const P0=V(2.0,3.4,.55);  // bancada virtual ao lado do carro
const at=(x,y,z)=>P0.clone().add(new THREE.Vector3(x,z,-y));
function tb(g,a,b,r,m){return tube(g,a,b,r,m)}
function anel(g,c,eixo,r,m=MD.solda,e=.0035){const t=new THREE.Mesh(new THREE.TorusGeometry(r,e,8,40),m);t.position.copy(c);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),eixo.clone().normalize());g.add(t);return t}
function chapa(g,c,sz,m=MD.chapa,rot=[0,0,0]){const b=new THREE.Mesh(new THREE.BoxGeometry(sz[0],sz[2],sz[1]),m);b.position.copy(c);b.rotation.set(...rot);g.add(b);return b}
function paraf(g,c,eixo,d,L){ // parafuso sextavado com porca e arruelas, d em metros
 const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),eixo.clone().normalize());const o=new THREE.Group();o.position.copy(c);o.quaternion.copy(q);g.add(o);
 const ad=(geo,y,m)=>{const k=new THREE.Mesh(geo,m);k.position.y=y;o.add(k)};
 ad(new THREE.CylinderGeometry(d/2,d/2,L,20),0,MD.parafuso);ad(new THREE.CylinderGeometry(d*.85,d*.85,d*.65,6),L/2+d*.32,MD.parafuso);
 ad(new THREE.CylinderGeometry(d*.85,d*.85,d*.8,6),-L/2+d*.6,MD.parafuso);for(const y of[L/2-d*.1,-L/2+d*1.15])ad(new THREE.CylinderGeometry(d*1.05,d*1.05,d*.18,24),y,MD.rot);return o}
const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
export const DET={
 no:{t:'Nó soldado do chassi',f:5,itens:['Tubo principal de aço 38,1 × 2,0 mm (estimativa); tubo secundário 25,4 × 1,5 mm','Ponta do tubo recortada em "boca de lobo" para encostar sem folga no outro tubo (folga máxima de cerca de 1 mm)','Cordão de solda em volta toda do encontro, sem interrupção','Chapa de reforço triangular de 3 mm nos nós mais carregados: arco, pés do arco e suportes de suspensão','Processo (MIG ou TIG), arame e inspeção com líquido penetrante: definidos pelo engenheiro'],
  monta(g,L,D){const a=at(-.25,0,0),b=at(.25,0,0),c=at(0,0,0);tb(g,a,b,.019,MD.aco);tb(g,c,at(0,0,.30),.0127,MD.aco);tb(g,c,at(.22,0,.22),.0127,MD.aco);
   anel(g,at(0,0,.019),Y,.0135);anel(g,at(.015,0,.016),new THREE.Vector3(.7,.7,0),.0135);
   const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.09,0),new THREE.Vector2(0,.09)]);const gu=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.003,bevelEnabled:false}),MD.chapa);gu.position.copy(at(-.11,.0015,.019));g.add(gu);
   L.push([at(-.2,0,.05),'tubo 38,1 × 2,0'],[at(0,0,.28),'tubo 25,4 × 1,5'],[at(.05,0,.06),'solda em volta toda'],[at(-.08,0,.08),'reforço 3 mm']);D.push([at(-.25,0,-.06),at(.25,0,-.06),'500 de exemplo'])}},
 orelha:{t:'Suporte da bandeja (ponto de fixação da suspensão)',f:6,itens:['Duas orelhas de chapa de aço de 5 mm soldadas no tubo, com 30 mm de vão entre elas (estimativa)','Furo de 12,5 mm para parafuso M12 classe 10.9, com porca autotravante e arruelas','Na bandeja: bucha de borracha ou poliuretano, ou terminal rotular (ponta articulada)','O tubo de baixo recebe reforço no ponto da orelha','Torque: tabela do parafuso, definida pelo engenheiro. Depois do aperto, marcar com tinta'],
  monta(g,L,D){tb(g,at(-.2,0,0),at(.2,0,0),.019,MD.aco);for(const y of[-.0175,.0175])chapa(g,at(0,y,.05),[.06,.005,.07]);
   const bu=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.03,24),MD.bucha);bu.position.copy(at(0,0,.065));g.add(bu);   tb(g,at(.02,0,.065),at(.25,0,.065),.0127,MD.susp);paraf(g,at(0,0,.065),V(0,1,0),.012,.075);
   L.push([at(0,.05,.10),'parafuso M12 10.9'],[at(0,-.04,.11),'orelha 5 mm'],[at(.2,0,.09),'bandeja'],[at(0,0,.02),'tubo do chassi']);D.push([at(-.06,-.0175,.12),at(-.06,.0175,.12),'vão 30'])}},
 amort:{t:'Fixação da mola e amortecedor',f:6,itens:['Em cima: suporte de chapa de 5 mm soldado ao chassi; embaixo: orelhas na bandeja inferior','Parafuso passante M10 ou M12 classe 10.9, porca autotravante','Mola e amortecedor juntos (coilover) com regulagem de altura','Curso, carga da mola e ângulo de montagem: cálculo do engenheiro'],
  monta(g,L,D){tb(g,at(0,0,0),at(0,0,.30),.028,mat(0xf2c14e));tb(g,at(0,0,.30),at(0,0,.36),.012,MD.rot);for(const y of[-.016,.016]){chapa(g,at(0,y,.37),[.05,.005,.06]);chapa(g,at(0,y,-.01),[.05,.005,.06])}
   paraf(g,at(0,0,.375),V(0,1,0),.011,.06);paraf(g,at(0,0,-.015),V(0,1,0),.011,.06);L.push([at(0,.05,.38),'suporte no chassi + M12'],[at(0,0,.15),'mola e amortecedor'],[at(0,.05,-.02),'orelha na bandeja + M12'])}},
 direcao:{t:'Fixação da caixa de direção',f:6,itens:['Caixa de direção de linha (de carro de série), presa por duas abraçadeiras','Abraçadeiras de chapa de 4 mm com dois parafusos M10 classe 8.8 cada','Altura da caixa alinhada com as bandejas, para não mexer na direção quando a roda sobe (cálculo do engenheiro)'],
  monta(g,L,D){tb(g,at(-.25,0,0),at(.25,0,0),.022,M.dir);for(const x of[-.15,.15]){const r=new THREE.Mesh(new THREE.TorusGeometry(.026,.006,8,24,Math.PI),MD.chapa);r.position.copy(at(x,0,0));r.rotation.y=Math.PI/2;g.add(r);chapa(g,at(x,0,-.03),[.03,.08,.006]);paraf(g,at(x,.035,-.01),V(0,0,1),.010,.05);paraf(g,at(x,-.035,-.01),V(0,0,1),.010,.05)}
   L.push([at(0,0,.05),'caixa de direção'],[at(.15,.05,-.05),'abraçadeira 4 mm + 2 × M10'])}},
 cinto:{t:'Ancoragem do cinto de segurança',f:9,itens:['Três pontos por banco: dois no assoalho e um alto, no arco atrás do ombro','Chapa de reforço de 3 mm × 60 × 60 mm soldada no tubo, com porca soldada por baixo','Parafuso padrão de cinto 7/16" (rosca UNF), que vem com o cinto homologado','Posição e resistência: cálculo do engenheiro. A ITL confere'],
  monta(g,L,D){tb(g,at(-.2,0,0),at(.2,0,0),.019,MD.aco);chapa(g,at(0,0,.0215),[.06,.06,.003]);paraf(g,at(0,0,.03),V(0,1,0),.011,.04);chapa(g,at(.03,0,.055),[.07,.03,.004],mat(0x333333),[0,0,.5]);
   const fita=new THREE.Mesh(new THREE.BoxGeometry(.05,.002,.20),mat(0x222222));fita.position.copy(at(.12,0,.13));fita.rotation.z=-.6;g.add(fita);
   L.push([at(0,0,.07),'parafuso 7/16" UNF'],[at(-.05,.04,.03),'chapa 3 mm 60 × 60'],[at(.14,0,.20),'cinto homologado']);D.push([at(-.03,-.05,.03),at(.03,-.05,.03),'60'])}},
 banco:{t:'Fixação do banco',f:9,itens:['Banco preso em dois trilhos, cada trilho com dois parafusos M8 classe 8.8 (quatro por banco)','Contra-chapa de 3 mm embaixo do assoalho em cada parafuso, para não rasgar','Trilhos com regulagem: escolha o curso depois de sentar no chassi (fase 5)'],
  monta(g,L,D){for(const y of[-.20,.20]){tb(g,at(-.25,y,0),at(.25,y,0),.019,MD.aco);chapa(g,at(0,y,.035),[.42,.03,.012],MD.rot);for(const x of[-.15,.15])paraf(g,at(x,y,.03),V(0,1,0),.008,.05)}
   chapa(g,at(0,0,.10),[.46,.44,.08],mat(0x6b3a1e));L.push([at(0,0,.16),'banco'],[at(.15,.20,.07),'trilho + 2 × M8'],[at(-.15,-.20,-.03),'contra-chapa 3 mm']);D.push([at(-.25,-.30,0),at(-.25,.30,0),'distância entre trilhos 400'])}},
 coxim:{t:'Coxim do motor',f:7,itens:['Três ou quatro coxins de borracha entre motor/câmbio e chassi (o número depende do motor escolhido)','Suporte no chassi: chapa de 5 mm soldada com reforço; suporte no motor: o do próprio motor ou peça usinada','Parafusos M10 classe 10.9 com porca autotravante','Só é desenhado de verdade depois de escolher o motor, e o motor só depois da resposta do Ibama'],
  monta(g,L,D){tb(g,at(-.2,0,0),at(.2,0,0),.019,MD.aco);chapa(g,at(0,0,.04),[.10,.08,.005]);const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.05,24),MD.borracha);c.position.copy(at(0,0,.07));g.add(c);
   chapa(g,at(0,0,.10),[.10,.08,.005]);chapa(g,at(0,0,.16),[.16,.12,.10],M.motor);for(const x of[-.035,.035])paraf(g,at(x,0,.05),V(0,1,0),.010,.03);
   L.push([at(0,0,.23),'motor (a definir)'],[at(0,.05,.07),'coxim de borracha'],[at(-.05,.05,.02),'suporte 5 mm + M10'])}},
 carroceria:{t:'Fixação da carroceria no chassi',f:8,itens:['Abas de chapa de 3 mm soldadas no chassi, a cada 300 a 400 mm na volta toda','Na fibra: bucha metálica colada e laminada por dentro (inserto), para o parafuso não rachar a peça','Parafuso M8 com arruela larga e calço de borracha de 3 mm entre fibra e chapa','Peças que abrem (capôs e portas) usam dobradiça e fecho próprios'],
  monta(g,L,D){tb(g,at(-.2,0,0),at(.2,0,0),.019,MD.aco);chapa(g,at(0,0,.03),[.05,.05,.003]);chapa(g,at(0,0,.036),[.05,.05,.003],MD.borracha);
   const f=new THREE.Mesh(new THREE.BoxGeometry(.30,.005,.12),MD.fibra);f.position.copy(at(0,0,.0405));g.add(f);paraf(g,at(0,0,.045),V(0,1,0),.008,.03);
   L.push([at(.1,0,.06),'carroceria em fibra'],[at(0,.04,.075),'M8 + arruela larga'],[at(-.06,.04,.028),'aba 3 mm + borracha 3 mm'])}},
 dobradica:{t:'Dobradiça da porta de levantar',f:8,itens:['Dobradiças no teto, no canto de trás da porta: a porta sobe e vai na diagonal para trás, girando cerca de 100° (estudo de forma: eixo e ângulo finais são do engenheiro)','O arco de proteção ganha um tubo ao longo do teto, de cada lado, para receber as dobradiças. A dobradiça fica acima da cabeça e não pode tirar a folga de 3 cm','Dobradiça de aço com pino de 12 mm e bucha de bronze, presa por quatro parafusos M8 classe 8.8 numa chapa de 4 mm soldada no chassi','Dois amortecedores a gás por porta (como os de tampa traseira), escolhidos pelo peso real da porta','Na fibra da porta: chapa de reforço laminada por dentro no ponto da dobradiça e do amortecedor','Aberta, a porta chega a cerca de 2,0 m de altura e os dois lados juntos ocupam cerca de 2,4 m de largura: conferir garagem e oficina','Saída de emergência: fecho que abre por dentro sem energia e plano para o caso de o carro virar (o teto bloqueia a porta). Com dobradiça no teto, o carro capotado prende a porta: pino de dobradiça que sai por dentro ou vidro removível. Ponto a resolver com o engenheiro'],
  monta(g,L,D){tb(g,at(-.2,0,0),at(.2,0,0),.019,MD.aco);chapa(g,at(0,0,.04),[.10,.06,.004]);for(const x of[-.035,.035])for(const y of[-.02,.02])paraf(g,at(x,y,.04),V(0,1,0),.008,.03);
   const pi=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.09,16),MD.rot);pi.position.copy(at(0,0,.07));pi.rotation.z=Math.PI/2;g.add(pi);
   for(const x of[-.03,.03]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.025,20),mat(0xb08d57,{metalness:.7,roughness:.4}));b.position.copy(at(x,0,.07));b.rotation.z=Math.PI/2;g.add(b)}
   chapa(g,at(0,.05,.12),[.07,.08,.004],MD.chapa,[0,0,.4]);const f=new THREE.Mesh(new THREE.BoxGeometry(.28,.005,.14),MD.fibra);f.position.copy(at(.06,0,.16));f.rotation.z=.4;g.add(f);
   tb(g,at(.12,-.04,.02),at(.18,-.04,.20),.009,mat(0x222222));tb(g,at(.18,-.04,.20),at(.21,-.04,.29),.004,MD.rot);
   L.push([at(0,.06,.04),'chapa 4 mm + 4 × M8'],[at(0,0,.10),'pino 12 + bucha de bronze'],[at(.12,0,.24),'porta em fibra com reforço'],[at(.22,-.04,.16),'amortecedor a gás'])}},
 cg:{t:'Balanço de peso e centro de gravidade',f:3,itens:['Estimativa de peso: chassi 90 kg, carroceria em fibra 110 kg, motor e câmbio 150 kg, suspensão, rodas e freios 120 kg, interior, vidros e elétrica 90 kg, fluidos e tanque cheio 50 kg','Total sem ocupantes: cerca de 610 kg (estimativa, a confirmar pesando cada peça)','Alvo: 40% na frente e 60% atrás, comum em carro de motor central','Centro de gravidade (bolinha) perto de 0,40 m do chão e cerca de 1,45 m atrás do eixo dianteiro','O engenheiro refaz a conta com os pesos reais e calcula molas e freios a partir dela'],
  monta(g,L,D){tb(g,at(-.30,0,0),at(.30,0,0),.008,MD.aco);for(const [x,h,c] of [[-.30,.12,0x2f7fd1],[.30,.18,0xb5352b]]){chapa(g,at(x,0,h/2),[.10,.10,h],mat(c))}
   const s=new THREE.Mesh(new THREE.SphereGeometry(.035,24,16),mat(0xf0a030));s.position.copy(at(.06,0,.10));g.add(s);
   L.push([at(-.30,0,.16),'frente 40% (cerca de 245 kg)'],[at(.30,0,.22),'trás 60% (cerca de 365 kg)'],[at(.06,0,.17),'centro de gravidade']);D.push([at(-.30,-.08,0),at(.30,-.08,0),'entre-eixos 2.420, em escala reduzida'])}},
 folga:{t:'Folga da cabeça e dobradiça da porta',f:3,itens:['Piloto de 1,82 m com encosto a 35°: topo da cabeça a cerca de 3 cm do teto por dentro (altura sentado estimada em 95 cm)','A dobradiça da porta fica no teto, logo acima e um pouco atrás da cabeça','Ela tem de caber na espessura do teto (fibra de 4 a 6 mm mais o tubo do chassi) sem tirar essa folga','Se não couber, as saídas são dobradiça aparente por fora ou teto alguns milímetros mais alto','Confirmar tudo sentado no gabarito de madeira (fase 1)'],
  monta(g,L,D){const h=new THREE.Mesh(new THREE.SphereGeometry(.11,32,20),mat(COR.piloto));h.position.copy(at(0,0,0));g.add(h);
   chapa(g,at(.02,0,.145),[.50,.30,.006],MD.fibra);tb(g,at(-.25,.10,.165),at(.30,.10,.165),.0127,MD.aco);
   chapa(g,at(.10,.10,.150),[.08,.04,.012],MD.rot);
   L.push([at(0,0,-.05),'cabeça (1,82 m sentado)'],[at(-.15,0,.19),'teto em fibra'],[at(.30,.10,.20),'tubo do teto'],[at(.10,.12,.12),'dobradiça']);D.push([at(-.14,-.12,.11),at(-.14,-.12,.142),'folga 30'])}},
 mesa:{t:'Mesa de chassi (gabarito de solda)',f:4,itens:['Tampo de chapa de aço de 10 mm ou perfis retos de 100 mm, com 4,0 × 1,6 m, nivelado com variação máxima de 1 mm','Altura de trabalho de 0,80 m sobre pés reguláveis','Linhas de centro e dos eixos riscadas no tampo, para medir tudo a partir delas','Suportes em L parafusados na mesa seguram cada tubo na altura do desenho enquanto é ponteado','Grampos de solda e esquadros magnéticos: o chassi só sai da mesa depois de todo soldado e medido'],
  monta(g,L,D){chapa(g,at(0,0,0),[.60,.40,.02],MD.chapa);for(const x of[-.27,.27])for(const y of[-.17,.17])tb(g,at(x,y,-.01),at(x,y,-.25),.015,MD.parafuso);
   for(const x of[-.15,.15]){chapa(g,at(x,0,.05),[.04,.06,.08],MD.aco)}tb(g,at(-.25,0,.10),at(.25,0,.10),.019,mat(COR.chassi));
   const gr=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,8,20,Math.PI*1.4),mat(0xc0392b));gr.position.copy(at(.15,0,.11));g.add(gr);
   const ln=mat(0x1f6fd1);chapa(g,at(0,0,.0105),[.60,.003,.001],ln);
   L.push([at(0,0,.16),'tubo apoiado no suporte'],[at(.15,.05,.06),'suporte em L parafusado'],[at(.20,0,.15),'grampo'],[at(-.20,.12,.02),'linha de centro riscada'],[at(.27,.17,-.20),'pé regulável']);D.push([at(-.30,-.22,0),at(.30,-.22,0),'mesa 4.000, em escala reduzida'])}},
 lixa:{t:'Área de lixamento de fibra',f:4,itens:['Canto separado de cerca de 2 × 2 m, com cortina plástica até o teto','Exaustor de janela de 30 a 40 cm soprando para fora, longe de vizinhos','Máscara PFF2 ou respirador com filtro para poeira e para vapor de resina, óculos fechados e luvas nitrílicas','Aspirador de pó ligado à lixadeira; nunca varrer a poeira de fibra a seco','Resina e catalisador guardados longe de calor, com extintor por perto'],
  monta(g,L,D){chapa(g,at(0,0,0),[.50,.50,.006],mat(0xb5c9e0));chapa(g,at(0,.25,.22),[.50,.004,.44],mat(0xdde6ee,{transparent:true,opacity:.5}));
   const ve=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.03,32),MD.chapa);ve.position.copy(at(-.24,0,.30));ve.rotation.z=Math.PI/2;g.add(ve);
   chapa(g,at(.05,-.05,.04),[.12,.08,.06],mat(0x2f7fd1));L.push([at(0,.25,.47),'cortina plástica'],[at(-.24,0,.40),'exaustor para fora'],[at(.05,-.05,.10),'lixadeira com aspirador']);D.push([at(-.25,-.30,0),at(.25,-.30,0),'cerca de 2 m'])}},
 arco:{t:'Pé do arco principal',f:5,itens:['Arco principal atrás dos bancos em tubo 38,1 × 2,0 mm (estimativa), dobrado sem amassar (dobradeira com matriz)','Cada pé apoiado em nó da longarina, com chapa de reforço de 3 mm dos dois lados','Escora diagonal para trás até o quadro do motor, com ângulo de pelo menos 30°','O arco também recebe o ponto alto do cinto e o tubo do teto que segura as dobradiças da porta','Se o arco é exigido e em que medida é decisão do engenheiro e da ITL'],
  monta(g,L,D){tb(g,at(-.25,0,0),at(.25,0,0),.019,MD.aco);tb(g,at(0,0,0),at(0,0,.40),.019,MD.aco);tb(g,at(0,0,.30),at(.25,0,.08),.0127,MD.aco);
   for(const y of[-.0215,.0215]){const sh=new THREE.Shape([new THREE.Vector2(-.07,0),new THREE.Vector2(.07,0),new THREE.Vector2(0,.10)]);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.003,bevelEnabled:false}),MD.chapa);m.position.copy(at(0,y,.019));g.add(m)}
   anel(g,at(0,0,.019),Y,.02);anel(g,at(.21,0,.10),new THREE.Vector3(.7,.7,0),.0135);
   L.push([at(0,0,.44),'arco 38,1 × 2,0'],[at(.10,.04,.08),'reforço 3 mm dos dois lados'],[at(.22,0,.20),'escora para trás'],[at(-.20,0,.05),'longarina']);D.push([at(.05,-.06,0),at(.05,-.06,.40),'topo do arco a 940 do chão'])}},
 teto:{t:'Tubo do teto para as dobradiças',f:5,itens:['Novo com a porta de levantar: um tubo de cada lado, do arco principal ao arco do painel, passando por dentro do teto','Tubo de 25,4 × 1,5 mm (estimativa), dobrado para acompanhar o teto, a cerca de 1,0 m do chão','Chapa de 4 mm soldada no tubo, com porcas soldadas, para a dobradiça da porta','Ponto da mola a gás em outra chapa, mais à frente no mesmo tubo','O tubo não pode descer sobre a cabeça: folga de 3 cm a confirmar no gabarito'],
  monta(g,L,D){const c=new THREE.CatmullRomCurve3([at(-.30,0,-.10),at(-.10,0,.02),at(.15,0,.04),at(.30,0,-.05)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(c,40,.0127,12,false),MD.aco));
   chapa(g,at(.12,-.018,.04),[.08,.006,.05]);for(const x of[.10,.14])paraf(g,at(x,-.03,.04),V(0,1,0),.008,.03);chapa(g,at(-.10,-.018,.02),[.05,.006,.04]);
   L.push([at(0,0,.10),'tubo do teto 25,4 × 1,5'],[at(.15,-.05,.08),'chapa 4 mm da dobradiça'],[at(-.12,-.05,.07),'ponto da mola a gás'],[at(.30,0,-.10),'vai ao arco principal'],[at(-.30,0,-.15),'vem do arco do painel'])}},
 cubo:{t:'Manga, cubo e roda',f:6,itens:['Manga de eixo, cubo e rolamento novos, do mesmo carro de série das pinças','Porca do cubo nova a cada montagem, no torque do fabricante, travada (contrapino ou porca de colar)','Roda presa por 4 ou 5 parafusos ou porcas no padrão do cubo, apertados em cruz com torquímetro','Rótulas (articulações) das bandejas presas na manga com porca autotravante e contrapino','Conferir folga do rolamento com a roda no ar antes de baixar o carro'],
  monta(g,L,D){chapa(g,at(0,0,0),[.06,.05,.26],MD.chapa);const cu=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.06,32),MD.rot);cu.position.copy(at(0,.05,0));cu.rotation.x=Math.PI/2;g.add(cu);
   for(let i=0;i<4;i++){const a=i*Math.PI/2;paraf(g,at(.035*Math.cos(a),.09,.035*Math.sin(a)),V(0,1,0),.012,.04)}
   for(const z of[-.13,.13]){const r=new THREE.Mesh(new THREE.SphereGeometry(.02,16,10),MD.rot);r.position.copy(at(0,-.02,z));g.add(r);tb(g,at(0,-.02,z),at(0,-.20,z),.011,MD.bucha)}
   L.push([at(0,.12,.07),'parafusos da roda em cruz'],[at(0,.05,-.07),'cubo e rolamento novos'],[at(0,-.12,.17),'rótula + porca autotravante'],[at(.05,0,-.15),'manga de eixo'])}},
 linha:{t:'Linha de freio rígida',f:6,itens:['Tubo de aço revestido ou cobre-níquel de 4,75 mm (3/16"), com ponta dobrada dupla (flange duplo) feita com ferramenta própria','Presa ao chassi com abraçadeira de nylon ou metal com borracha a cada 300 mm, no máximo','Longe do escape e de partes que se mexem; curvas suaves, sem amassar','Na roda, flexível novo homologado, sem torcer com a direção virada e a suspensão no fim do curso','Dois circuitos separados; sangria completa e teste de vazamento com pedal pressionado'],
  monta(g,L,D){tb(g,at(-.25,0,0),at(.25,0,0),.019,MD.aco);const lf=mat(0xe06a5a);tb(g,at(-.25,0,-.035),at(.22,0,-.035),.0024,lf);
   for(const x of[-.15,.10]){const ab=new THREE.Mesh(new THREE.TorusGeometry(.024,.004,8,24),mat(0x222222));ab.position.copy(at(x,0,-.012));ab.rotation.y=Math.PI/2;g.add(ab)}
   const p=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.025,6),MD.rot);p.position.copy(at(.235,0,-.035));p.rotation.z=Math.PI/2;g.add(p);tb(g,at(.25,0,-.035),at(.25,0,-.20),.005,mat(0x111111));
   L.push([at(-.05,0,-.07),'tubo 4,75 mm (3/16")'],[at(-.15,0,.04),'abraçadeira a cada 300 mm'],[at(.25,0,-.01),'conexão com flange duplo'],[at(.28,0,-.17),'flexível novo']);D.push([at(-.15,.05,-.06),at(.10,.05,-.06),'até 300'])}},
 tanque:{t:'Fixação do tanque de combustível',f:7,itens:['Tanque entre os eixos, atrás dos bancos, dentro da estrutura do chassi (cerca de 40 L úteis)','Preso por duas cintas de aço de 30 × 2 mm com tira de borracha, parafusos M8 em orelhas soldadas','Parede corta-fogo de chapa entre tanque e cabine e entre tanque e motor','Respiro com válvula antivazamento em capotamento; bomba e filtro de carro de série','Pelo menos 200 mm do escape ou proteção térmica entre eles (estimativa, o engenheiro confirma)'],
  monta(g,L,D){chapa(g,at(0,0,0),[.16,.45,.30],M.comb);for(const y of[-.15,.15]){const c=new THREE.Mesh(new THREE.TorusGeometry(.17,.006,6,4),MD.chapa);c.position.copy(at(0,y,0));c.rotation.set(0,0,Math.PI/4);c.scale.set(.75,1.15,1);g.add(c);paraf(g,at(.0,y,.17),V(0,0,1),.008,.03)}
   chapa(g,at(-.10,0,0),[.004,.50,.36],MD.chapa);tb(g,at(.02,.10,.15),at(.02,.10,.25),.005,mat(0x222222));
   L.push([at(0,0,.20),'tanque (cerca de 40 L)'],[at(0,.15,-.17),'cinta de aço 30 × 2 com borracha'],[at(-.10,-.20,.20),'parede corta-fogo'],[at(.02,.10,.28),'respiro com válvula'])}},
 escape:{t:'Suporte do escape',f:7,itens:['Escape preso ao chassi por coxins de borracha próprios para escape (aguentam calor), não por suportes rígidos','Junta flexível perto do motor, para o balanço do motor não trincar o tubo','Catalisador e sondas mantidos: remover antes da resposta do Ibama pode impedir o registro','Proteção térmica sobre o silencioso e longe do tanque, chicote e linhas de freio','Saídas atrás, sem apontar para baixo do carro'],
  monta(g,L,D){tb(g,at(-.25,0,0),at(.25,0,0),.022,M.esc);const sa=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.10,16),mat(0x777777,{metalness:.7}));sa.position.copy(at(-.15,0,0));sa.rotation.z=Math.PI/2;g.add(sa);
   chapa(g,at(.10,0,.07),[.03,.03,.10],MD.aco);const co=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.02,20),MD.borracha);co.position.copy(at(.10,0,.035));g.add(co);tb(g,at(.0,0,.14),at(.20,0,.14),.019,MD.aco);
   L.push([at(-.15,0,.06),'junta flexível'],[at(.10,.05,.06),'coxim de borracha do escape'],[at(.10,0,.17),'chassi'],[at(.20,0,-.05),'tubo do escape'])}},
 radiador:{t:'Fixação do radiador',f:7,itens:['Radiador de carro de série com ventoinha elétrica, inclinado na frente sob o capô','Preso em quatro pontos com coxins de borracha (pinos com borracha embaixo e presilhas em cima)','Duto de ar fechado entre a entrada no bico e a saída por cima ou por baixo: o ar precisa ter por onde sair','Ponto de sangria no ponto mais alto do sistema, porque o motor fica atrás e mais baixo','Tubos de água em alumínio ou inox pelo túnel, com mangueiras curtas nas pontas'],
  monta(g,L,D){const r=chapa(g,at(0,0,.10),[.05,.40,.22],M.agua,[0,0,.35]);for(const y of[-.17,.17]){chapa(g,at(.02,y,-.02),[.05,.04,.01],MD.aco);const c=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.02,16),MD.borracha);c.position.copy(at(.02,y,-.005));g.add(c)}
   const vt=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.02,32),mat(0x333333));vt.position.copy(at(.05,0,.10));vt.rotation.z=Math.PI/2+.35;g.add(vt);
   L.push([at(0,0,.26),'radiador de série'],[at(.07,0,.10),'ventoinha'],[at(.02,.17,-.05),'coxim de borracha (4 pontos)'])}},
 parabrisa:{t:'Colagem do para-brisa',f:8,itens:['Para-brisa laminado com marcação de homologação, de preferência de um carro de produção','Colado com poliuretano (cola de vidro automotivo) num cordão triangular de cerca de 10 mm, sobre primer próprio','Calços de borracha embaixo para manter a distância e a altura','Aba da carroceria com cerca de 20 mm de largura em volta toda, para a cola','Esperar o tempo de cura do fabricante antes de rodar; teste de vedação com mangueira'],
  monta(g,L,D){chapa(g,at(0,0,0),[.40,.12,.006],MD.fibra);chapa(g,at(0,.02,.025),[.40,.10,.008],mat(0x88aacc,{transparent:true,opacity:.5,roughness:.1}));
   const sh=new THREE.Shape([new THREE.Vector2(-.006,0),new THREE.Vector2(.006,0),new THREE.Vector2(0,.012)]);const cd=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.40,bevelEnabled:false}),mat(0x111111));cd.rotation.y=Math.PI/2;cd.position.copy(at(-.20,-.02,.004));g.add(cd);
   chapa(g,at(.15,.04,.011),[.02,.02,.012],MD.borracha);
   L.push([at(0,.02,.06),'para-brisa laminado'],[at(-.10,-.05,.03),'cordão de PU 10 mm'],[at(.15,.06,.04),'calço'],[at(0,-.06,-.02),'aba da carroceria 20 mm'])}},
 vedacao:{t:'Vedação da porta e calha do teto',f:8,itens:['Borracha de vedação em perfil de bulbo, colada na carroceria em volta do vão da porta','Com a porta no teto, a junta de cima recebe água direto: calha moldada na fibra, com saída para os lados','Folga da porta de 4 a 5 mm, igual em volta toda, ajustada antes de pintar','Batente de borracha e fecho com trava de segurança; abertura por dentro sem energia','Teste de 15 minutos com mangueira, sem gotejar dentro'],
  monta(g,L,D){chapa(g,at(0,-.05,0),[.40,.10,.005],MD.fibra);chapa(g,at(0,.06,.01),[.40,.10,.005],MD.fibra);
   const b=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.40,16),MD.borracha);b.rotation.z=Math.PI/2;b.position.copy(at(0,.005,.01));g.add(b);
   const ca=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.40,16,1,true,0,Math.PI),MD.fibra);ca.rotation.z=Math.PI/2;ca.position.copy(at(0,-.03,-.005));g.add(ca);
   L.push([at(0,.06,.04),'porta'],[at(0,.005,.04),'borracha de bulbo'],[at(0,-.05,.04),'teto'],[at(.15,-.03,-.03),'calha com saída para os lados']);D.push([at(-.19,-.002,.02),at(-.19,.008,.02),'folga 4 a 5'])}},
 terra:{t:'Bateria e aterramento',f:9,itens:['Bateria presa por suporte com barra e parafusos, nunca solta; caixa ventilada se ficar no compartimento','Cabo positivo protegido por fusível principal perto da bateria','Terra com cabo de 16 a 25 mm² da bateria ao chassi e do chassi ao motor, com parafuso M8 numa chapa soldada','Ponto de terra lixado até o metal, com arruela dentada e protegido depois do aperto','Carroceria de fibra não conduz: cada farol e lanterna precisa de fio de terra próprio'],
  monta(g,L,D){chapa(g,at(0,0,.09),[.25,.17,.18],mat(0x333333));tb(g,at(-.10,-.06,.18),at(.10,-.06,.18),.006,MD.aco);for(const x of[-.10,.10])tb(g,at(x,-.06,.18),at(x,-.06,0),.004,MD.aco);
   tb(g,at(-.18,0,-.02),at(.18,0,-.02),.019,MD.aco);chapa(g,at(.15,0,.002),[.04,.04,.004]);paraf(g,at(.15,0,.006),V(0,1,0),.008,.02);
   const cb=new THREE.CatmullRomCurve3([at(.08,.05,.19),at(.14,.06,.12),at(.15,0,.02)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(cb,20,.006,8,false),mat(0x111111)));
   L.push([at(0,0,.24),'bateria presa por barra'],[at(.18,.05,.05),'terra 16 a 25 mm² + M8'],[at(-.15,0,-.05),'chassi'])}},
 fusivel:{t:'Caixa de fusíveis e relés',f:9,itens:['Caixa de fusíveis e relés sob o painel, lado do passageiro, com tampa e etiquetas','Um fusível por circuito, com valor e bitola de fio do esquema elétrico','Relés para faróis, ventoinha, bomba de combustível e buzina','Chicote preso a cada 200 a 300 mm, com proteção onde passa por furos (passa-fio de borracha)','Deixar 20% de espaço livre na caixa para acessórios futuros'],
  monta(g,L,D){chapa(g,at(0,0,0),[.20,.12,.03],mat(0x222222));const cs=[0xe0c020,0xc0392b,0x2f7fd1,0x2f9a5a];for(let i=0;i<8;i++)chapa(g,at(-.08+i*.022,-.02,.02),[.012,.02,.012],mat(cs[i%4]));
   for(let i=0;i<3;i++)chapa(g,at(-.05+i*.05,.035,.025),[.03,.03,.025],mat(0x444444));tb(g,at(0,0,-.015),at(0,-.25,-.06),.012,mat(0x111111));
   L.push([at(-.05,-.03,.05),'fusíveis'],[at(.05,.04,.06),'relés'],[at(0,-.22,-.04),'chicote com passa-fio'])}},
 chave:{t:'Chave geral',f:9,itens:['Chave geral no cabo de força, ao alcance do piloto com o cinto afivelado','Corta a bateria e desliga o motor ao mesmo tempo (modelo de duas vias), sem queimar o alternador','Indicação clara de liga e desliga','Útil para guardar o carro e em emergência; a ITL pode pedir acesso fácil'],
  monta(g,L,D){chapa(g,at(0,0,0),[.07,.07,.01],mat(0xc0392b));const k=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.03,24),mat(0xb00000));k.position.copy(at(0,0,.02));g.add(k);chapa(g,at(0,0,.04),[.05,.012,.008],mat(0xb00000));
   for(const y of[-.03,.03])tb(g,at(0,y,-.005),at(-.15,y,-.04),.008,mat(y>0?0xb03020:0x111111));L.push([at(0,0,.08),'chave geral'],[at(-.15,.03,-.02),'cabos de força'])}},
 balanca:{t:'Pesagem por roda e reaperto',f:10,itens:['Quatro balanças de roda, com o carro nivelado, pneus calibrados, tanque cheio e piloto sentado','Anotar o peso de cada roda: frente e trás devem bater com o cálculo; esquerda e direita com diferença pequena','Ajustar a altura das molas para equilibrar as diagonais (peso cruzado)','Depois de cada sessão: reapertar rodas, bandejas, pinças e terminais e conferir a marca de tinta','Marca de tinta atravessando porca e peça mostra na hora se algo girou'],
  monta(g,L,D){chapa(g,at(0,0,.01),[.45,.30,.02],M.inspe);const p=new THREE.Mesh(new THREE.CylinderGeometry(.30,.30,.18,40),M.pneu);p.position.copy(at(0,0,.32));p.rotation.x=Math.PI/2;g.add(p);
   paraf(g,at(0,.10,.32),V(0,1,0),.014,.04);chapa(g,at(0,.125,.34),[.004,.002,.03],mat(0xf0a030));
   L.push([at(0,0,.06),'balança de roda'],[at(0,.14,.40),'marca de tinta']);D.push([at(-.225,-.18,.02),at(.225,-.18,.02),'balança 450'])}},
 camadas:{t:'Camadas da pintura',f:11,itens:['Fibra crua lixada com grão 80 a 120 e desengraxada','Primer de enchimento (cerca de 100 a 150 µm), lixado em bloco até 320','Massa só nas falhas, em camadas finas; novo primer por cima','Cor (base) em cerca de 15 a 30 µm e verniz em cerca de 40 a 60 µm (espessuras típicas, o pintor define)','Conferir reflexos com luz lateral antes da cor: qualquer onda aparece depois do verniz'],
  monta(g,L,D){const cs=[[0xb5352b,.010,'fibra'],[0x9aa0a6,.006,'primer'],[0xc8a87a,.003,'massa nas falhas'],[0xb00018,.004,'cor (base)'],[0xe8eef2,.004,'verniz']];let z=0;
   cs.forEach(([c,h,t],i)=>{chapa(g,at(-i*.04,0,z+h/2),[.30-i*.08*0,.20,h],mat(c,{transparent:i===4,opacity:i===4?.6:1}));L.push([at(.12-i*.07,-.08,z+h/2),t]);z+=h+.002});
   D.push([at(-.17,-.12,0),at(-.17,-.12,z),'espessura total abaixo de 0,3 mm, desenho ampliado'])}},
 vin:{t:'Número do chassi (VIN)',f:12,itens:['O número é dado pelo Detran/RS na autorização prévia, antes da inspeção','Gravado no próprio chassi, num tubo à vista, em chapa de reforço soldada (sugestão)','Também gravado nos vidros, como em carro de série','Deixar o local livre de pintura grossa, cola e forração, fácil de ver na vistoria','Local e forma de gravação: confirmar com o Detran/RS e a ITL'],
  monta(g,L,D){tb(g,at(-.25,0,0),at(.25,0,0),.019,MD.aco);chapa(g,at(0,-.022,0),[.20,.004,.035],MD.rot);for(let i=0;i<12;i++)chapa(g,at(-.088+i*.016,-.025,0),[.008,.002,.016],mat(0x333333));
   L.push([at(0,-.03,.05),'número gravado na chapa'],[at(.20,0,.04),'tubo do chassi, à vista'])}},
 luzplaca:{t:'Placa traseira e luz de placa',f:12,itens:['Placa Mercosul de 400 × 130 mm em suporte próprio, vertical e sem cobrir com nada','Luz de placa homologada acima ou dos lados, iluminando a placa inteira','Suporte de chapa ou fibra reforçada preso à carroceria com M6 e bucha, sem vibrar','Altura e ângulo da placa: conferir com a regra do Contran e a ITL','Placa dianteira: ainda falta lugar no bico em ponta. Precisa ser resolvido antes dos moldes'],
  monta(g,L,D){chapa(g,at(0,0,.065),[.40,.004,.13],mat(0xf4f4f4));chapa(g,at(0,-.003,.12),[.40,.002,.02],mat(0x1f4fa0));chapa(g,at(0,.01,.065),[.42,.01,.15],MD.chapa);
   const lz=new THREE.Mesh(new THREE.BoxGeometry(.06,.015,.03),mat(0xffffff,{emissive:0xfff2c0,emissiveIntensity:.8}));lz.position.copy(at(0,-.02,.15));g.add(lz);
   for(const x of[-.17,.17])paraf(g,at(x,0,.065),V(0,0,1),.006,.03);
   L.push([at(0,-.02,.20),'luz de placa'],[at(0,-.02,.04),'placa Mercosul'],[at(.17,0,.11),'M6 com bucha']);D.push([at(-.20,-.02,-.02),at(.20,-.02,-.02),'400'])}},
 pinca:{t:'Pinça e disco de freio',f:6,itens:['Pinça e disco de carro de série, novos, com a manga de eixo compatível','Parafusos da pinça: os originais, no torque do manual do fabricante','Disco de cerca de 260 mm na frente e 270 mm atrás (estimativa)','Mangueira flexível nova até a linha rígida presa no chassi'],
  monta(g,L,D){const d=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.022,48),mat(0x777777,{metalness:.8,roughness:.35}));d.rotation.x=Math.PI/2;d.position.copy(at(0,0,0));g.add(d);
   chapa(g,at(.10,0,.07),[.11,.06,.06],M.freio,[0,0,-.6]);for(const s of[-1,1])paraf(g,at(.06+s*.03,-.04,.03+s*.03),V(0,0,1),.010,.07);
   L.push([at(0,0,-.15),'disco 260 a 270'],[at(.13,0,.13),'pinça'],[at(.02,-.06,.0),'parafusos originais'])}}
};
export function detalhe(id){const d=DET[id];const g=new THREE.Group();const L=[],D=[];d.monta(g,L,D);return{g,L,D,c:P0.clone().add(new THREE.Vector3(0,.08,0))}}
export const PONTOS={3:[[2.10,0,.40,'cg'],[2.36,-.30,1.00,'folga']],4:[[2.0,-.6,.82,'mesa'],[4.4,-1.4,.10,'lixa']],
 5:[[1.30,-.62,.15,'no'],[2.65,-.45,.90,'no'],[2.65,-.66,.50,'arco'],[2.0,-.38,.97,'teto'],[2.15,-.55,.17,'cinto'],[2.05,-.30,.15,'banco'],[.95,-.45,.48,'carroceria'],[3.0,-.45,.17,'coxim']],
 6:[[.62,-.38,.18,'orelha'],[.86,-.44,.52,'amort'],[.95,-.20,.28,'direcao'],[.89,-.60,.41,'pinca'],[.80,-.68,.22,'cubo'],[1.70,-.06,.16,'linha'],[3.0,-.42,.17,'orelha']],
 7:[[2.75,-.30,.25,'coxim'],[3.20,-.30,.22,'coxim'],[2.54,-.42,.33,'tanque'],[3.30,-.25,.22,'escape'],[.32,-.28,.33,'radiador']],
 8:[[.95,-.45,.48,'carroceria'],[2.0,-.66,.50,'carroceria'],[2.32,-.30,1.06,'dobradica'],[1.45,-.45,.82,'parabrisa'],[2.10,-.40,1.04,'vedacao']],
 9:[[2.15,-.55,.17,'cinto'],[2.65,-.45,.88,'cinto'],[2.05,-.30,.22,'banco'],[.62,.30,.38,'terra'],[1.62,.36,.50,'fusivel'],[2.05,0,.44,'chave']],
 10:[[.80,-.75,.02,'balanca'],[3.22,-.75,.02,'balanca']],11:[[1.1,-.85,.60,'camadas']],12:[[2.0,-.62,.25,'vin'],[3.87,0,.45,'luzplaca']]};
export function marcadores(F){for(const n in PONTOS){const f=F[n];if(!f)continue;PONTOS[n].forEach(([x,y,z,id],i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.045,20,14),new THREE.MeshBasicMaterial({color:0x1f6fd1,depthTest:false,transparent:true,opacity:.9}));
  m.renderOrder=10;m.position.copy(V(x,y,z));m.userData.det=id;f.g.add(m);f.hot=(f.hot||[]);f.hot.push(m);f.lbl.push([V(x,y,z+.07),`${i+1}. ${DET[id].t.split(' (')[0]}`,id])})}}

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

 f=nova(5,{t:'Chassi tubular',corpo:'fantasma',aviso:AV,leg:['chassi','solda','ponto'],
  itens:['Comprimento do chassi 3.400 mm, largura máxima 1.320 mm na cabine','Tubo principal: aço de 38,1 mm × 2,0 mm (estimativa). Tubos secundários: 25,4 mm × 1,5 mm','Arco atrás dos bancos com topo a 0,94 m do chão. A cabine limita a altura, e ele fica abaixo do topo do capacete. O engenheiro decide se ele é exigido e como','Barra de impacto lateral a 0,32 m do chão, em X no assoalho, túnel central para tubos e cabos','Células triangulares: cada retângulo recebe uma diagonal','Tubo do teto de cada lado, do arco do painel ao arco principal: segura as dobradiças da porta de levantar']});
 CONTA=true;chassi(f.g);CONTA=false;rodas(f.g);D(f,[.45,-.95,.02],[3.85,-.95,.02],'chassi 3.400');
 {const ms=mat(0xf0a030);let n=0;for(const [k,c] of EST.nos){if(c<2)continue;const p=k.split(',').map(Number);const s_=new THREE.Mesh(new THREE.SphereGeometry(.026,12,8),ms);s_.position.set(...p);f.g.add(s_);n++}
  const L38=(EST.tubos['38']||0),L25=(EST.tubos['25.4']||0);
  f.itens.push(`Pontos de solda (laranja): ${n} nós no modelo. Tubos: cerca de ${Math.round(L38)} m de 38,1 mm e ${Math.round(L25)} m de 25,4 mm, mais 15% de perda no corte (estimativa)`)}D(f,[2.65,.66,.04],[2.65,-.66,.04],'1.320');D(f,[2.65,-.85,0],[2.65,-.85,.94],'arco 940');
 L(f,[2.65,0,.98],'arco principal');L(f,[1.95,-.66,.36],'barra lateral');L(f,[2.0,0,.17],'X do assoalho');L(f,[.45,0,.50],'quadro dianteiro');

 f=nova(6,{t:'Suspensão, direção e freios',corpo:'fantasma',aviso:AV,leg:['chassi','susp','dir','freio','ponto'],
  itens:['Duplo A (duas bandejas por roda) nas quatro rodas, com mola e amortecedor juntos','Caixa de direção atrás do eixo dianteiro, a 0,28 m do chão, com coluna até o volante','Discos de cerca de 260 mm na frente e 270 mm atrás, com pinça (estimativa)','Freio em dois circuitos a partir do cilindro-mestre junto aos pedais','Use mangas, rolamentos, pinças e terminais novos e de linha']});
 chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.3}),true);rodas(f.g);suspensao(f.g);
 D(f,[.80,.748,.02],[.80,-.748,.02],'bitola 1.496');D(f,[3.22,.752,.02],[3.22,-.752,.02],'bitola 1.504');
 L(f,[.80,-.66,.55],'bandejas');L(f,[.95,0,.33],'caixa de direção');L(f,[1.08,-.30,.50],'cilindro-mestre');L(f,[3.31,-.60,.48],'pinça e disco');

 f=nova(7,{t:'Motor, câmbio e sistemas',corpo:'fantasma',aviso:AV+' O motor ainda não foi escolhido: aguarda a resposta do Ibama.',leg:['chassi','motor','agua','comb','esc','ponto'],
  itens:['Motor e câmbio atrás dos bancos, presos ao chassi por coxins (apoios de borracha)','Semieixos do câmbio até as rodas traseiras','Água: radiador na frente, dois tubos pelo túnel até o motor (cerca de 2,5 m cada)','Tanque protegido entre os eixos, longe do escape','Escape com catalisador e silencioso atrás, saídas na traseira']});
 chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.3}),true);rodas(f.g);motor(f.g);
 D(f,[.32,-.45,.05],[2.74,-.45,.05],'tubos de água 2.400');L(f,[2.95,0,.72],'motor');L(f,[3.40,.30,.55],'câmbio');L(f,[.32,0,.55],'radiador');L(f,[2.54,0,.53],'tanque');L(f,[3.70,-.35,.30],'silencioso');

 f=nova(8,{t:'Carroceria: modelo, moldes e peças',corpo:'fantasma',aviso:AV2,leg:['gab','chassi','ponto'],
  itens:[]});
 const ng=gabaritos(f.g,secoes);chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.25}),true);rodas(f.g);
 f.itens=[`Modelo em tamanho real (plug) feito sobre ${ng} gabaritos de MDF, um a cada 200 mm (linhas marrons)`,'Cada gabarito é o corte da carroceria naquele ponto e sai do modelo 3D, para corte a laser ou CNC','Depois vêm massa, lixa e primer no modelo; do modelo saem os moldes em partes e deles as peças em fibra de vidro','Peças previstas: frente com capô, cabine, duas portas de levantar (dobradiças no teto, abrem para cima e para trás), traseira com tampa do motor','Faróis, lanternas e retrovisores precisam ser homologados'];
 D(f,[-.12,-1.05,.02],[4.04,-1.05,.02],'carroceria 4.160');L(f,[2.0,0,1.15],'gabaritos a cada 200 mm');

 f=nova(9,{t:'Elétrica e interior',corpo:'fantasma',aviso:AV+' Os pontos de cinto também são cálculo do engenheiro.',leg:['elet','banco','cinto','ponto'],
  itens:['Bateria na frente, perto do radiador; caixa de fusíveis sob o painel, lado do passageiro','Chicote novo pelo túnel até a traseira, com conectores vedados','Chave geral no console, ao alcance do piloto','Três pontos de cinto por banco (vermelho): dois no assoalho e um no arco','Isolamento de calor e ruído na parede do motor, no túnel e no assoalho']});
 chassi(f.g,mat(COR.chassi,{transparent:true,opacity:.25}),true);rodas(f.g);eletrica(f.g);
 L(f,[.62,.30,.42],'bateria');L(f,[1.62,.36,.62],'fusíveis');L(f,[2.05,0,.48],'chave geral');L(f,[2.65,.45,.98],'cinto (ponto alto)');

 f=nova(10,{t:'Testes e ajustes',corpo:'cheio',aviso:AV2,leg:['inspe'],
  itens:['Pesar com uma balança sob cada roda (quatro pontos azuis)','Reapertar e marcar com tinta: rodas, bandejas, pinças e terminais, a cada sessão','Medir temperatura de água, óleo, cabine e tanque','Velocidades por etapas: 20, 40, 60 e 80 km/h, só em local fechado','Rodar de 300 a 500 km antes de pintar']});
 for(const [x,y] of [[.80,.748],[3.22,.752]])both(s=>{box(f.g,[x,s*y,.01],[.45,.30,.02],M.inspe)});
 L(f,[.80,-.75,.75],'balança e reaperto');L(f,[3.22,-.75,.80],'balança e reaperto');L(f,[.32,0,.70],'temperatura da água');

 f=nova(11,{t:'Pintura e montagem final',corpo:'cheio',aviso:AV2,leg:[],
  itens:['Desmontar e identificar cada peça e parafuso','Primer, lixa em bloco e conferência dos reflexos com luz lateral','Todas as peças pintadas juntas, com cor de código comercial','Remontar seguindo a lista de torques. Refazer alinhamento, faróis e sangria de freio','Pesar e fotografar frente, traseira e laterais para a Senatran']});
 L(f,[1.1,-.85,.75],'conferir reflexos');L(f,[2.0,0,1.18],'pintar tudo junto');

 f=nova(12,{t:'Legalização',corpo:'cheio',aviso:AV2+' Exigências a confirmar com o Detran/RS e a ITL.',leg:[],
  itens:['Placa traseira já no modelo; falta desenhar a luz de placa','Placa dianteira: o bico em ponta ainda não tem lugar para ela. Precisa ser resolvido antes dos moldes','Número do chassi gravado na estrutura e nos vidros','Faróis, lanternas, setas e retrovisores homologados, na altura e posição legais','Cinto de três pontos nos dois bancos']});
 L(f,[3.87,0,.50],'placa traseira e luz');L(f,[-.05,0,.45],'placa dianteira: falta lugar');L(f,[2.0,-.62,.25],'número do chassi');L(f,[.15,-.55,.50],'faróis e setas');L(f,[3.85,-.55,.55],'lanternas');L(f,[1.74,-.86,.90],'retrovisor');
 return F;
}
