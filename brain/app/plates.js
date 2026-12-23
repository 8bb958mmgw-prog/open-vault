/* One hand-drawn plate per topic: the diagram most worth being able to redraw in the exam. */
window.PLATES=(function(){
const t=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||13}" class="${o.c||''}"${o.w?` font-weight="${o.w}"`:''}>${s}</text>`;
const ln=(x,y,X,Y,c='')=>`<path d="M${x} ${y}Q${(x+X)/2+(Y-y)*.03} ${(y+Y)/2-(X-x)*.03} ${X} ${Y}" class="l ${c}"/>`;
const ar=(x,y,X,Y,c='')=>{const a=Math.atan2(Y-y,X-x),h=(d)=>`${(X-8*Math.cos(a+d)).toFixed(1)} ${(Y-8*Math.sin(a+d)).toFixed(1)}`;return ln(x,y,X,Y,c)+`<path d="M${h(.5)}L${X} ${Y}L${h(-.5)}" class="l ${c}"/>`};
// box with a slightly uneven, brushed edge
const bx=(x,y,w,h,c='')=>`<path d="M${x+3} ${y+1}Q${x+w/2} ${y-2} ${x+w-2} ${y+1}Q${x+w+2} ${y+h/2} ${x+w-1} ${y+h-1}Q${x+w/2} ${y+h+2} ${x+2} ${y+h}Q${x-2} ${y+h/2} ${x+3} ${y+1}Z" class="b ${c}"/>`;
const wrap=(x,y,lines,o)=>lines.map((l,i)=>t(x,y+i*((o&&o.s||13)+3),l,o)).join('');
const bars=(rows,max,o={})=>rows.map((r,i)=>{const y=(o.y||14)+i*(o.g||26),w=r[1]/max*(o.w||170);return t(o.x-8,y+13,r[0],{a:'end'})+`<path d="M${o.x} ${y+1}L${o.x+w} ${y+(i%2)}L${o.x+w-2} ${y+17}L${o.x} ${y+18}Z" class="b p"/>`+t(o.x+w+7,y+14,r[2]||r[1],{a:'start',w:700})}).join('');
const P={};
P.social=['Milgram: how far obedience falls when the situation changes',200,bars([['Baseline',65,'65%'],['Run-down office',47.5,'47.5%'],['Same room',40,'40%'],['Hand on plate',30,'30%'],['Orders by phone',20.5,'20.5%'],['No uniform',20,'20%'],['Two rebels join',10,'10%']],65,{x:122,w:185})];
P.memory=['The multi-store model, with what you must know about each store',212,
 t(40,18,'Stimulus',{c:'d'})+ar(40,24,40,42)+bx(4,46,84,62)+wrap(46,66,['Sensory','register'],{w:700})+t(46,100,'by sense',{s:12,c:'d'})
 +ar(90,76,134,76)+t(112,66,'Attention',{s:12})+bx(138,46,84,62,'p')+wrap(180,72,['STM'],{w:700,s:16})+t(180,92,'acoustic',{s:12})
 +ar(224,68,268,68)+ar(268,88,224,88)+t(246,58,'Rehearsal',{s:12})+t(246,106,'Retrieval',{s:12})+bx(272,46,84,62)+wrap(314,72,['LTM'],{w:700,s:16})+t(314,92,'semantic',{s:12})
 +`<path d="M160 44C150 14 212 14 202 42M202 42l-7-6M202 42l5-8" class="l"/>`+t(181,14,'Maintenance rehearsal',{s:12})
 +t(4,142,'Capacity',{a:'start',c:'d',s:12})+t(46,160,'Very high')+t(180,160,'7 ± 2 items')+t(314,160,'Unlimited')+t(4,182,'Duration',{a:'start',c:'d',s:12})+t(46,200,'Under ½ s')+t(180,200,'About 18 s')+t(314,200,'Lifetime')];
const dots=(x,y,n)=>[0,1,2].map(i=>`<circle cx="${x-14+i*14}" cy="${y}" r="5" class="${i<n?'f':'l'}"/>`).join('');
P.attachment=['Strange Situation: more dots means more of that behaviour',214,
 [['Explores',62],['Stranger anxiety',94],['Separation anxiety',126],['Comforted at reunion',158]].map(r=>t(4,r[1]+4,r[0],{a:'start'})).join('')
 +[['Secure (B)',168,[3,2,2,3]],['Avoidant (A)',240,[3,1,1,1]],['Resistant (C)',320,[1,3,3,1]]].map(c=>t(c[1],30,c[0],{w:700})+c[2].map((n,i)=>dots(c[1],62+i*32,n)).join('')).join('')
 +ln(4,42,356,42)+wrap(4,190,['Avoidant babies avoid contact at reunion.','Resistant babies seek it and reject it.'],{a:'start',s:12.5,c:'d'})];
P.clinical=['The two-process model: how a phobia starts and why it stays',214,
 t(90,18,'Acquired: classical',{w:700})+bx(6,30,78,40)+wrap(45,47,['Rat','(neutral)'],{s:12.5})+t(92,55,'+',{s:18})+bx(100,30,78,40)+wrap(139,47,['Loud bang','(UCS)'],{s:12.5})+ar(92,74,92,100)+bx(40,104,104,40,'p')+wrap(92,121,['Fear of rats','(CR)'],{w:700,s:12.5})
 +t(276,18,'Kept going: operant',{w:700})+`<path d="M220 62C240 32 312 32 332 62M332 62l-11-3M332 62l1-11M340 90C344 128 324 146 300 148M300 148l9-7M300 148l10 5M255 148C226 146 206 122 212 92M212 92l-8 9M212 92l7 9" class="l"/>`+t(214,80,'See it',{s:13})+t(336,80,'Avoid it',{s:13})+t(277,153,'Relief',{s:13})
 +wrap(276,92,['Negative','reinforcement'],{s:13,w:700})+t(180,190,'Avoiding feels good, so you never learn that it is safe.',{s:12,c:'d'})];
P.approaches=['Where each approach sits on two debates',250,
 ln(180,14,180,212)+ln(20,113,340,113)+t(180,232,'Determinism',{c:'d'})+t(180,10,'Free will',{c:'d',s:12})+t(2,108,'Nature',{a:'start',c:'d'})+t(358,130,'Nurture',{a:'end',c:'d'})
 +[['Humanistic',226,34],['Cognitive',130,76],['Social learning',276,76],['Biological',62,186],['Behaviourist',302,186],['Psychodynamic',122,148]].map(q=>`<circle cx="${q[1]}" cy="${q[2]}" r="7" class="f"/>`+t(q[1],q[2]+22,q[0],{w:700})).join('')];
P.biopsych=['Synaptic transmission: chemical, and only ever one way',236,
 `<path d="M8 34C70 30 96 40 118 26C150 8 232 8 256 30C276 50 262 92 226 98C196 103 164 103 138 96C106 88 100 62 72 58C46 54 24 58 8 58" class="b"/><path d="M96 136C140 126 220 126 268 136C288 142 330 140 352 160M96 136C80 150 90 182 120 190C180 202 250 196 278 186C306 178 330 184 352 186" class="b"/>`
 +[[150,46],[182,38],[214,46],[166,70],[204,72]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="11" class="l"/>`+[[-3,-3],[4,0],[-2,4]].map(d=>`<circle cx="${q[0]+d[0]}" cy="${q[1]+d[1]}" r="2.2" class="f"/>`).join('')).join('')
 +[[146,108,0],[168,112,.5],[190,107,1],[212,113,1.5],[232,108,.8]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="2.8" class="f drop" style="animation-delay:-${q[2]}s"/>`).join('')
 +[136,164,192,220,246].map(x=>`<path d="M${x-7} 124v8q7 6 14 0v-8" class="l p2"/>`).join('')
 +t(4,24,'Impulse arrives',{a:'start',s:12})+t(262,34,'Vesicles hold',{a:'start',s:12})+t(262,49,'neurotransmitter',{a:'start',s:11})+t(278,108,'Synaptic cleft',{a:'start',s:12})+t(4,122,'Receptors',{a:'start',s:12})+ln(62,119,126,126,'th')+t(186,166,'Postsynaptic neuron')+t(180,224,'Excite or inhibit, then add up: summation',{s:12,c:'d'})];
P.methods=['Draw this at the top of Paper 2: which test?',206,
 ln(76,40,356,38)+ln(78,10,76,196)+['Unrelated','Related','Correlation'].map((s,i)=>t(124+i*92,28,s,{w:700})).join('')
 +[['Nominal','Chi-squared','Sign test','Chi-squared'],['Ordinal','Mann-Whitney','Wilcoxon',"Spearman's rho"],['Interval','Unrelated t','Related t',"Pearson's r"]].map((r,i)=>t(4,74+i*46,r[0],{a:'start',w:700})+r.slice(1).map((s,j)=>bx(82+j*92,52+i*46,86,34,(i+j)%2?'':'p')+t(125+j*92,74+i*46,s,{s:12})).join('')).join('')];
P.issues=['Levels of explanation, using OCD as the example',232,
 [['Socio-cultural','seen as odd by others'],['Psychological','the experience of obsessions'],['Physical','movements, washing hands'],['Environmental','learned by conditioning'],['Physiological','abnormal frontal lobes'],['Neurochemical','low serotonin']].map((r,i)=>bx(44+i*8,8+i*33,300-i*16,27,i==5?'p':'')+t(194,26+i*33,`<tspan font-weight="700">${r[0]}</tspan>: ${r[1]}`,{s:12.5})).join('')
 +ar(20,20,20,192)+t(4,12,'Holist',{a:'start',s:12,c:'d'})+t(4,214,'Reductionist',{a:'start',s:12,c:'d'})];
P.relationships=["Rusbult: why people stay, even when unhappy",204,
 [['Satisfaction','more reward than cost',8],['Alternatives','is anyone else better?',72],['Investment','what I would lose',136]].map(r=>bx(4,r[2],128,50)+t(68,r[2]+22,r[0],{w:700})+t(68,r[2]+39,r[1],{s:11.5,c:'d'})).join('')
 +ar(134,33,186,82)+ar(134,97,186,97)+ar(134,161,186,112)+bx(190,70,90,54,'p')+t(235,102,'Commitment',{w:700})+ar(282,97,306,97)+wrap(332,92,['They','stay'],{w:700,s:15})+t(160,32,'+',{s:18})+t(160,90,'−',{s:18})+t(160,172,'+',{s:18})];
P.gender=['When does it start? Kohlberg against gender schema theory',188,
 ar(14,92,346,92)+[2,3,4,5,6,7].map((a,i)=>ln(30+i*58,87,30+i*58,97)+t(30+i*58,113,a,{c:'d'})).join('')+t(346,130,'Age',{a:'end',s:12,c:'d'})
 +[['Identity',30,'“I am a girl”'],['Stability',146,'“I always will be”'],['Constancy',262,'“whatever I wear”']].map((r,i)=>`<circle cx="${r[1]}" cy="68" r="7" class="f"/>`+t(Math.max(r[1],44)+(i==0?-10:0),36,r[0],{w:700,a:i?'middle':'start'})+t(i?r[1]:4,53,r[2],{s:11.5,a:i?'middle':'start'})).join('')
 +t(4,16,'Kohlberg',{a:'start',c:'d',s:12})+`<path d="M30 140Q180 134 346 140L340 158Q180 153 34 158Z" class="b p"/>`+t(190,154,'Schemas sought out from identity onwards',{s:12.5,w:700})+t(4,178,'Martin and Halverson',{a:'start',c:'d',s:12})];
P.cogdev=["Piaget's stages, and Vygotsky's zone",222,
 [['Sensori-','motor','0 to 2'],['Pre-','operational','2 to 7'],['Concrete','operational','7 to 11'],['Formal','operational','11+']].map((r,i)=>bx(4,166-i*50,150,44,i%2?'':'p')+t(12,184-i*50,r[0]+(r[0].endsWith('-')?r[1]:' '+r[1]),{a:'start',w:700,s:12.5})+t(12,201-i*50,r[2],{a:'start',s:12,c:'d'})+t(148,201-i*50,['object permanence','egocentric','can conserve','abstract'][i],{a:'end',s:11.5})).join('')
 +`<circle cx="264" cy="108" r="92" class="l"/><circle cx="264" cy="112" r="64" class="b p"/><circle cx="264" cy="116" r="32" class="b"/>`+wrap(264,113,['Can do','alone'],{s:12})+wrap(264,64,['With help','(the ZPD)'],{s:12.5,w:700})+t(264,33,'Cannot do yet',{s:12})];
P.schizophrenia=['Gottesman (1991): risk rises with shared genes',188,bars([['Population',1,'1%'],['Parents',6,'6%'],['Siblings',9,'9%'],['DZ twin',17,'17%'],['MZ twin',48,'48%']],48,{x:88,w:220,g:28})+t(180,176,'MZ is not 100%, so genes cannot be the whole story.',{s:12,c:'d'})];
P.eating=['The boundary model: a dieter crosses their own line first',190,
 `<path d="M10 74Q180 68 350 74L348 106Q180 101 12 106Z" class="l"/><path d="M12 75Q46 72 76 72L76 104Q46 105 13 105Z" class="b"/><path d="M284 72Q318 73 349 75L347 105Q318 104 284 103Z" class="b p"/>`+t(44,93,'Hunger',{w:700})+wrap(216,85,['Zone of biological','indifference'],{s:12.5})+t(316,93,'Full',{w:700})
 +ln(134,48,132,120,'p2')+wrap(134,24,['Diet line set by','the dieter'],{s:12.5,w:700})+`<path d="M136 126C200 164 290 160 342 118M342 118l-11 2M342 118l-3 11" class="l"/>`+t(244,170,'“What the hell” effect: eat past full',{w:700})];
P.stress=['Two routes for stress',236,
 bx(116,4,128,30,'p')+t(180,24,'Hypothalamus',{w:700})+ar(140,36,88,58)+ar(220,36,258,58)+t(84,50,'SAM: now',{a:'end',w:700})+t(268,50,'HPA: long haul',{a:'start',w:700,s:12.5})
 +[['Sympathetic branch'],['Adrenal medulla'],['Adrenaline']].map((r,i)=>bx(10,62+i*46,150,28,i==2?'p':'')+t(85,81+i*46,r[0])+(i<2?ar(85,92+i*46,85,106+i*46):'')).join('')
 +[['Pituitary, using CRF'],['Adrenal cortex, using ACTH'],['Cortisol']].map((r,i)=>bx(190,62+i*46,166,28,i==2?'p':'')+t(273,81+i*46,r[0],{s:12.5})+(i<2?ar(273,92+i*46,273,106+i*46):'')).join('')
 +t(85,206,'Heart races, digestion stops',{s:12,c:'d'})+t(273,206,'Energy up, immunity down',{s:12,c:'d'})+t(273,226,'High cortisol switches it off',{s:12,c:'d'})];
P.aggression=['Ethology: Tinbergen and the stickleback',184,
 `<path d="M12 62C34 36 78 36 100 58L116 46L114 78L100 68C78 92 34 90 12 62Z" class="b"/><path d="M20 70C44 88 76 86 96 70C74 76 44 78 20 70Z" class="f"/><circle cx="32" cy="58" r="3" class="f"/><path d="M52 41l4-10M64 40l4-10M76 42l5-9" class="l"/>`
 +ar(122,62,152,62)+bx(156,38,84,48)+wrap(198,58,['Innate releasing','mechanism'],{s:11.5,w:700})+ar(244,62,270,62)+bx(274,38,82,48,'p')+wrap(315,58,['Fixed action','pattern'],{s:12,w:700})
 +wrap(62,114,['Sign stimulus:','a red belly'],{s:12.5})+wrap(198,114,['Neurons that','detect it'],{s:12.5})+wrap(312,114,['Attack, always','the same'],{s:12.5})+wrap(4,158,['Any shape with a red underside was attacked.','A realistic model without red was not.'],{a:'start',s:12.5,c:'d'})];
P.forensic=['Two ways to build a profile',214,
 t(88,18,'Typology',{w:700,s:15})+t(270,18,'Data-driven',{w:700,s:15})+bx(14,30,148,38,'p')+wrap(88,47,['Types first: organised','or disorganised'],{s:12})+ar(88,72,88,96)+bx(14,100,148,30)+t(88,120,'Fit the evidence to it',{s:12.5})+ar(88,134,88,156)+bx(14,160,148,28)+t(88,179,'Profile')
 +bx(196,160,148,28,'p')+t(270,179,'Evidence first',{s:12.5})+ar(270,156,270,134)+bx(196,100,148,30)+t(270,120,'Statistics and maps',{s:12.5})+ar(270,96,270,72)+bx(196,34,148,30)+t(270,54,'Profile')+t(88,208,'FBI, murders',{s:12,c:'d'})+t(270,208,'British, Canter',{s:12,c:'d'})];
P.addiction=['Prochaska: a cycle, and relapse is part of it',246,
 ['Precontemplation','Contemplation','Preparation','Action','Maintenance'].map((s,i)=>{const a=-Math.PI/2+i*Math.PI*2/5,x=180+118*Math.cos(a),y=126+88*Math.sin(a),b=a+.42,c=a+Math.PI*2/5-.42;return `<circle cx="${x}" cy="${y}" r="13" class="${i==3?'b p':'b'}"/>`+t(x,y+5,i+1,{w:700})+(i<4?ar(180+118*Math.cos(b),126+88*Math.sin(b),180+118*Math.cos(c),126+88*Math.sin(c)):`<path d="M${180+118*Math.cos(b)} ${126+88*Math.sin(b)}L${180+118*Math.cos(c)} ${126+88*Math.sin(c)}" class="l" stroke-dasharray="4 5"/>`)+t(i==1?356:i==4?4:x,y+(i==0?-18:i==1||i==4?-20:30),s,{a:i==1?'end':i==4?'start':'middle',s:12.5,w:700})}).join('')
 +wrap(180,114,['6 Termination:','no temptation left'],{s:12.5})+t(146,72,'Relapse',{s:12,c:'d'})];
P.exam=['What a 16-mark essay is made of',186,
 t(4,18,'“Discuss...” with no scenario',{a:'start',w:700})+bx(4,28,128,34)+t(68,50,'AO1: 6 marks',{w:700})+bx(136,28,220,34,'p')+t(246,50,'AO3: 10 marks',{w:700})
 +t(4,92,'“Discuss...” and refer to a scenario',{a:'start',w:700})+bx(4,102,128,34)+t(68,124,'AO1: 6',{w:700})+bx(136,102,86,34)+t(179,124,'AO2: 4',{w:700})+bx(226,102,130,34,'p')+t(291,124,'AO3: 6',{w:700})+t(4,170,'About 20 minutes. Describe less than you want to, evaluate more.',{a:'start',s:12,c:'d'})];
return id=>P[id]?`<figure class="plate"><svg viewBox="0 0 360 ${P[id][1]}" role="img" aria-label="${P[id][0].replace(/"/g,'')}">${P[id][2]}</svg><figcaption>${P[id][0]}</figcaption></figure>`:'';
})();
