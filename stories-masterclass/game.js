/* Gamification layer: XP and levels, skill map, achievements, five learning games and a boss battle.
   Loaded after ilesson.js and before academy.js. Game content lives in gdata.js (GD).
   XP is a ledger of unique keys (S.g.xp). A key is paid once, so repeating the same action never adds points. */
const GD={battle:[],rescue:[],sixty:[],match:[],cut:[],boss:{}};
let GU={sk:null},GS=null,GT=null;
const GLV=[[0,'צופה סקרנית'],[100,'מעלה סטורי ראשון'],[250,'מספרת סיפורים'],[500,'בונה רצפים'],[850,'קוראת קהל'],[1300,'יוצרת רצון'],[1900,'פותחת שיחות'],[2600,'מוכרת בלי לדחוף'],[3500,'אסטרטגית סטורי'],[4600,'המדענית של הסטורי']];
const SKL=[
 {k:'curio',t:'יצירת סקרנות',ls:['t1','t2','h1','h2','m1l2','m1l3','m1l4']},
 {k:'views',t:'הגדלת צפיות',ls:['m1l1','m1l5','v1','v4','v7','v2','v3']},
 {k:'story',t:'סטוריטלינג',ls:['v6','h3','h4','d2','m3l4','m3l5']},
 {k:'day',t:'ניהול יום סטוריז',ls:['m3l1','m3l2','m3l3','w1','d1','d3']},
 {k:'bond',t:'קשר עם הקהל',ls:['b2','b3','b5','m4l2','m6l2','m6l3','e1','e2','e3','e4','t5']},
 {k:'trust',t:'בניית אמון',ls:['b1','b4','m4l1','m4l3','m10l1']},
 {k:'desire',t:'יצירת רצון',ls:['t3','s2','r1','r2','r3','m6l1','s1']},
 {k:'sell',t:'מכירה',ls:['s3','s5','s6','s7','s8','s9','m7l1','m7l2','m10l2','m11l1']},
 {k:'cta',t:'הנעה לפעולה',ls:['t4','c2','c3','m5l1','m5l3','m5l4','m5l5']},
 {k:'dm',t:'שיחות פרטיות',ls:['s4','c1','m5l2','m9l1','m9l2']},
 {k:'data',t:'ניתוח ביצועים',ls:['v5','a1','a2','a3']}];
const skOf=id=>(SKL.find(s=>s.ls.includes(id))||{}).k;
const skT=k=>(SKL.find(s=>s.k===k)||{t:k}).t;
const GAMES={battle:{t:'קרב הסטוריז',d:'שתי גרסאות של אותו רצף. מחליטים מי מנצחת, ואז מוצאים את הפריים שעשה את ההבדל.',max:12},
 rescue:{t:'להציל את הסטורי',d:'רצף עם מספרים חלשים. מאתרים איפה זה נשבר, בוחרים הסבר, ומתקנים.',max:15},
 sixty:{t:'אתגר 60 השניות',d:'פתיחה או הנעה לפעולה, מול שעון. אפשר לכבות את השעון.',max:8},
 match:{t:'התנגדות ותגובה',d:'מה שהיא כתבה, ומה עונים לה. מחברים כל היסוס לתגובה שמתאימה לו.',max:12},
 cut:{t:'הפריים המיותר',d:'רצף שיש בו פריים אחד שאפשר להוריד. מוצאים אותו.',max:8}};
const gToday=()=>GU.today||new Date().toISOString().slice(0,10);
const gSt=()=>{const g=S.g=S.g||{};g.xp=g.xp||{};g.play=g.play||{};g.prac=g.prac||{};g.boss=g.boss||{};g.six=g.six||{};g.seen=g.seen||{ach:{}};g.seen.ach=g.seen.ach||{};return g};
const gXP=()=>Object.values(gSt().xp).reduce((a,b)=>a+b,0);
const gLvl=x=>{let i=0;GLV.forEach((l,k)=>{if(x>=l[0])i=k});return i};
function gAward(key,pts,sk){const g=gSt(),old=g.xp[key]||0;if(pts<=old)return 0;g.xp[key]=pts;if(sk&&!old)g.prac[sk]=(g.prac[sk]||0)+1;return pts-old}
const gBest=h=>h&&h.length?Math.max(...h.map(x=>x.n?x.s/x.n:0)):null;
const ilBeatsOf=(id,f)=>ilFlat(IL[id]).filter(x=>f(x.b));
const ilDoneN=(id,f)=>{const st=(S.il||{})[id];return st?ilBeatsOf(id,f).filter(x=>st.done[x.key]).length:0};
const ilActive=b=>!['say','quiz','take','deep'].includes(b.k);

/* derived XP: everything that already lives in the saved state is paid from it, once per key */
function gSync(quiet){if(typeof FLAT==='undefined')return;const g=gSt(),before=gXP();
 FLAT.forEach(id=>{if(id==='med')return;if(learned(id))gAward('learn:'+id,5);const z=S.quiz&&S.quiz[id],b=z?gBest(z.hist):null;if(b!=null)gAward('quiz:'+id,Math.round(30*b))});
 for(const n in (S.mx||{})){const b=gBest(S.mx[n]);if(b!=null)gAward('mx:'+n,Math.round(80*b))}
 for(const id in IL){const st=(S.il||{})[id];if(!st)continue;ilFlat(IL[id]).forEach(x=>{if(ilActive(x.b)&&(st.done[x.key]||(ilId()===id&&ilComplete(x.b,x.key,st.a[x.key]||{}))))gAward('il:'+id+':'+x.key,x.b.k==='write'?12:5,x.b.k==='write'?skOf(id):null)})}
 if(typeof ML!=='undefined')for(const id in ML){const st=(S.ml||{})[id];if(!st)continue;ML[id].units.forEach((u,ui)=>u.screens.forEach((x,si)=>{if(!mlPassive(x.k)&&st.done[ui+'_'+si])gAward('ml:'+id+':'+ui+'_'+si,x.k==='write'?12:5,x.k==='write'?skOf(id):null)}))}
 (S.projects||[]).forEach(p=>(p.tasks||[]).forEach(t=>{if(t.done)gAward('task:'+p.id+':'+t.id,20,(t.lessons||[]).map(skOf).find(Boolean))}));
 for(const q in (S.qs||{})){const z=S.qs[q];if(z.w>0&&z.ok)gAward('fix:'+q,3)}
 const now=gXP(),lv=gLvl(now),first=g.seen.xp==null;
 if(!first&&!quiet){if(now>g.seen.xp)gToast('+'+(now-g.seen.xp)+' נקודות ניסיון');if(lv>(g.seen.lvl||0))gToast('עלית רמה: '+GLV[lv][1],'רמה '+(lv+1)+' מתוך 10',true)}
 GACH.forEach(a=>{const p=a.p();if(p[0]>=p[1]&&!g.seen.ach[a.id]){g.seen.ach[a.id]=new Date().toISOString().slice(0,10);if(!first&&!quiet)gToast('הישג נפתח: '+a.t,a.c,true)}});
 const sn=typeof skSnap==='function'&&skSnap();if(now!==g.seen.xp||lv!==g.seen.lvl||first||sn){g.seen.xp=now;g.seen.lvl=lv;save()}}
function gToast(t,sub,big){let box=$('#g-toasts');if(!box){document.body.insertAdjacentHTML('beforeend','<div id="g-toasts" aria-live="polite"></div>');box=$('#g-toasts')}const el=document.createElement('div');el.className='g-toast'+(big?' big':'');el.innerHTML=`<strong>${esc(t)}</strong>${sub?`<span>${esc(sub)}</span>`:''}`;box.appendChild(el);setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},big?5200:3000)}

/* ---------- skills ---------- */
function gSkill(s){const ls=s.ls.filter(id=>FLAT.includes(id)),qs=QB.filter(q=>q.l&&ls.includes(q.l)),ok=qs.filter(q=>(S.qs[q.id]||{}).ok).length,tested=qs.filter(q=>S.qs[q.id]).length,pr=Math.min(5,gSt().prac[s.k]||0);
 const cov=ls.length?ls.filter(id=>learned(id)||(IL[id]&&ilDoneN(id,ilActive)>=ilBeatsOf(id,ilActive).length)).length/ls.length:0;
 let m=Math.round(100*(.75*(qs.length?ok/qs.length:0)+.25*pr/5));if(m>=75&&pr<2)m=74;
 return{ls,qs:qs.length,ok,tested,pr,cov:Math.round(100*cov),m,label:m>=75?'מומחית':m>=50?'שולטת':m>=25?'מתבססת':m>0?'צעדים ראשונים':'עוד לא הדגמת'}}
const gRing=(a,b)=>{const c=(r,v,col)=>{const L=2*Math.PI*r;return`<circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--line)" stroke-width="5"/>${v>0?`<circle cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(L*v/100).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 32 32)"/>`:''}`};return`<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">${c(28,a,'var(--muted)')}${c(20,b,'var(--accent)')}</svg>`};

/* ---------- achievements ---------- */
const gPlayN=(k,f)=>Object.entries(gSt().play[k]||{}).filter(([id,r])=>!f||f(r,id)).length;
const ilKindDone=k=>Object.keys(IL).reduce((n,id)=>n+ilDoneN(id,b=>b.k===k),0);
const qOkN=f=>QB.filter(q=>f(q)&&(S.qs[q.id]||{}).ok).length;
const parts=a=>[a.reduce((s,x)=>s+Math.min(x[0],x[1]),0),a.reduce((s,x)=>s+x[1],0)];
const GACH=[
 {id:'hooks',t:'אלופת ההוקים',c:'שלוש בחירות פתיחה בשיעורים, שלוש פתיחות שכתבת מול השעון, וחמש שאלות פתיחה נכונות.',p:()=>parts([[ilKindDone('hook'),3],[gPlayN('sixty',(r,id)=>(GD.sixty.find(x=>x.id===id)||{}).kind==='hook'),3],[qOkN(q=>q.type==='hook'),5]])},
 {id:'detective',t:'בלשית הסטוריז',c:'חמישה רצפים שפירקת: ב"להציל את הסטורי", ב"הפריים המיותר" או בזיהוי טעויות בשיעור.',p:()=>[Math.min(5,gPlayN('rescue')+gPlayN('cut')+ilKindDone('spot')),5]},
 {id:'desire',t:'אמנות הפיתוי',c:'שלושה רצפים שבונים רצון לפני המוצר: זה שהרכבת בשיעור, זה שכתבת בו, וקרב אחד שניצחת בנושא.',p:()=>parts([[IL.t3?ilDoneN('t3',b=>b.k==='build'):0,1],[IL.t3?ilDoneN('t3',b=>b.k==='write'):0,1],[gPlayN('battle',(r,id)=>r.s>=1&&['desire','sell'].includes((GD.battle.find(x=>x.id===id)||{}).sk)),1]])},
 {id:'silence',t:'שוברת השתיקה',c:'כל הפעילויות בשיעור על שליחת הודעה, חמש מתוך שש במבחן שלו, ושתי הנעות לפעולה שכתבת מול השעון.',p:()=>parts([[IL.t4?ilDoneN('t4',ilActive):0,IL.t4?ilBeatsOf('t4',ilActive).length:1],[Math.round(6*(gBest((S.quiz.t4||{}).hist)||0)),5],[gPlayN('sixty',(r,id)=>(GD.sixty.find(x=>x.id===id)||{}).kind==='cta'),2]])},
 {id:'numbers',t:'מאחורי המספרים',c:'שלושה רצפים שהצלת, שני גרפים שקראת בשיעורים, ושמונה שאלות נכונות במודול הנתונים.',p:()=>parts([[gPlayN('rescue'),3],[ilKindDone('bars'),2],[qOkN(q=>q.m===9),8]])},
 {id:'launch',t:'מאסטרית ההשקות',c:'חמש משימות יישום שהושלמו בפרויקט אחד.',p:()=>[Math.min(5,Math.max(0,...(S.projects||[]).map(p=>(p.tasks||[]).filter(t=>t.done).length))),5]},
 {id:'boss',t:'יום מכירה אחד, מהבוקר עד הערב',c:'לסיים את אתגר הסיום של מודול המכירה עם שבעים אחוז ומעלה.',p:()=>{const r=(gSt().boss.m7||{}).runs||[];return[Math.min(70,Math.max(0,...r.map(x=>Math.round(100*x.s/x.max)))),70]}},
 {id:'three',t:'שלוש מתוך שלוש',c:'להשלים את כל הפעילויות בשלושת השיעורים האינטראקטיביים.',p:()=>parts(Object.keys(IL).map(id=>[ilDoneN(id,ilActive),ilBeatsOf(id,ilActive).length]))},
 {id:'fix',t:'לא נופלת פעמיים',c:'חמש שאלות שטעית בהן פעם, וענית עליהן נכון בפעם אחרת.',p:()=>[Math.min(5,Object.values(S.qs||{}).filter(z=>z.w>0&&z.ok).length),5]},
 {id:'exam',t:'מודול סגור',c:'שמונים אחוז ומעלה במבחן מסכם של מודול אחד.',p:()=>[Math.min(80,Math.max(0,...Object.values(S.mx||{}).map(h=>Math.round(100*(gBest(h)||0))))),80]}];

/* ---------- dashboard block ---------- */
function gDash(){const g=gSt(),x=gXP(),lv=gLvl(x),nx=GLV[lv+1],base=GLV[lv][0],pc=nx?Math.round(100*(x-base)/(nx[0]-base)):100,open=GU.sk?SKL.find(s=>s.k===GU.sk):null;
 const sk=SKL.map(s=>({s,v:gSkill(s)}));
 return`<div class="g-dash">
 <div class="card g-lvl"><div class="g-lvn"><span>${lv+1}</span></div><div style="min-width:0;flex:1"><div class="eyebrow">רמה ${lv+1} מתוך 10</div><h2 style="margin:2px 0 6px">${GLV[lv][1]}</h2><div class="g-bar"><i style="width:${pc}%"></i></div><p class="mini" style="margin:6px 0 0">${x} נקודות ניסיון${nx?` · עוד ${nx[0]-x} עד "${nx[1]}"`:' · הרמה הגבוהה ביותר'}</p></div></div>
 <details class="g-how"><summary>איך צוברים נקודות, ולמה אי אפשר לצבור אותן פעמיים</summary><div style="margin-top:8px"><p>נקודות ניתנות על מה שנעשה בפועל: פעילות בשיעור אינטראקטיבי (5), תרגיל כתיבה (12), מבחן שיעור (עד 30, לפי התוצאה הטובה ביותר שלך), מבחן מודול (עד 80), משחק (עד 15 לאתגר), אתגר סיום (עד 150), משימת יישום בפרויקט (20), ושאלה שטעית בה ותיקנת (3).</p><p>כל דבר נספר פעם אחת. לשחק שוב אותו אתגר באותו יום זה תרגול טוב, אבל הוא לא מוסיף נקודות, כי התשובות עוד טריות. אם חוזרים אליו ביום אחר ומשתפרים, השיפור מזכה בנקודות, עד 80% מהמקסימום של האתגר. במבחן, רק שיפור של התוצאה מוסיף. הרמה לא נועלת שום שיעור.</p></div></details>
 <div class="card"><h3 style="margin-top:0">מפת המיומנויות שלך</h3><p class="mini">הטבעת החיצונית: כמה מהחומר עברת. הטבעת הפנימית: כמה הדגמת בפועל, במבחנים ובתרגול. לקרוא הרבה לא מזיז את הפנימית.</p>
 <div class="g-skills">${sk.map(({s,v})=>`<button type="button" class="g-sk${GU.sk===s.k?' on':''}" data-act="g-sk" data-k="${s.k}" aria-expanded="${GU.sk===s.k}">${gRing(v.cov,v.m)}<strong>${s.t}</strong><span class="mini">${v.label}</span></button>`).join('')}</div>
 ${open?(()=>{const v=gSkill(open),todo=v.ls.filter(id=>!(S.quiz[id]&&S.quiz[id].hist.length)).slice(0,3),gm=Object.keys(GAMES).find(k=>GD[k].some(i=>i.sk===open.k&&!(g.play[k]||{})[i.id]));
  return`<div class="g-skd"><h4 style="margin:0 0 6px">${open.t}: ${v.label}</h4><p style="margin:0 0 8px">עברת ${v.cov}% מהחומר. במבחנים ענית נכון על ${v.ok} מתוך ${v.qs} שאלות בתחום${v.tested<v.qs?` (${v.qs-v.tested} עוד לא פגשת)`:''}, ותרגלת ${v.pr} פעמים במשחקים ובכתיבה.</p>${v.m>=50&&v.pr<2?'<p class="mini">כדי להגיע ל"מומחית" צריך גם תרגול מעשי בתחום, לא רק מבחנים.</p>':''}
  ${todo.length?`<p style="margin:0 0 4px"><strong>מה יקדם את השליטה:</strong></p><ul style="margin-top:0">${todo.map(id=>`<li><a href="#${lRoute(id)}">${esc(lTitle(id))}</a> (עוד לא נבחנת)</li>`).join('')}</ul>`:''}${gm?`<p style="margin:0"><a class="btn sm" href="#play-${gm}">לתרגל את זה ב"${GAMES[gm].t}"</a></p>`:''}
  <details style="margin-top:10px"><summary>כל השיעורים בתחום</summary><ul>${v.ls.map(id=>`<li><a href="#${lRoute(id)}">${esc(lTitle(id))}</a>${learned(id)?' · נלמד':''}${S.quiz[id]&&S.quiz[id].hist.length?' · מבחן '+Math.round(100*gBest(S.quiz[id].hist))+'%':''}</li>`).join('')}</ul></details></div>`})():''}</div>
 <div class="card"><h3 style="margin-top:0">הישגים</h3><div class="g-achs">${GACH.map(a=>{const p=a.p(),on=p[0]>=p[1];return`<div class="g-ach${on?' on':''}"><div class="g-acht"><strong>${a.t}</strong>${on?'<span class="pill done">נפתח</span>':`<span class="mini">${p[0]} מתוך ${p[1]}</span>`}</div><p class="mini" style="margin:4px 0 6px">${a.c}</p><div class="g-bar sm"><i style="width:${Math.round(100*Math.min(1,p[0]/p[1]))}%"></i></div></div>`}).join('')}</div></div>
 <div class="card flat"><div class="row" style="align-items:center"><div style="flex:1;min-width:200px"><strong>בא לך לשחק?</strong><p class="mini" style="margin:2px 0 0">חמישה משחקים ואתגר סיום אחד, כולם על החומר של הקורס.</p></div><a class="btn" href="#play">למשחקים</a>${GD.boss.m7?'<a class="btn ghost" href="#boss-m7">לאתגר הסיום</a>':''}</div></div></div>`}

/* ---------- play page block ---------- */
function gPlayBlock(){const g=gSt();return`<div class="stack" style="margin-bottom:24px"><div><h2 style="margin-bottom:4px">משחקי למידה</h2><p class="mini">כל אתגר נותן נקודות בפעם הראשונה שמשלימים אותו. אחר כך אפשר לשחק שוב לתרגול.</p></div><div class="grid">${Object.keys(GAMES).map(k=>{const n=GD[k].length,d=Object.keys(g.play[k]||{}).length;return n?`<a class="card" href="#play-${k}" style="text-decoration:none;color:inherit"><h3 style="margin-top:0">${GAMES[k].t}</h3><p>${GAMES[k].d}</p><div class="g-bar sm"><i style="width:${Math.round(100*d/n)}%"></i></div><p class="mini" style="margin:6px 0 0">${d} מתוך ${n} אתגרים</p></a>`:''}).join('')}${gBossCard()}</div></div>`}
function gBossCard(){const B=GD.boss.m7;if(!B)return'';const r=(gSt().boss.m7||{}).runs||[],b=r.length?Math.max(...r.map(x=>Math.round(100*x.s/x.max))):null;return`<a class="card key" href="#boss-m7" style="text-decoration:none;color:inherit"><div class="eyebrow">אתגר סיום · מודול 7</div><h3 style="margin-top:2px">${esc(B.title)}</h3><p>יום מכירה שלם של עסק מדומה, עם הפתעות בדרך. כל החלטה מובילה למקום אחר.</p><p class="mini" style="margin:0">${b==null?'עוד לא שיחקת':'התוצאה הטובה ביותר שלך: '+b+'%'}</p></a>`}

/* ---------- interactive lesson hooks ---------- */
function gIlChip(id){const sk=skOf(id),n=ilBeatsOf(id,ilActive),g=gSt(),got=n.reduce((a,x)=>a+(g.xp['il:'+id+':'+x.key]||0),0),max=n.reduce((a,x)=>a+(x.b.k==='write'?12:5),0)+30;return`<p class="mini g-ilc">${sk?`מתאמנת כאן על: <strong>${skT(sk)}</strong> · `:''}${got+(g.xp['quiz:'+id]||0)} מתוך ${max} נקודות בשיעור הזה</p>`}
function gIlEnd(id){const sk=SKL.find(s=>s.k===skOf(id));if(!sk)return'';const v=gSkill(sk),gm=Object.keys(GAMES).find(k=>GD[k].some(i=>i.sk===sk.k));return`<div class="card key" style="margin-top:16px"><div class="eyebrow">איפה את עומדת ב${sk.t}</div><div class="row" style="align-items:center">${gRing(v.cov,v.m)}<div style="flex:1;min-width:180px"><p style="margin:0"><strong>${v.label}.</strong> עברת ${v.cov}% מהחומר בתחום, והדגמת ${v.m}%.</p><p class="mini" style="margin:4px 0 0">ההדגמה עולה ממבחנים ומתרגול, לא מקריאה.</p></div></div>${gm?`<p style="margin:10px 0 0"><a class="btn sm" href="#play-${gm}">להמשיך לתרגל ב"${GAMES[gm].t}"</a></p>`:''}</div>`}

/* ---------- games ---------- */
const gItem=(k,id)=>GD[k].find(x=>x.id===id);
function gStart(k,id){clearInterval(GT);const g=gSt(),done=g.play[k]||{};const it=id?gItem(k,id):(GD[k].find(x=>!done[x.id])||GD[k][0]);if(!it)return null;GS={k,id:it.id,step:0,tab:'a',replay:!!done[it.id]};['a','b','fx'].forEach(s=>delete ILU.v['g'+s]);if(k==='match'){const n=it.pairs.length+1;GS.ord=[...Array(n).keys()].map((_,i)=>(i*2+1)%n===i?i:(i*2+1)%n);if(new Set(GS.ord).size!==n)GS.ord=[...Array(n).keys()].reverse();GS.map={}}
 if(k==='sixty'){GS.left=60;GS.timer=g.timerOff?false:true;GS.text=(g.six[it.id]||{}).t||'';GS.chk=[]}return it}
function gFinish(score,max){const g=gSt(),k=GS.k,it=gItem(k,GS.id);g.play[k]=g.play[k]||{};let got=0;const r=g.play[k][GS.id],d=gToday(),fr=score/max;if(!r){g.play[k][GS.id]={s:score,m:max,d,best:fr,last:d,n:1};got=gAward('g:'+k+':'+GS.id,Math.round(GAMES[k].max*fr),fr>=.5?it.sk:null)}else{const prev=r.best!=null?r.best:r.s/r.m;r.n=(r.n||1)+1;GS.prev=prev;GS.now=fr;GS.better=fr>prev;if(fr>prev){if(d!==(r.last||r.d)){r.best=fr;got=gAward('g:'+k+':'+GS.id,Math.round(GAMES[k].max*Math.min(fr,.8)))}else GS.same=true}r.last=d}GS.got=got;GS.fin=true;save();gSync()}
function gHead(k,it){const g=gSt(),n=GD[k].length,d=Object.keys(g.play[k]||{}).length;return`<div class="gm-ban"><span class="gm-ic">${ico(GICON[k],30)}</span><div><div class="eyebrow"><a href="#play">משחקים</a> · ${skT(it.sk)}</div><h1>${GAMES[k].t}</h1></div></div><p class="mini" style="margin:0 0 6px">${d} מתוך ${n} אתגרים הושלמו${GS.replay?' · את האתגר הזה כבר השלמת, אז הפעם זה תרגול בלי נקודות':''}</p><div class="chips" style="margin-bottom:16px">${GD[k].map((x,i)=>`<button type="button" class="chip${x.id===it.id?' on':''}" data-act="g-item" data-k="${k}" data-id="${x.id}">${i+1}${(g.play[k]||{})[x.id]?' · נעשה':''}</button>`).join('')}</div>`}
function gFoot(k){const nx=GD[k].find(x=>!(gSt().play[k]||{})[x.id]);return`<div class="card flat gm-fin" style="margin-top:18px"><p style="margin:0 0 10px">${GS.replay&&GS.better?`<strong>השתפרת: ${Math.round(100*GS.now)}% לעומת ${Math.round(100*GS.prev)}% בניסיון הקודם.</strong> ${GS.got?`+${GS.got} נקודות ניסיון על השיפור.`:GS.same?'נקודות על שיפור ניתנות רק בניסיון ביום אחר, כדי שהן ישקפו מה שנשאר אצלך ולא מה שראית לפני דקה.':'הנקודות שכבר קיבלת על האתגר הזה גבוהות יותר, אז הן לא משתנות.'}`:GS.got?`<strong>+${GS.got} נקודות ניסיון.</strong>`:GS.replay?'תרגול חוזר, בלי נקודות.':'<strong>הפעם בלי נקודות.</strong> אפשר לחזור לאתגר הזה ביום אחר, ושיפור יזכה בנקודות.'}</p><div class="row">${nx?`<button class="btn acc" type="button" data-act="g-item" data-k="${k}" data-id="${nx.id}">לאתגר הבא</button>`:'<span class="pill done">סיימת את כל האתגרים במשחק הזה</span>'}<a class="btn ghost" href="#play">לכל המשחקים</a></div></div>`}
const gStrip=(frames,act,sel,marks={})=>`<div class="il-strip">${frames.map((f,i)=>`<button type="button" class="il-sf${sel===i?' on':''}${marks[i]?' '+marks[i]:''}" data-act="${act}" data-i="${i}" ${act?'':'disabled'}><span class="il-on">${i+1}</span>${ilFrame(f,'mini')}</button>`).join('')}</div>`;
function vGame(k){if(!GS||GS.k!==k)gStart(k);if(!GS)return`<div class="card"><p>המשחק הזה עוד לא זמין.</p><a class="btn" href="#play">למשחקים</a></div>`;const it=gItem(k,GS.id);let h='';
 if(k==='battle'){const v=it[GS.tab],right=GS.pick===it.better;
  h=`<div class="ev"><p><strong>המטרה של הרצף:</strong> ${ilT(it.goal)}</p></div><div class="chips il-tabs">${['a','b'].map(s=>`<button type="button" class="chip s${s}${GS.tab===s?' on':''}" data-act="g-tab" data-s="${s}">רצף ${s==='a'?'1':'2'}${(ILU.v['g'+s]||{}).seen?' · נצפה':''}</button>`).join('<span class="gm-vs">מול</span>')}</div>${ilViewer('g'+GS.tab,it.who,v)}
  <div class="card il-q"><h3>מי מהם משרת את המטרה טוב יותר?</h3><div class="row">${['a','b'].map(s=>`<button type="button" class="btn${GS.pick===s?' acc':' ghost'}" data-act="g-pick" data-s="${s}" ${GS.step>0?'disabled':''}>רצף ${s==='a'?'1':'2'}</button>`).join('')}</div></div>
  ${GS.step>=1?`<div class="il-rev"><p><strong>${right?'גם אנחנו.':'אנחנו הולכות על רצף '+(it.better==='a'?'1':'2')+'.'}</strong> עכשיו החלק המעניין: באיזה פריים שלו נמצא ההבדל? הקישי עליו.</p></div>${gStrip(it[it.better],GS.step===1?'g-key':'',GS.key,GS.step>1?{[it.key.i]:'ok'}:{})}`:''}
  ${GS.step>=2?`<div class="il-rev"><p><strong>${GS.key===it.key.i?'בדיוק הפריים הזה.':'הפריים שעושה את ההבדל הוא מספר '+(it.key.i+1)+'.'}</strong></p>${ilP(it.why)}<p><strong>ומתי דווקא הרצף השני נכון?</strong> ${ilT(it.tradeoff)}</p></div>${gFoot(k)}`:''}`}
 if(k==='rescue'){const mx=Math.max(...it.vals),fixed=GS.fix!=null?it.frames.map((f,i)=>i===it.fixAt?it.fixes[GS.fix].fr:f):null;
  h=`<div class="gm-steps">${['איתור','אבחון','תיקון'].map((t,i)=>`<span class="${GS.step>i?'dn':GS.step===i?'on':''}">${i+1}. ${t}</span>`).join('')}</div><div class="ev"><div class="eyebrow">חדר מצב · תקלה פעילה</div><p><strong>${ilT(it.biz)}</strong></p><p>${ilT(it.goal)}</p></div>${gStrip(it.frames,'',null)}
  <div class="card"><div class="eyebrow">מספרים בדויים, לצורך התרגיל</div><h3 style="margin-top:2px">כמה חשבונות ראו כל פריים</h3><div class="il-bars">${it.vals.map((v,i)=>`<button type="button" class="il-bar${GS.bar===i?' on':''}${GS.step>0&&it.drop===i?' best':''}" data-act="g-bar" data-i="${i}" ${GS.step>0?'disabled':''}><span class="il-bv">${v}</span><i style="height:${Math.max(4,Math.round(120*v/mx))}px"></i><span class="il-bl">פריים ${i+1}</span></button>`).join('')}</div><p style="margin-top:12px"><strong>שלב 1: הקישי על העמודה שבה רואים את הבעיה.</strong></p></div>
  ${GS.step>=1?`<div class="il-rev"><p><strong>${GS.bar===it.drop?'כן, שם.':'אנחנו היינו מסתכלות על פריים '+(it.drop+1)+'.'}</strong> ${ilT(it.dropWhy)}</p></div><div class="card il-q"><h3>שלב 2: איזה הסבר הכי מתיישב עם מה שרואים?</h3><div class="il-opts">${it.causes.map((c,i)=>`<div class="il-hk"><button type="button" class="il-opt${GS.cause===i?' on':''}${GS.step>1&&c.ok?' best':''}" data-act="g-cause" data-i="${i}" ${GS.step>1?'disabled':''}>${ilT(c.t)}</button>${GS.step>1?`<p class="il-fb">${ilT(c.why)}</p>`:''}</div>`).join('')}</div></div>`:''}
  ${GS.step>=2?`<div class="card il-q"><h3>שלב 3: מה מתקנים? ${it.fixAt===0&&it.drop===0?'':'(במקום פריים '+(it.fixAt+1)+')'}</h3><div class="il-opts">${it.fixes.map((c,i)=>`<div class="il-hk"><button type="button" class="il-opt${GS.fix===i?' on':''}${GS.step>2&&c.ok?' best':''}" data-act="g-fix" data-i="${i}" ${GS.step>2?'disabled':''}>${ilT(c.t)}</button>${GS.step>2?`<p class="il-fb">${ilT(c.why)}</p>`:''}</div>`).join('')}</div></div>`:''}
  ${GS.step>=3?`<p class="mini" style="margin-top:14px">הרצף עם התיקון שבחרת:</p>${ilViewer('gfx',it.who,fixed)}<div class="il-rev"><p><strong>מה אי אפשר לדעת מכאן:</strong> ${ilT(it.note)}</p></div>${gFoot(k)}`:''}`}
 if(k==='sixty'){const fin=GS.step>=1;
  h=`<div class="ev"><p><strong>${it.kind==='hook'?'כתבי פריים פתיחה אחד.':'כתבי הנעה לפעולה אחת.'}</strong> ${ilT(it.scen)}</p></div>
  <div class="row" style="align-items:center;margin-bottom:8px"><div class="g-clock${GS.timer?'':' off'}" id="g-clock">${GS.timer?(GS.started?GS.left:'60'):'בלי שעון'}</div><button type="button" class="btn sm ghost" data-act="g-timer" ${fin?'disabled':''}>${GS.timer?'לכבות את השעון':'להפעיל שעון'}</button><span class="mini">${GS.timer?'השעון מתחיל כשאת מתחילה להקליד. כשהוא נגמר אפשר עדיין לסיים.':''}</span></div>
  <div class="field"><label for="g-six">${it.kind==='hook'?'הפריים שלך':'ההנעה שלך'}</label><textarea id="g-six" style="min-height:90px" ${fin?'readonly':''}>${esc(GS.text||'')}</textarea></div>
  ${fin?`<div class="card il-q"><h3 style="margin-top:0">עכשיו תבדקי את עצמך, בכנות</h3>${it.checks.map((c,i)=>`<label class="g-chk"><input type="checkbox" data-act-chk="${i}" ${GS.chk[i]?'checked':''}> ${ilT(c)}</label>`).join('')}<p style="margin:12px 0 4px"><strong>המלכודת הנפוצה כאן:</strong> ${ilT(it.avoid)}</p><p style="margin:0"><strong>גרסה אחת אפשרית:</strong> ${ilT(it.model)}</p><div class="row" style="margin-top:12px"><button class="btn sm needs-ai" type="button" data-act="g-fb">מה המנטור חושב?</button></div><div class="ai" id="g-fb-out">${(gSt().six[it.id]||{}).fb?'<div class="ai-txt">'+md(gSt().six[it.id].fb)+'</div>':''}</div></div>${gFoot(k)}`:`<button class="btn acc" type="button" data-act="g-sixdone">סיימתי</button><p class="mini" id="g-sixhint"></p>`}`}
 if(k==='match'){const resp=GS.ord.map(i=>i<it.pairs.length?{b:it.pairs[i].b,i}:{b:it.decoy.b,i}),used=Object.values(GS.map),all=Object.keys(GS.map).length===it.pairs.length;
  h=`<div class="gm-dmh"><i></i><span><strong>הודעות</strong>${ilT(it.title)}</span></div><div class="ev"><p>${ilT(it.intro)}</p></div><p class="mini">הקישי על משפט של העוקבת, ואז על התגובה שמתאימה לו. תגובה אחת לא מתאימה לאף אחת.</p>
  <div class="g-match"><div><p class="mini" style="margin:0 0 6px">מה היא כתבה</p>${it.pairs.map((p,i)=>`<button type="button" class="il-opt g-ma${GS.sel===i?' on':''}${GS.step?(GS.map[i]===i?' best':' no'):''}" data-act="g-ma" data-i="${i}" ${GS.step?'disabled':''}><span class="il-on">${i+1}</span> ${ilT(p.a)}</button>`).join('')}</div>
  <div><p class="mini" style="margin:0 0 6px">מה עונים</p>${resp.map(r=>{const a=Object.keys(GS.map).find(k2=>GS.map[k2]===r.i);return`<button type="button" class="il-opt g-mb${a!=null?' on':''}" data-act="g-mb" data-i="${r.i}" ${GS.step?'disabled':''}>${a!=null?`<span class="il-on">${+a+1}</span> `:''}${ilT(r.b)}</button>`}).join('')}</div></div>
  ${GS.step?`<div class="il-rev">${it.pairs.map((p,i)=>`<p><strong>${i+1}. ${GS.map[i]===i?'התאמת.':'כאן התאימה תגובה אחרת:'}</strong> ${GS.map[i]===i?'':'"'+ilT(p.b)+'" '}${ilT(p.why)}</p>`).join('')}<p><strong>התגובה שלא מתאימה לאף אחת:</strong> "${ilT(it.decoy.b)}" ${ilT(it.decoy.why)}</p></div>${gFoot(k)}`:`<p><button class="btn acc" type="button" data-act="g-mchk" ${all?'':'disabled'} style="margin-top:12px">בדיקה</button></p>`}`}
 if(k==='cut'){const right=GS.sel===it.extra;
  h=`<div class="ev"><div class="eyebrow">תיק חקירה · ${esc(it.id.replace('ct','מספר '))}</div><p><strong>המטרה של הרצף:</strong> ${ilT(it.goal)}</p></div><p class="mini">${esc(it.who.name)} · ${esc(it.who.tag)}. פריים אחד כאן אפשר להוריד בלי שהרצף יפסיד. הקישי עליו.</p>${gStrip(it.frames,GS.step?'':'g-cut',GS.sel,GS.step?{[it.extra]:'bad'}:{})}
  ${GS.step?`<span class="gm-stamp">${right?'פוענח':'התיק נסגר'}</span><div class="il-rev"><p><strong>${right?'זה הפריים.':'הפריים שאפשר להוריד הוא מספר '+(it.extra+1)+'.'}</strong> ${ilT(it.why)}</p>${!right&&it.keep[GS.sel]?`<p><strong>ולמה פריים ${GS.sel+1} נשאר:</strong> ${ilT(it.keep[GS.sel])}</p>`:''}${Object.keys(it.keep).filter(j=>+j!==GS.sel).map(j=>`<p><strong>פריים ${+j+1} מפתה להוריד, אבל:</strong> ${ilT(it.keep[j])}</p>`).join('')}</div><p class="mini" style="margin-top:14px">הרצף בלי הפריים הזה:</p>${ilViewer('gfx',it.who,it.frames.filter((_,i)=>i!==it.extra))}${gFoot(k)}`:`<p><button class="btn acc" type="button" data-act="g-cutgo" ${GS.sel==null?'disabled':''} style="margin-top:12px">להוריד אותו</button></p>`}`}
 return`<article class="il gm gm-${k}">${gHead(k,it)}${h}</article>`}

/* ---------- boss ---------- */
const QL=['חלשה','לגיטימית, עם מחיר','חזקה'];
function bWalk(B,path){let n=B.nodes[B.start];const hist=[];for(const c of path){if(!n||n.end)break;const o=n.opts[c];if(!o)break;hist.push({n,o});n=B.nodes[o.to]}return{n,hist}}
function vBoss(id){const B=GD.boss[id];if(!B)return`<div class="card"><p>האתגר הזה עוד לא זמין.</p><a class="btn" href="#play">למשחקים</a></div>`;const g=gSt(),st=g.boss[id]=g.boss[id]||{path:[],runs:[]},{n,hist}=bWalk(B,st.path),started=st.on;
 const head=`<div class="gm-ban"><span class="gm-ic">${ico(GICON.boss,30)}</span><div><div class="eyebrow"><a href="#${id==='m7'?'play':'train'}">${id==='m7'?'משחקים':'מעבדת האימון'}</a> · ${id==='m7'?'אתגר סיום · עולם 7':'אתגר מאסטרי'}</div><h1>${esc(B.title)}</h1></div></div>`;
 if(!started)return`<article class="il gm gm-boss">${head}<div class="ev"><p>${ilT(B.biz)}</p></div>${ilP(B.intro)}<div class="ev"><p class="mini"><strong>סימולציה.</strong> ${ilT(B.sim)}</p></div><p>בכל צומת יש כמה החלטות אפשריות. לפעמים יותר מאחת לגיטימית, ואז תראי מה כל אחת מרוויחה ומה היא עולה. בסוף תקבלי ניתוח של ההחלטות שלך.</p>${st.runs.length?`<p class="mini">שיחקת ${st.runs.length} פעמים. התוצאה הטובה ביותר: ${Math.max(...st.runs.map(x=>Math.round(100*x.s/x.max)))}%. משחק חוזר באותו יום הוא תרגול. שיפור במשחק ביום אחר מזכה בנקודות.</p>`:''}<div class="row"><button class="btn acc" type="button" data-act="b-start" data-id="${id}">${st.path.length?'להמשיך מהמקום שעצרתי':'להתחיל את היום'}</button>${st.path.length?`<button class="btn ghost" type="button" data-act="b-reset" data-id="${id}">להתחיל מחדש</button>`:''}</div></article>`;
 if(n&&n.end&&!st.fb){const s=hist.reduce((a,x)=>a+x.o.q,0),max=2*hist.length,by={};hist.forEach(x=>{(by[x.o.sk]=by[x.o.sk]||[]).push(x.o.q)});const sk=Object.entries(by).map(([k,a])=>({k,avg:a.reduce((p,c)=>p+c,0)/a.length,n:a.length})),strong=sk.filter(x=>x.avg>=1.5),weak=sk.filter(x=>x.avg<1);
  return`<article class="il gm gm-boss">${head}<div class="il-rev"><p><strong>${ilT(n.text)}</strong></p>${ilP(n.p)}</div>
  <div class="card key" style="margin-top:16px"><h3 style="margin-top:0">הניתוח של היום שלך</h3><p>${hist.filter(x=>x.o.q===2).length} החלטות חזקות, ${hist.filter(x=>x.o.q===1).length} לגיטימיות עם מחיר, ${hist.filter(x=>x.o.q===0).length} חלשות. ${Math.round(100*s/max)}% מהמקסימום.</p><div class="gm-pips">${hist.map(x=>`<i class="q${x.o.q}"></i>`).join('')}</div>${sk.map(x=>`<div class="gm-skb"><span>${skT(x.k)}</span><div class="g-bar"><i style="width:${Math.round(50*x.avg)}%"></i></div><span class="mini">${x.n} החלטות</span></div>`).join('')}<p class="mini">האחוז והפסים מודדים את איכות ההחלטות לפי מה שנלמד בקורס. הם לא תחזית של מכירות או של חשיפה.</p>
  ${strong.length?`<p><strong>מיומנויות שהפגנת:</strong> ${strong.map(x=>skT(x.k)).join(', ')}.</p>`:''}${weak.length?`<p style="margin-bottom:4px"><strong>שווה לתרגל שוב:</strong></p><ul style="margin-top:0">${weak.map(x=>{const S2=SKL.find(z=>z.k===x.k),l=S2?S2.ls.filter(i=>FLAT.includes(i)).slice(0,2):[];return`<li>${skT(x.k)}${l.length?': '+l.map(i=>`<a href="#${lRoute(i)}">${esc(lTitle(i))}</a>`).join(' · '):''}</li>`}).join('')}</ul>`:'<p>לא הייתה מיומנות שבה רוב ההחלטות שלך היו חלשות.</p>'}
  <p style="margin:0">${st.better?`<strong>השתפרת: ${Math.round(100*s/max)}% לעומת ${Math.round(100*st.prev)}% בעבר.</strong> ${st.got?`+${st.got} נקודות ניסיון על השיפור.`:st.same?'נקודות על שיפור ניתנות רק במשחק ביום אחר.':'הנקודות שכבר קיבלת גבוהות יותר, אז הן לא משתנות.'}`:st.got?`<strong>+${st.got} נקודות ניסיון.</strong>`:'משחק חוזר: תרגול, בלי נקודות.'}</p></div>
  <details open style="margin-top:14px"><summary>כל ההחלטות שלך, אחת אחת</summary>${hist.map(x=>`<div class="il-step"><div class="eyebrow">${esc(x.n.time)}${x.n.event?' · '+ilT(x.n.event):''}</div><p style="margin:4px 0"><strong>בחרת:</strong> ${ilT(x.o.t)}</p><p class="il-fb"><strong>${QL[x.o.q]} · ${skT(x.o.sk)}.</strong> ${ilT(x.o.fb)}</p></div>`).join('')}</details>
  <div class="row" style="margin-top:16px"><button class="btn" type="button" data-act="b-reset" data-id="${id}" data-go="1">לשחק שוב ולנסות החלטות אחרות</button><a class="btn ghost" href="#play">לכל המשחקים</a></div></article>`}
 const last=st.fb?hist[hist.length-1]:null;
 return`<article class="il gm gm-boss">${head}<div class="gm-pips" aria-label="ההחלטות עד עכשיו">${hist.map(x=>`<i class="q${x.o.q}"></i>`).join('')}${last?'':'<i class="cur"></i>'}</div><p class="mini il-count">החלטה ${hist.length+(last?0:1)} · ירוק: חזקה, צהוב: לגיטימית עם מחיר, ורוד: חלשה · ההתקדמות נשמרת</p>
 ${last?`<div class="il-step"><div class="eyebrow">${esc(last.n.time)}</div><p style="margin:4px 0"><strong>בחרת:</strong> ${ilT(last.o.t)}</p><div class="il-rev"><p><strong>${QL[last.o.q]}.</strong> ${ilT(last.o.fb)}</p></div><p style="margin-top:14px"><button class="btn acc" type="button" data-act="b-next" data-id="${id}">הלאה</button></p></div>`
 :`<div class="card"><div class="g-time"><span>${esc(n.time)}</span>${n.event?`<em>${ilT(n.event)}</em>`:''}</div>${ilP(n.text)}${n.frame?ilMini(n.frame):''}<p class="mini" style="margin:12px 0 6px">מה את עושה?</p><div class="il-opts">${n.opts.map((o,i)=>`<button type="button" class="il-opt" data-act="b-opt" data-id="${id}" data-i="${i}">${ilT(o.t)}</button>`).join('')}</div></div>${hist.length?`<p><button class="btn sm ghost" type="button" data-act="b-pause" data-id="${id}" style="margin-top:12px">לעצור ולהמשיך אחר כך</button></p>`:''}`}</article>`}

/* ---------- routing and events ---------- */
function gRoute(r){clearInterval(GT);if(r.startsWith('play-')&&GAMES[r.slice(5)])return vGame(r.slice(5));if(r.startsWith('boss-'))return vBoss(r.slice(5));GS=null;return null}
function gRe(top){const r=route(),h=gRoute(r);if(h==null)return;const y=scrollY;$('#view').innerHTML=h;if(top)scrollTo(0,0);else scrollTo(0,y);gTick()}
function gTick(){clearInterval(GT);if(!GS||GS.k!=='sixty'||!GS.timer||!GS.started||GS.step>=1||GS.left<=0)return;GT=setInterval(()=>{GS.left--;const el=$('#g-clock');if(el){el.textContent=GS.left>0?GS.left:'נגמר הזמן';if(GS.left<=10)el.classList.add('low')}if(GS.left<=0){clearInterval(GT);const h=$('#g-sixhint');if(h)h.textContent='הזמן נגמר. סיימי את המשפט ולחצי "סיימתי".'}},1000)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,D=b.dataset;
 if(a==='g-sk'){GU.sk=GU.sk===D.k?null:D.k;const y=scrollY;render();scrollTo(0,y);return}
 if(a==='il-v'&&GS&&!ilId()){const u=ILU.v[D.key]=ILU.v[D.key]||{i:0};u.i=Math.max(0,Math.min(+D.n-1,u.i+ +D.d));if(u.i===+D.n-1)u.seen=true;gRe();return}
 if(a.startsWith('b-')){const id=D.id,B=GD.boss[id],st=gSt().boss[id]=gSt().boss[id]||{path:[],runs:[]};
  if(a==='b-start')st.on=true;else if(a==='b-pause')st.on=false;else if(a==='b-reset'){st.path=[];st.fb=false;st.got=0;st.on=!!D.go}
  else if(a==='b-opt'){st.path.push(+D.i);st.fb=true}
  else if(a==='b-next'){st.fb=false;const{n,hist}=bWalk(B,st.path);if(n&&n.end){const s=hist.reduce((p,x)=>p+x.o.q,0),max=2*hist.length,first=!st.runs.length,d=gToday(),prev=first?0:Math.max(...st.runs.map(x=>x.s/x.max)),lastD=first?'':st.runs[st.runs.length-1].d;st.runs.push({d,s,max});st.got=0;st.better=!first&&s/max>prev;st.prev=prev;st.same=st.better&&d===lastD;if(st.better&&!st.same)st.got=gAward('boss:'+id,Math.round(150*Math.min(s/max,.8)));if(first){st.got=gAward('boss:'+id,Math.round(150*s/max));const by={};hist.forEach(x=>{(by[x.o.sk]=by[x.o.sk]||[]).push(x.o.q)});for(const k in by)if(by[k].reduce((p,c)=>p+c,0)/by[k].length>=1.5)gSt().prac[k]=(gSt().prac[k]||0)+1}}}
  save();gRe(a!=='b-opt');if(a==='b-next')gSync();return}
 if(!a.startsWith('g-')||!GS)return;const it=gItem(GS.k,GS.id);
 switch(a){
 case'g-item':gStart(D.k,D.id);gRe(true);return;
 case'g-tab':GS.tab=D.s;break;
 case'g-pick':GS.pick=D.s;GS.step=1;break;
 case'g-key':GS.key=+D.i;GS.step=2;gFinish((GS.pick===it.better?1:0)+(GS.key===it.key.i?1:0),2);break;
 case'g-bar':GS.bar=+D.i;GS.step=1;break;
 case'g-cause':GS.cause=+D.i;GS.step=2;break;
 case'g-fix':GS.fix=+D.i;GS.step=3;gFinish((GS.bar===it.drop?1:0)+(it.causes[GS.cause].ok?1:0)+(it.fixes[GS.fix].ok?1:0),3);break;
 case'g-timer':GS.timer=!GS.timer;gSt().timerOff=!GS.timer;if(GS.timer){GS.left=60;GS.started=false}GS.text=($('#g-six')||{}).value||GS.text;save();break;
 case'g-sixdone':{GS.text=($('#g-six')||{}).value||'';if(GS.text.trim().length<10){const h=$('#g-sixhint');if(h)h.textContent='כתבי קודם משהו, אפילו לא מושלם.';return}clearInterval(GT);GS.step=1;gSt().six[it.id]={t:GS.text};gFinish(1,1);break}
 case'g-fb':{const box=$('#g-fb-out');if(!sampleFn){box.innerHTML='<p class="hint">המנטור אינו זמין בתצוגה הזו. אפשר לבדוק את עצמך עם הרשימה.</p>';return}box.innerHTML='<div class="ai-run"><span>המנטור קורא...</span></div><div class="ai-txt"></div>';const txt=box.lastChild;
  try{const r=await sampleFn(`את מומחית לסטוריז ולמכירה באינסטגרם, ויושבת עם הלומדת לקפה. היא מומחית לשיווק באינסטגרם. היא כתבה ${it.kind==='hook'?'פריים פתיחה':'הנעה לפעולה'} בזמן קצוב.\nהמצב: ${it.scen}\nמה שכתבה: ${GS.text}\nמה חשוב כאן: ${it.checks.join(' ')}\n\nעני בעברית מדוברת ופשוטה, בלשון נקבה, עד 80 מילים: מה עובד, מה פחות, ואיך אפשר לנסח אחרת (גרסה אחת). אם זה משעמם, אמרי. בלי ציונים, בלי כותרות, בלי הבטחות על תוצאות או על האלגוריתם, בלי אימוג'ים ובלי מקף ארוך.`,{cache:false,onText:({text})=>{txt.textContent=text}});const t=r.text.replace(/\s*[–—]\s*/g,', ');gSt().six[it.id].fb=t;save();box.innerHTML='<div class="ai-txt">'+md(t)+'</div>'}catch(err){box.innerHTML='<p class="hint">'+esc(typeof errCopy==='function'?errCopy(err):'המנטור לא הצליח לענות עכשיו.')+'</p>'}return}
 case'g-ma':GS.sel=GS.sel===+D.i?null:+D.i;break;
 case'g-mb':{const i=+D.i,cur=Object.keys(GS.map).find(k=>GS.map[k]===i);if(cur!=null)delete GS.map[cur];if(GS.sel!=null){GS.map[GS.sel]=i;GS.sel=null}break}
 case'g-mchk':GS.step=1;gFinish(it.pairs.filter((_,i)=>GS.map[i]===i).length,it.pairs.length);break;
 case'g-cut':GS.sel=+D.i;break;
 case'g-cutgo':GS.step=1;gFinish(GS.sel===it.extra?1:0,1);break;
 default:return}
 gRe()});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='g-six'&&GS&&GS.k==='sixty'){GS.text=t.value;if(GS.timer&&!GS.started){GS.started=true;gTick()}}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.actChk!=null&&GS){GS.chk[+t.dataset.actChk]=t.checked}});

document.head.insertAdjacentHTML('beforeend',`<style>
.g-dash{display:grid;gap:16px;margin-bottom:24px}.g-lvl{display:flex;gap:16px;align-items:center}.g-lvn{flex:0 0 auto;width:64px;height:64px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:30px;font-weight:700}
.g-bar{height:10px;background:var(--line);border-radius:99px;overflow:hidden}.g-bar.sm{height:6px}.g-bar i{display:block;height:100%;background:var(--accent);border-radius:99px;transition:width .6s ease}
.g-how summary{cursor:pointer;font-size:14.5px;color:var(--muted)}.g-how p{font-size:15px}
.g-skills{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin-top:12px}.g-sk{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}.g-sk strong{font-size:14px;line-height:1.25}.g-sk.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.g-sk:hover{border-color:var(--ink)}
.g-skd{margin-top:14px;border-inline-start:3px solid var(--accent);padding:6px 16px;animation:ilin .25s ease}
.g-achs{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.g-ach{border:1px dashed var(--line);border-radius:12px;padding:12px;opacity:.85}.g-ach.on{border:1px solid var(--accent);opacity:1;background:var(--paper)}.g-acht{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
#g-toasts{position:fixed;inset-inline:0;bottom:76px;display:flex;flex-direction:column;align-items:center;gap:8px;z-index:50;pointer-events:none;padding:0 12px}.g-toast{background:var(--ink);color:var(--paper);border-radius:12px;padding:9px 16px;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.25);animation:gin .35s ease;display:flex;flex-direction:column;align-items:center;text-align:center;max-width:420px}.g-toast span{font-size:13px;opacity:.85;margin-top:2px}.g-toast.big{background:var(--accent);color:var(--on-accent);padding:14px 20px;font-size:17px}.g-toast.out{opacity:0;transform:translateY(8px);transition:all .35s ease}
@keyframes gin{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
.g-ilc{margin:-10px 0 16px}.g-clock{font-family:var(--display);font-size:30px;font-weight:700;min-width:64px;text-align:center;border:2px solid var(--ink);border-radius:12px;padding:2px 10px}.g-clock.off{font-size:15px;font-family:inherit;border-style:dashed;color:var(--muted)}.g-clock.low{border-color:var(--accent);color:var(--accent)}
.g-chk{display:flex;gap:8px;align-items:flex-start;font-weight:500;margin:8px 0}.g-chk input{width:auto;margin-top:5px}
.g-match{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}.g-match .il-opt{width:100%;margin-bottom:8px;font-size:15px}.g-match .il-on{vertical-align:middle;margin-inline-end:4px}.il-opt.no{border-style:dashed}.il-sf.ok{border-color:var(--good)}
.g-time{display:flex;gap:10px;align-items:baseline;margin-bottom:8px}.g-time span{font-family:var(--display);font-size:26px;font-weight:700}.g-time em{font-style:normal;font-size:13.5px;border:1px solid var(--line);border-radius:99px;padding:2px 10px;color:var(--muted)}
@media (max-width:640px){.g-match{grid-template-columns:1fr}.g-lvn{width:52px;height:52px;font-size:24px}}
@media (prefers-reduced-motion:reduce){.g-toast,.g-skd{animation:none}.g-bar i{transition:none}}
</style>`);
