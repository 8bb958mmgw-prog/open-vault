/* Finds anything in the notes: names, everyday words, typos and things that are no longer on the spec. */
window.Finder=(function(){
'use strict';
// everyday words -> topic / point number
const A=`
money 0|what is money for;barter;legal tender;store of value;what makes something money;unit of account
money 1|spending habits;spender or saver;risk taker;growing up;teenager money;life cycle;life stages;stages of life;attitude to risk;pensioner
money 2|religion;halal;sharia;islamic finance;having a baby;getting married;divorce;redundancy;losing your job;recession;cost of living;interest rates going up;base rate
money 3|budgeting;making a budget;credit score;bad credit;credit file;debt;saving up;avoid debt;prices rising;inflation;financial planning
money 4|paying in cash;notes and coins;visa;mastercard;amex;tap to pay;prepaid card;debit;credit;contactless;card payment;store card;charge card;monzo card
money 5|apple pay;google pay;paypal;bank transfer;subscriptions;dd;so;netflix payment;paying bills;same day transfer;phone payment;wages paid;bacs chaps fps
money 6|bank account;opening an account;student account;packaged account;premium account;basic account;which account;account with overdraft
borrow 0|borrowing money;loan shark;payday lender;wonga;klarna;clearpay;buy now pay later;bnpl;0% card;balance transfer;going overdrawn;in the red;apr;short of money
borrow 1|hp;buying a car;car finance;pcp;buying a house;first house;deposit for a house;home loan;ltv;loan to value;repossession;house payments
borrow 2|saving money;savings;isa;lisa;cash isa;premium bonds;ernie;instant access;fixed rate;notice account;piggy bank;where to save
borrow 3|stocks and shares;stock market;investing;dividends;crypto;bitcoin;retirement;pension pot;government bonds;gilts;corporate bond;capital gain
insurance 0|excess;premium;no claims bonus;claim;underwriter;insurance basics;cover;comprehensive;third party fire and theft
insurance 1|car insurance;pet insurance;dog insurance;holiday insurance;health insurance;bupa;life assurance;home contents;phone stolen;critical illness;income protection
help 0|bank of england;building society;nationwide;pawn shop;pawnbroker;ns&i;credit union;types of banks;monetary policy;boe
help 1|online banking;app banking;branch closing;phone banking;post office;telephone banking;talking to the bank;bank closing down branches
help 2|fca;fos;fscs;ombudsman;complain about bank;bank goes bust;bank collapse;money protected;consumer credit act;section 75;my rights;scam
help 3|ifa;iva;citizens advice;comparethemarket;money supermarket;bankrupt;cannot pay debts;debt charity;stepchange;insolvent;debt advice;financial adviser
accounts 0|why do accounts;bookkeeping;hmrc;accountant;stopping fraud;recording sales;purpose of accounts
accounts 1|types of income;money coming in;debentures;owners capital;rent received;commission;capital income;revenue income
accounts 2|types of spending;assets;goodwill;patent;trademark;buying machinery;running costs;overheads;capital expenditure;revenue expenditure;tangible;intangible
finance 0|retained profit;selling assets;own money;internal finance;ploughed back profit;net current assets as finance
finance 1|crowd funding;kickstarter;dragons den;angel investor;venture capitalist;leasing;renting equipment;grant;peer to peer;p2p;raising money;start up money;long term finance
finance 2|factoring;invoice discounting;trade credit;pay suppliers later;30 days;short term finance;business overdraft
forecast 0|cash flow;cashflow;cff;opening balance;closing balance;inflow;outflow;net cash flow;negative balance;brackets
forecast 1|improve cash flow;running out of cash;cash is not profit;late payers;use of forecasts;cash flow problems
forecast 2|breakeven;break even;bep;contribution;fixed costs;variable costs;semi variable;how many to sell;target profit;special order
forecast 3|break even chart;break even graph;graph;mos;margin of safety;profit area;loss area
statements 0|p&l;profit and loss;income statement;soci;gross profit;net profit;cogs;cost of sales;profit for the year;trading account
statements 1|straight line;reducing balance;nbv;losing value;wear and tear;net book value;value of a van;amortise
statements 2|paid in advance;prepaid rent;owed at year end;accruals;prepayments;adjustments
statements 3|balance sheet;sofp;what a business owns;owes;equity;drawings;capital employed;net assets;current liabilities
ratios 0|gpm;npm;net profit margin;gross margin;markup;mark up;roce;return on capital;profitability
ratios 1|current ratio;acid test;quick ratio;liquidity;liquid capital;can it pay its debts;working capital
ratios 2|debtor days;creditor days;stock turnover;inventory days;receivable days;payable days;stockturn;how fast stock sells
ratios 3|problems with ratios;why ratios are bad;window dressing;ratio limitations
marketing 0|what is marketing;aims of marketing;diversification;market share;demand;wants and needs;market size
marketing 1|target audience;demographics;who to sell to;customer groups;niche;mass market;segments;psychographic;geographic
marketing 2|brand;logo;nike;brand personality;unique selling point;usp;brand loyalty;small business marketing;reputation
marketing 3|external factors;internal factors;laws on advertising;asa;ethics;technology change;gdpr;data protection
research 0|questionnaire;survey;focus group;interview;primary research;field research;asking customers;observation;taste test
research 1|desk research;secondary research;statistics;ons;mintel;loyalty card;trade journal;internet research
research 2|reliable;valid;bias;sample size;qualitative;quantitative;out of date data;leading questions;reliability and validity
research 3|plc;life cycle;product life cycle;maturity;decline;rationale;activity 1;extension strategy
analysis 0|smart;objectives;goals;targets;aims and objectives;af2
analysis 1|swot;pestle;pest;strengths and weaknesses;situational analysis;af4
analysis 2|rivals;competition;competitor;af3;positioning;comparing competitors
mix 0|4ps;7ps;four ps;seven ps;pricing;penetration pricing;skimming;cost plus;packaging;price strategy;new product
mix 1|advertising;pr;sponsorship;influencer;influencers;tiktok;instagram;guerrilla;product placement;personal selling;special offers;sales promotion;adverts
mix 2|distribution;place;wholesaler;retailer;physical environment;physical evidence;people;process;selling online;extended marketing mix
campaign 0|slogan;tagline;media plan;tv advert;af5;which media;message;radio;billboard
campaign 1|campaign cost;costings;marketing budget;af6;how much to spend;contingency
campaign 2|gantt;timeline;schedule;kpi;measuring success;roi;af7;when to launch
campaign 3|part a;part b;notes sheet;a4 notes;activity 2;report format;exam timing;af1;af8;spelling;plan my time`;
// cut from this spec, with the reason to ignore it
const CUT=[];
// people will type these, but they are not in Unit 2 or Unit 3
const OFF=[
['maslow;herzberg;motivation;taylor theory;motivation theory','Motivation theory','It belongs to Unit 6, Principles of Management.'],
['leadership styles;management styles;autocratic;democratic leader;laissez faire;leadership','Leadership and management styles','They belong to Unit 6, Principles of Management.'],
['change management;kaizen;tqm;total quality management;quality circles;lean production','Quality and change management','They belong to Unit 6, Principles of Management.'],
['organisational structure;hierarchy;span of control;stakeholders;stakeholder;types of business ownership;partnership;private limited company','Business structures and stakeholders','They belong to Unit 1, Exploring Business, which is coursework.'],
['npv;net present value;payback;payback period;arr;average rate of return;investment appraisal','Investment appraisal','It is not in the Unit 3 content.'],
['elasticity;price elasticity;ped;supply and demand curve','Elasticity','It is not named in Unit 2 or Unit 3. It can appear in Unit 1.'],
['vat return;corporation tax;income tax;paye;national insurance;tax bands','Tax calculations','VAT appears as a cash outflow in Unit 3, but you do not calculate tax bills.'],
['gearing;gearing ratio;earnings per share;eps;dividend cover;interest cover','Gearing and shareholder ratios','They are not in Unit 3. Its ratios are the nine in Ratio analysis.'],
['imports;exports;exchange rate;tariffs;globalisation;globalization','International trade','It belongs to Unit 5, International Business.'],
['recruitment;job description;cv;person specification;interview skills','Recruitment','It belongs to Unit 8, Recruitment and Selection Process.'],
['ansoff;ansoff matrix;boston matrix;bcg matrix;porters five forces;five forces','Ansoff, Boston and Porter','Units 2 and 3 do not name them. You can use one in Activity 1 to justify your ideas, but SWOT, PESTLE and the product life cycle are the ones the Unit 2 spec does name.']];
const TITLES=1,STOP=new Set('why im am a an and are as at be been being but by can could did do does doing for from get gets getting go had has have how i if in into is it its just me my of on or our out so some that the their them then there these they thing things this those to too up us very was we were what whats when where which who whos will with would you your about explain describe discuss outline evaluate tell theory theories study studies experiment research psychology psychological mean meaning definition define person someone really actually between'.split(' '));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/\*/g,'').replace(/ization/g,'isation').replace(/izing/g,'ising').replace(/behavior/g,'behaviour').replace(/&/g,' and ').replace(/[^a-z0-9%.]+/g,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim();
const stem=w=>{if(w.length<5||/\d/.test(w))return w;return w.replace(/ies$/,'y').replace(/([^su])s$/,'$1').replace(/(?<=.{4})(ing|ed)$/,'')};
const toks=s=>norm(s).split(' ').filter(Boolean).map(stem);
function dist(a,b,mx){if(Math.abs(a.length-b.length)>mx)return 9;let p=[],c=[],pp=null;for(let j=0;j<=b.length;j++)p[j]=j;for(let i=1;i<=a.length;i++){c=[i];let lo=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>mx)return 9;pp=p;p=c}return p[b.length]}
let lines=[],post=new Map(),vocab=[],docs=[],T,alias=[];
const KIND={T:'Topic',H:'Notes',K:'Key term',S:'Study',A:'Notes',E:'Evaluation',X:'Exam tip',N:'Examiners',P:'Past question',M:'Model answer'};
const WT={T:4.5,H:8,K:6,S:3.2,A:2.6,E:2.2,X:1.6,N:1.6,P:2,M:.8};
function build(topics){T=topics;docs=[];lines=[];post=new Map();
 const add=(d,k,s)=>{const id=lines.length;lines.push({d,k,s,n:norm(s)});const seen=new Map();for(const w of toks(s))seen.set(w,(seen.get(w)||0)+1);const L=Math.sqrt(8+seen.size)/4;for(const[w,c]of seen){let a=post.get(w);if(!a)post.set(w,a=[]);a.push([id,(1+Math.log(c))/(k==='H'||k==='K'||k==='T'?1:L)])}};
 T.forEach((t,ti)=>t.points.forEach((p,i)=>{const d=docs.length;docs.push({t,i,ti});add(d,'H',p.t);if(i===0)add(d,'T',t.title+' '+t.plate);p.k.forEach(k=>{add(d,'K',k[0]+': '+k[1])});p.s.forEach(s=>add(d,'S',s));p.a.forEach(s=>add(d,'A',s));p.e.forEach(e=>add(d,'E',e[1]));p.x.forEach(s=>add(d,'X',s));(p.n||[]).forEach(s=>add(d,'N',s[0]+': '+s[1]));(p.pq||[]).forEach(s=>add(d,'P',`${s[0]}, ${s[2]} marks. ${s[3]}`))}));
 vocab=[...post.keys()];alias=[];
 for(const l of A.trim().split('\n')){const[h,w]=l.split('|'),[id,i]=h.split(' '),d=docs.findIndex(x=>x.t.id===id&&x.i===+i);if(d<0)throw Error('alias '+h);for(const x of w.split(';'))alias.push({n:norm(x),k:toks(x),d})}
 for(const c of CUT)c.n=c[0].split(';').map(norm);for(const c of OFF)c.n=c[0].split(';').map(norm)}
// how well a typed word matches a known one
function near(q,v,last){if(q===v)return 1;if(q.length>=3&&v.startsWith(q)&&(last||q.length>=5))return .92-.03*Math.min(8,v.length-q.length);if(v.length>=5&&q.startsWith(v)&&q.length-v.length<=3)return .7;return 0}
function match(q,last){const out=[];for(const v of vocab){const s=near(q,v,last);if(s)out.push([v,s])}
 if(!out.some(o=>o[1]>.85)&&q.length>3&&!/\d/.test(q)){const mx=q.length>7?2:q.length>4?(q.length>5?2:1):1;for(const v of vocab){if(v.length<4)continue;let d=dist(q,v,mx);if(d>mx&&last&&v.length>q.length)d=dist(q,v.slice(0,q.length),mx-1)+.5;if(d<=mx)out.push([v,(.74-.17*d)*(v[0]===q[0]?1:.72)])}}
 return out.sort((a,b)=>b[1]-a[1]).slice(0,40)}
const fuzzyPhrase=(list,qn)=>{let b=0;for(const n of list){if(n===qn)b=Math.max(b,1);else if(qn.length>4&&n.startsWith(qn)&&qn.length/n.length>.55)b=Math.max(b,.8);else if((' '+qn+' ').includes(' '+n+' ')&&n.length>4)b=Math.max(b,.55+.4*n.length/qn.length);else if(qn.length>5&&n.length>5){const m=qn.length>8?2:1,d=dist(n,qn,m);if(d<=m)b=Math.max(b,.86-.08*d)}}return b};
function run(q){const qn=norm(q);if(!qn)return null;let words=toks(q);const all=words.length;const lastRaw=words[words.length-1];let w=words.filter((x,i)=>!STOP.has(norm(q).split(' ')[i]));if(!w.length)w=words;
 const score=new Float64Array(docs.length),best=new Map(),cover=docs.map(()=>0),hit=[];const N=lines.length;
 w.forEach((x,xi)=>{const ms=match(x,x===lastRaw),seen=new Float64Array(docs.length);hit.push(...ms.filter(m=>m[1]>.4).map(m=>m[0]));for(const[v,s]of ms){const P=post.get(v),idf=Math.log(1+N/P.length);for(const[id,tf]of P){const L=lines[id],z=s*idf*WT[L.k]*tf;const y=best.get(id)||0;best.set(id,y+z*(1+.6*xi*(y>0)));seen[L.d]+=z*(seen[L.d]?.22:1);if(z>score[L.d]*0&&!0);}}
  let mxs=0;for(let d=0;d<docs.length;d++)if(seen[d]>mxs)mxs=seen[d];for(let d=0;d<docs.length;d++)if(seen[d]){score[d]+=seen[d];cover[d]++}});
 for(let d=0;d<docs.length;d++)if(score[d])score[d]*=Math.pow(cover[d]/w.length,1.6);
 // whole phrase
 if(qn.length>3)for(let i=0;i<lines.length;i++)if(lines[i].n.includes(qn)){score[lines[i].d]+=(WT[lines[i].k]*3.2);best.set(i,(best.get(i)||0)+30)}
 // everyday words
 const pad=' '+qn+' ',qw=w.join(' ');let top=0;for(const s of score)if(s>top)top=s;let al=0;const ab=new Float64Array(docs.length);
 for(const a of alias){let s=0;if(a.n===qn)s=1.5;else if(a.n.length>3&&pad.includes(' '+a.n+' '))s=.55+.6*Math.min(1,a.n.length/qn.length);else if(qn.length>3&&a.n.startsWith(qn))s=.5+.35*qn.length/a.n.length;else{const k=a.k.filter(x=>!STOP.has(x));if(k.length&&qn.length>4){let c=0;for(const x of k){let b=0;for(const y of w)b=Math.max(b,near(y,x,1)||((x.length>4&&y.length>4&&dist(x,y,x.length>6?2:1)<9)?(.95-.18*dist(x,y,2))*(x[0]===y[0]?1:.6):0));c+=b}c/=k.length;if(c>.68)s=c*(.35+.65*Math.min(1,k.length/w.length))*(k.length>1||w.length===1?1:.6)}}if(s>ab[a.d])ab[a.d]=s;if(s>al)al=s}
 for(let d=0;d<docs.length;d++)if(ab[d])score[d]+=ab[d]*Math.max(28,top*.8);
 const order=[...docs.keys()].filter(d=>score[d]>0).sort((a,b)=>score[b]-score[a]),mx=order.length?score[order[0]]:0;
 const byDoc=new Map();for(const[id,s]of best){const L=lines[id];if(L.k==='H'||L.k==='T')continue;const c=byDoc.get(L.d)||[];c.push([id,s]);byDoc.set(L.d,c)}
 const hits=order.filter(d=>score[d]>mx*.16).slice(0,24).map(d=>{const c=(byDoc.get(d)||[]).sort((a,b)=>b[1]-a[1]);return{t:docs[d].t,i:docs[d].i,s:score[d],line:c[0]?lines[c[0][0]]:null,more:Math.max(0,c.length-1)}});
 const pick=(L,k)=>{let b=null,bs=0;for(const c of L){const s=fuzzyPhrase(c.n,qn);if(s>bs){bs=s;b=c}}return bs>=k?b:null};
 const strong=w.length?w.filter(x=>match(x,x===lastRaw).some(m=>m[1]>.5)).length/w.length:0;
 let topic=null;for(const t of T){const n=norm(t.title);if(n===qn||(qn.length>3&&n.startsWith(qn))||(qn.length>5&&dist(n,qn,2)<=2))topic=t}
 return{hits,topic,cut:pick(CUT,.72),off:pick(OFF,.72),weak:!al&&(strong<.5||mx<9),miss:norm(q).split(' ').filter((x,i)=>w.includes(words[i])&&!match(words[i],i===all-1).some(m=>m[1]>.5)&&!al),words:[...new Set([...hit,...w])]}}
return{build,run,KIND,norm,stem}})();
