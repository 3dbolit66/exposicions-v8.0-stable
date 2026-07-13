import {AGES,ROLES,LOOKS,COLORS,ACTIVITY} from "./data.js";const pick=a=>a[Math.floor(Math.random()*a.length)];const unique=(a,u)=>{const f=a.filter(x=>!u.has(x));const v=pick(f.length?f:a);u.add(v);return v};function family(r){if(r.startsWith("Estudiant"))return"student";if(["Artista emergent","Fotògraf independent"].includes(r))return"creative";if(["Professor d’Art","Conservador de museu","Crític cultural"].includes(r))return"academic";if(["Galerista","Comissari","Col·leccionista","Mecenes","Arquitecte","Interiorista"].includes(r))return"luxury";return"public"}function countFor(s,a){let n=Math.max(1,Math.min(12,Number(s.visitorCount)||1));if(s.groupComposition==="parella"&&n!==2){n=2;a.push("Parella ajustada a 2 persones.")}if(s.groupComposition==="grup d’amics"&&n<3){n=3;a.push("Grup d’amics ajustat a un mínim de 3 persones.")}return n}function genderFor(s,i){if(s.groupComposition==="dones")return"Dona";if(s.groupComposition==="homes")return"Home";if(s.groupComposition==="parella")return i===0?"Home":"Dona";return i%2===0?"Home":"Dona"}function rolePool(age,event,c){let roles=Object.entries(ROLES).filter(([_,r])=>age>=r.ages[0]&&age<=r.ages[1]&&r.events.includes(event)).map(([n])=>n);const p=c==="estudiants i artistes emergents"?["Estudiant de Belles Arts","Estudiant de Disseny","Artista emergent","Fotògraf independent"]:c==="col·leccionistes i galeristes"?["Galerista","Comissari","Col·leccionista","Mecenes","Crític cultural"]:null;if(p){const f=roles.filter(r=>p.includes(r));if(f.length)roles=f}return roles.length?roles:["Visitant habitual"]}function applySeason(p,season,a){if(season==="Hivern"){if(/sandàlies|ballerines|slingbacks/i.test(p.shoes)){p.shoes=/Galerista|Col·leccionista|Mecenes/.test(p.role)?"botins refinats":"botes baixes";a.push(`${p.label}: calçat adaptat a l’hivern.`)}p.outfit=p.outfit.replace(/cotó|lli/gi,"llana fina")}if(season==="Estiu"){p.outfit=p.outfit.replace(/tweed|llana/gi,"lli lleuger");if(/botes|botins/i.test(p.shoes))p.shoes="mocassins lleugers"}}function ensureFurniture(s,m,a){if(m.activity==="Asseguda davant l’obra"&&s.furniture==="sense bancs"){s.furniture="un banc davant de l’obra principal";a.push("S’ha afegit un banc perquè la figura principal està asseguda.")}}export function generateScene(raw){const s={...raw},audit=[],count=countFor(s,audit),ages=AGES[s.ageRange],used={outfit:new Set(),bag:new Set(),hair:new Set(),shoes:new Set(),color:new Set()},people=[];for(let i=0;i<count;i++){const age=ages[i%ages.length],gender=genderFor(s,i),roles=rolePool(age,s.eventType,s.groupComposition),role=roles[i%roles.length],meta=ROLES[role],lib=LOOKS[family(role)],style=s.visualPersonality!=="Automàtic"&&meta.styles.includes(s.visualPersonality)?s.visualPersonality:pick(meta.styles),p={id:i+1,label:`Visitant ${i+1}`,gender,age,role,style,outfit:unique(lib[gender],used.outfit),bag:unique(lib.bags,used.bag),hair:unique(gender==="Home"?lib.hairH:lib.hairD,used.hair),shoes:unique(gender==="Home"?lib.shoesH:lib.shoesD,used.shoes),accessory:pick(lib.accessories),color:unique(COLORS,used.color)};const acts=Object.keys(ACTIVITY);p.activity=acts[i%acts.length];Object.assign(p,ACTIVITY[p.activity]);applySeason(p,s.season,audit);people.push(p)}const main={gender:s.mainGender,age:Number(s.mainAge),role:s.mainProfile,activity:s.mainActivity,...ACTIVITY[s.mainActivity]};ensureFurniture(s,main,audit);return{state:s,main,people,audit}}export function validate(scene){const e=[];for(const p of scene.people){const r=ROLES[p.role];if(p.age<r.ages[0]||p.age>r.ages[1])e.push(`${p.label}: edat incompatible amb el rol.`);if(scene.state.season==="Hivern"&&/sandàlies|ballerines|slingbacks/i.test(p.shoes))e.push(`${p.label}: calçat incompatible amb l’hivern.`);if(scene.state.genderExpression==="Convencional"&&p.gender==="Home"&&/vestit midi|faldilla|slingbacks|ballerines|manyo baix|bob polit/i.test(`${p.outfit} ${p.shoes} ${p.hair}`))e.push(`${p.label}: combinació incompatible amb el mode convencional.`)}return e}export function buildPrompt(scene){const{state:s,main:m,people}=scene;const visitors=people.map(p=>`VISITANT ${p.id}
- Tipologia: ${p.gender}.
- Edat: ${p.age} anys.
- Rol: ${p.role}.
- Estil: ${p.style}.
- Vestuari: ${p.outfit} en ${p.color}.
- Bossa: ${p.bag}.
- Pentinat: ${p.hair}.
- Calçat: ${p.shoes}.
- Accessori: ${p.accessory}.
- Activitat: ${p.activity}.
- Posició: ${p.position}.
- Mirada: ${p.gaze}.
- Gest: ${p.gesture}.
- Objecte: ${p.object}.
- Interacció: ${p.interaction}.`).join("

");return`PROMPT MASTER — EXPOSICIONS v8.0 STABLE

OBJECTIU
Crear una fotografia editorial fotorealista d’una escena d’exposició d’art, neta, natural, creïble i perfectament frontal.

ESCENA
${s.eventType}. ${s.venue}. Paret ${s.wall}, terra de ${s.floor}, ${s.lighting}. Mobiliari: ${s.furniture}.

TEMPORADA I VESTUARI
Temporada: ${s.season}. Codi de vestimenta: ${s.dressCode}. Tots els teixits, capes i calçat han de ser compatibles amb tots dos valors.

FIGURA PRINCIPAL — BLOQUEIG ABSOLUT
- Tipologia: ${m.gender}.
- Edat: ${m.age} anys.
- Rol: ${m.role}.
- Activitat: ${m.activity}.
- Posició: ${m.position}.
- Mirada: ${m.gaze}.
- Gest: ${m.gesture}.
- Objecte: ${m.object}.
- Interacció: ${m.interaction}.
Sempre d’esquena a la càmera, vinculada visualment a l’obra i sense mostrar el rostre.

GRUP
Nombre total: ${people.length}. Composició: ${s.groupComposition}. Franja d’edat: ${s.ageRange}. Distribució: ${s.socialDistribution}.

FITXES INDIVIDUALS
${visitors}

DIVERSITAT
Nivell: ${s.diversityLevel}. No repetir combinacions de silueta, color, bossa, pentinat, calçat, accessori, activitat o postura en persones properes.

OBRES D’ART
${s.artCount} de tipus ${s.artType}, estil ${s.artStyle}, amb ${s.frame}. Paleta: ${s.palette}. Obres originals i fictícies, sense signatures ni text llegible.

MUSEOGRAFIA
${s.museumMount}. Carteles petites. Obres no excessivament altes. Distància general: 1–2 metres.

CÀMERA
Càmera exactament perpendicular a la paret. Vista frontal. Pla general amb cossos sencers. Distribució natural i no simètrica, amb 30–40% d’espai buit. Evitar alineacions: individus, parelles i triangles irregulars, amb orientacions variades de 0°, 15°, 30° i 45°. Format: ${s.format}.

INDICACIONS ADDICIONALS
${s.additional?.trim()||"Cap indicació addicional."}

NEGATIUS
No rostre visible de la figura principal, no figura principal de perfil, no clons, no fila perfecta, no perfils incompatibles amb l’edat, no vestuari incompatible amb la temporada o el mode de gènere, no outfits repetits, no uniformitat cromàtica, no anatomia impossible, no peus tallats, no perspectiva lateral, no càmera diagonal, no carteles grans, no logotips, no marques d’aigua, no subtítols.`}