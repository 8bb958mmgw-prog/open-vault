/* Finds anything in the notes: names, everyday words, typos and things that are no longer on the spec. */
window.Finder=(function(){
'use strict';
// everyday words -> topic / point number
const A=`
social 0|peer pressure;fitting in;following the crowd;going along with others;herd;conform;normative;informational;compliance;internalisation;copying people;trends;fashion
social 1|line study;lines experiment;solomon asch;group pressure
social 2|electric shocks;following orders;nazi;nazis;holocaust;war crimes;stanley milgram;shock experiment;obey;authority figure;uniform;yale
social 3|just following orders;who is in charge;agentic;respect for authority;eichmann;my lai
social 4|adorno;f scale;fascist;strict parents;prejudice;right wing
social 5|saying no;standing up to people;independence;rebel;whistleblower;locus of control;social support resisting
social 6|activism;protest;suffragettes;greta;changing minds;persuasion;social change;snowball effect;moscovici;blue slides
memory 0|how memory works;memory model;msm;short term memory;long term memory;sensory register;atkinson shiffrin;clive wearing;hm;henry molaison
memory 1|how much can we remember;magic number 7;seven plus or minus two;chunking;digit span;miller;jacobs;trigrams;duration of memory
memory 2|wmm;working memory;working memory model;multitasking;doing two things at once;phonological loop;central executive;sketchpad;episodic buffer;inner voice;baddeley hitch
memory 3|why we forget;why do i forget;forgetting;mixing things up;similar subjects;proactive;retroactive;rugby
memory 4|tip of the tongue;why do i forget things in exams;context dependent;state dependent;cues;divers;underwater;revision tips;how to revise
memory 5|witness;ewt;crime witness;false memories;false memory;loftus;car crash;smashed;weapon focus;police lineup
memory 6|police interview;interviewing witnesses;interview technique;fisher geiselman
attachment 0|geese;goslings;monkeys;monkey;imprinting;wire mother;cloth mother;ducks;animals
attachment 1|cupboard love;feeding;why babies love their mum;dollard miller
attachment 2|critical period;bond with mum;mother baby bond;internal working model;social releasers;bowlby theory
attachment 3|types of attachment;secure;insecure avoidant;insecure resistant;clingy;stranger anxiety;separation anxiety;attachment styles;attachment style
attachment 4|germany japan;different countries attachment;van ijzendoorn;kroonenberg
attachment 5|mum leaving;parents splitting up;divorce;losing a parent;44 thieves;separation;affectionless psychopathy;daycare;nursery
attachment 6|orphans;orphanage;orphanages;romania;rutter;adoption;care home;eras
attachment 7|childhood affects relationships;love quiz;hazan shaver;adult relationships;bullying attachment
clinical 0|what is abnormal;abnormality;abnormal;weird behaviour;normal;mental illness;mental health;statistical infrequency;deviation from social norms;failure to function;jahoda;ideal mental health;psychopathology;iq
clinical 1|symptoms;ocd symptoms;depression symptoms;signs of depression;am i depressed
clinical 2|why am i scared;fear;scared of spiders;spiders;arachnophobia;fear of dogs;clowns;little albert;mowrer;two process model;phobia
clinical 3|curing phobias;getting over a fear;facing your fears;exposure therapy;flooding;systematic desensitisation;anxiety hierarchy;virtual reality;vr
clinical 4|sad;sadness;unhappy;low mood;negative thoughts;negative thinking;why do people get depressed;beck;negative triad;ellis;abc model;depressed
clinical 5|therapy;counselling;talking therapy;cbt;rebt;challenging thoughts;behavioural activation;cure depression
clinical 6|obsessive;handwashing;compulsive;germs;sert gene;comt;why do people have ocd
clinical 7|antidepressants;ssris;prozac;medication;pills;tablets;fluoxetine
approaches 0|rewards and punishments;pavlov;dogs salivating;skinner;skinner box;rats;classical conditioning;operant conditioning;training a dog;reinforcement
approaches 1|role models;bobo doll;copying behaviour;imitation;bandura;monkey see monkey do;influencers;vicarious
approaches 2|thinking;mind as a computer;schemas;schema;inference;cognitive neuroscience;information processing
approaches 3|genes;genetics;dna;inherited;twins;evolution;darwin;genotype;phenotype;neurochemistry
approaches 4|freud;unconscious;id ego superego;oedipus;oedipus complex;psychosexual;defence mechanisms;denial;repression;dreams;freudian slip;little hans;electra;penis envy;childhood trauma
approaches 5|maslow;hierarchy of needs;rogers;self actualisation;free will humanistic;congruence;pyramid;self esteem
approaches 6|compare;comparison;differences between approaches;which approach is best;nature nurture approaches
biopsych 0|nerves;cns;pns;autonomic;somatic nervous system;brain and spinal cord;sympathetic;parasympathetic
biopsych 1|brain cells;synapse;neurotransmitters;serotonin;dopamine;gaba;sensory relay motor;excitation inhibition;summation;brain chemicals
biopsych 2|adrenaline;hormones;glands;pituitary;panic;fight flight freeze;adrenal
biopsych 3|brain scans;scanning;fmri;eeg;erp;mri;post mortem;brain waves
biopsych 4|parts of the brain;brain areas;brain regions;what does each part of the brain do;broca;wernicke;motor cortex;speech area;phineas gage;visual cortex;lobes
biopsych 5|left brain right brain;split brain;sperry;corpus callosum;hemispheres;left handed
biopsych 6|brain damage;stroke;recovering from injury;taxi drivers;maguire;neuroplasticity;brain injury;learning changes brain;video games brain
methods 0|iv dv;independent variable;dependent variable;hypothesis;directional;one tailed;operationalise
methods 1|lab experiment;field experiment;quasi;natural experiment;types of study
methods 2|repeated measures;matched pairs;independent groups;counterbalancing;order effects
methods 3|demand characteristics;bias in research;randomisation;standardisation;extraneous;placebo;control group;double blind
methods 4|choosing participants;random sample;opportunity sample;volunteer sample;stratified;participants
methods 5|watching people;observational;time sampling;event sampling;covert;inter observer
methods 6|survey;surveys;questionnaire;interview;open questions;likert
methods 7|correlation;correlation is not causation;scattergram;coefficient;relationship between variables
methods 8|case study;content analysis;coding data;meta analysis
methods 9|consent;deception;ethical;ethics;bps;debrief;pilot;peer review;economy
methods 10|reliable;valid;is it accurate;test retest;concurrent validity;face validity;ecological validity;temporal validity
methods 11|is psychology a science;falsifiable;popper;kuhn;paradigm;abstract;referencing;replicable
methods 12|maths;graphs;mean median mode;average;standard deviation;range;percentages;histogram;bar chart;skew;normal distribution;qualitative;quantitative;fractions;decimals
methods 13|p value;p 0 05;significance;type 1 error;type 2 error;type i;type ii;sign test;critical value;null hypothesis;probability;stats
methods 14|which test;chi squared;mann whitney;wilcoxon;spearman;pearson;t test;unrelated t test;related t test;stats test;level of measurement;nominal ordinal interval
issues 0|sexism;sexist;women in psychology;feminism;androcentrism;alpha bias;beta bias;male bias
issues 1|racism;racist;ethnocentrism;western bias;weird samples;cultural relativism;etic emic;race
issues 2|choice;do we have free will;fate;determinism;are we in control;free will;libet
issues 3|born or made;genes or environment;heredity;epigenetics;interactionist;are you born with it
issues 4|levels of explanation;the whole person;simplifying;reductionist;holistic
issues 5|individual or everyone;general laws;unique individual;idiographic;nomothetic
issues 6|controversial research;sensitive topics;burt;social sensitivity;ethical implications
relationships 0|opening up;sharing secrets;telling people about yourself;altman taylor;social penetration
relationships 1|looks;beauty;attractive;good looking;pretty;halo effect;matching hypothesis;hot people;symmetry
relationships 2|do opposites attract;opposites attract;meeting someone;finding a partner;kerckhoff davis;dating;proximity;complementarity
relationships 3|costs and benefits;rewards and costs;comparison level;thibaut kelley;set
relationships 4|fairness;fair relationship;overbenefitting;underbenefitting;unfair;inequity
relationships 5|why do people stay together;commitment;staying in a bad relationship;abusive relationship;toxic relationship;investment;marriage;domestic abuse
relationships 6|breakup;breakups;break ups;breaking up;break up;ending a relationship;dumped;exes;ex boyfriend;divorce phases;heartbreak
relationships 7|online dating;tinder;hinge;instagram;social media;snapchat;texting;catfish;catfishing;internet relationships;dating apps;virtual relationships;gating;chatting online
relationships 8|celebrity crush;celebrities;celebrity;obsessed with a celebrity;fans;fandom;stalking;stalker;idol;kpop;taylor swift;famous people;absorption addiction
gender 0|xxy;turners;klinefelters;intersex;xy chromosomes;testosterone;oestrogen;oxytocin;ais;sry
gender 1|androgyny;androgynous;non binary;nonbinary;gender fluid;masculine;feminine;bsri;sandra bem
gender 2|male and female brains;hormones and gender;batista;boys more aggressive
gender 3|gender constancy;gender stages;stability;when do children know their gender
gender 4|toys for boys;boys toys girls toys;pink and blue;martin halverson;ingroup
gender 5|stereotypes;gender roles;gender stereotypes;tv and gender;adverts;mead;parents gender;disney
gender 6|trans;transgender;gender dysphoria;gender identity disorder;transition;third gender
cogdev 0|how children learn;assimilation;accommodation;equilibration;child development
cogdev 1|object permanence;conservation;egocentrism;three mountains;naughty teddy;sensorimotor;class inclusion;pre operational;concrete operational;formal operational
cogdev 2|scaffolding;zpd;zone of proximal development;learning from others;teaching;teachers;lev vygotsky
cogdev 3|babies knowledge;what do babies know;violation of expectation;newborns;infants
cogdev 4|seeing it from someone else's point of view;empathy;perspective;holly and the kitten;understanding others
cogdev 5|autism;autistic;asd;mind reading;false belief;sally anne;baron cohen;aspergers;marble
cogdev 6|yawning;contagious yawning;macaque;rizzolatti;why do we yawn
schizophrenia 0|hearing voices;hallucinations;delusions;psychosis;paranoia;paranoid;avolition;speech poverty;co morbidity;bipolar;split personality;multiple personality
schizophrenia 1|dopamine hypothesis;cause of schizophrenia;schizophrenia genes;neural correlates;ripke;gottesman
schizophrenia 2|schizophrenogenic;double bind;expressed emotion;bad parenting;dysfunctional thinking;stroop;family dysfunction
schizophrenia 3|antipsychotics;clozapine;chlorpromazine;risperidone;side effects
schizophrenia 4|family therapy;cbtp;treating schizophrenia
schizophrenia 5|diathesis stress;meehl;cannabis;weed;vulnerability;interactionist approach
eating 0|fussy eaters;picky eating;why do we like sugar;taste;junk food;neophobia;favourite food;chocolate;vegetables
eating 1|hunger;hungry;why am i hungry;ghrelin;leptin;hypothalamus;appetite;feeling full
eating 2|anorexia genes;eating disorders;eating disorder;anorexia
eating 3|controlling parents;enmeshment;minuchin;bruch;autonomy
eating 4|size zero models;body image;fiji;barbie;thin models;perfectionism;distorted body image
eating 5|obesity;why are people fat;overweight;obese;fat gene;being overweight
eating 6|dieting;diet;diets;binge eating;comfort eating;what the hell effect;losing weight;bulimia;restraint
stress 0|cortisol;gas;selye;hpa;sam pathway;stressed;stress response;general adaptation syndrome
stress 1|getting ill from stress;immune system;heart attack;colds;stress makes you ill;exam stress;kiecolt glaser
stress 2|little annoyances;moving house;big life events;hassles;holmes rahe;bereavement;death of a loved one;grief
stress 3|job stress;burnout;workload;boss;work;karasek;whitehall;sawmill
stress 4|srrs;sweat test;skin conductance;lie detector;polygraph;measuring how stressed
stress 5|personality;personality types;type a;type b;type c;hardiness;resilience;kobasa;mental toughness
stress 6|how to deal with stress;calm down;relaxation;coping with stress;valium;beta blockers;biofeedback;stress inoculation;meditation;mindfulness;relax
stress 7|friends help;hugs;hugging;tend and befriend;coping;women and stress;support network;loneliness
aggression 0|amygdala;limbic system;anger in the brain;testosterone aggression;angry
aggression 1|warrior gene;violent gene;maoa;born violent
aggression 2|sticklebacks;lorenz aggression;tinbergen;instinct;fixed action pattern;animal fighting
aggression 3|jealousy;jealous;cheating;infidelity;bullying;bullies;cuckold;mate guarding
aggression 4|frustration;road rage;taking it out on someone;catharsis;dollard;why do i get angry;weapon effect
aggression 5|learned aggression;violent role models;learning violence
aggression 6|mob mentality;crowds;riots;football hooligans;mask;anonymity;trolling;trolls;cyberbullying;zimbardo;stanford prison;stanford prison experiment;baiting crowd
aggression 7|prison violence;prison fights;importation;deprivation prison;gangs
aggression 8|violent video games;video games;gta;call of duty;tv violence;fortnite;gaming;violent films;desensitised
forensic 0|serial killers;serial killer;criminal profiling;fbi;mindhunter;top down;ted bundy;organised disorganised;murderers
forensic 1|bottom up;geographical profiling;canter;catching criminals;circle theory;railway rapist;crime mapping
forensic 2|criminal gene;born criminal;psychopath;psychopaths;sociopath;antisocial personality;criminal brain;raine
forensic 3|eysenck;extravert;extrovert;introvert;neurotic;psychoticism;criminal personality;epq
forensic 4|moral reasoning;morals;kohlberg morality;hostile attribution bias;minimalisation;excuses;heinz dilemma
forensic 5|learning crime;bad influences;wrong crowd;sutherland;white collar;criminal family
forensic 6|prison;jail;punishment;does prison work;reoffending;recidivism;deterrence;rehabilitation;incapacitation;retribution
forensic 7|anger management;token economy;restorative justice;meeting the victim;novaco;tokens;victim
addiction 0|addicted;withdrawal;tolerance;dependence;what is addiction;alcohol;alcoholism;drugs
addiction 1|who gets addicted;peer pressure drugs;addictive personality;family addiction
addiction 2|vaping;vapes;nicotine;why is smoking addictive;desensitisation hypothesis;cigarettes
addiction 3|smoking;cue reactivity;why do people smoke;lighter
addiction 4|slot machines;betting;gambling;casino;fruit machines;variable ratio;partial reinforcement;scratch cards;loot boxes
addiction 5|gamblers fallacy;luck;lucky;illusion of control;irrational gambling;superstition
addiction 6|quitting smoking;giving up;rehab;patches;nrt;nicotine patches;aversion therapy;covert sensitisation;methadone;quit;getting clean
addiction 7|stages of change;relapse;precontemplation;ready to change;willpower;prochaska`;
// cut from this spec, with the reason to ignore it
const CUT=[
['zimbardo;stanford prison;stanford prison experiment;social roles;prison experiment;haslam reicher;bbc prison study','Conformity to social roles (Zimbardo)','social'],
['identification','Identification, as a type of conformity','social'],
['episodic;semantic;procedural;types of long term memory;types of ltm;episodic memory;procedural memory;semantic memory','Types of long-term memory','memory'],
['reciprocity;interactional synchrony;caregiver infant interactions;still face;meltzoff moore','Reciprocity and interactional synchrony','attachment'],
["schaffer;schaffer's stages;stages of attachment;glasgow babies;emerson",'Schaffer\'s stages of attachment','attachment'],
['role of the father;fathers;dads;multiple attachments','The role of the father and multiple attachments','attachment'],
['social change;social influence and social change','Social influence and social change','social'],
['androgyny;sex role stereotypes;sex role stereotype','Sex-role stereotypes and androgyny','gender'],['freud gender;psychodynamic gender;psychoanalytic gender;oedipus gender;electra gender','Freud\'s explanation of gender development','gender'],
['autism;autistic;asd','Theory of mind as an explanation of autism','cogdev'],['recidivism','Recidivism, as a named point','forensic'],
['wundt;introspection;origins of psychology;history of psychology','Wundt and introspection','approaches'],
['circadian;circadian rhythms;sleep;body clock;jet lag;biological rhythms;infradian;ultradian;sleep wake cycle;menstrual cycle;pacemakers;zeitgebers;melatonin;suprachiasmatic;scn;siffre;insomnia;shift work;sad seasonal affective','Biological rhythms: sleep, body clocks and cues','biopsych'],
['thematic analysis','Thematic analysis','methods'],['confounding;confounding variables','Confounding variables, as a named term','methods'],
['sexual selection;mate choice;partner preferences;anisogamy;evolutionary attraction;buss 1989','Sexual selection and partner preferences','relationships'],
['atavistic;lombroso;atavistic form','Lombroso and the atavistic form','forensic'],['psychodynamic offending;inadequate superego;blackburn superego','Psychodynamic explanations of offending','forensic'],
['theory of planned behaviour;ajzen;planned behaviour','The theory of planned behaviour','addiction'],
['token economy schizophrenia;token economies schizophrenia','Token economies for schizophrenia','schizophrenia'],
['success and failure of dieting','Success and failure of dieting','eating']];
// not on AQA A-level at all, but people will type them
const OFF=[
['cult;cults;brainwashing;propaganda;radicalisation','Cults and brainwashing','Not a topic, but conformity, obedience and minority influence explain a lot of it.','social'],
['ptsd;post traumatic stress','PTSD','A disorder that can follow a traumatic event, with flashbacks and avoidance.','stress'],
['adhd;attention deficit','ADHD','A neurodevelopmental condition affecting attention, activity and impulse control.','cogdev'],
['bpd;borderline personality;narcissist;narcissism;narcissistic;personality disorder','Personality disorders','Long-lasting patterns of thinking and relating that cause problems. Only antisocial personality disorder comes up.','forensic'],
['bystander;bystander effect;kitty genovese;diffusion of responsibility;helping behaviour;altruism;prosocial','The bystander effect','People are less likely to help when others are present.','social'],
['mbti;myers briggs;infj;big five;ocean personality','MBTI and the Big Five','Ways of describing personality. AQA only covers Types A to C, hardiness and Eysenck.','stress'],
['love languages;love language','Love languages','A popular idea with little research behind it.','relationships'],
['triangular theory of love;sternberg','Triangular theory of love','Sternberg: intimacy, passion and commitment.','relationships'],
['stockholm syndrome','Stockholm syndrome','A hostage bonding with a captor. Not a formal diagnosis.','attachment'],
['dunning kruger;confirmation bias;cognitive dissonance;festinger;anchoring;kahneman;thinking fast and slow;cognitive biases','Confirmation bias, dissonance and other biases','Famous in psychology, but AQA only wants cognitive biases in gambling and offending.','approaches'],
['hypnosis;hypnotism;lucid dreams;lucid dreaming;dream interpretation;nightmares','Dreams and hypnosis','Freud wrote about dreams, but only his theory of personality is on the spec.','approaches'],
['intelligence;iq test;multiple intelligences;emotional intelligence','Intelligence','Only comes up as an example, in bias and in definitions of abnormality.','issues'],
['jung;archetypes;collective unconscious;adler;erikson;erik erikson','Jung, Adler and Erikson','They developed ideas from Freud. Only Freud is on the spec.','approaches'],
['procrastination;motivation;habit;habits;productivity','Motivation and habits','Not a topic. Reinforcement is the nearest thing.','approaches'],
['colour psychology;color psychology;marketing;advertising psychology;sport;sports psychology','Applied psychology: colour, marketing, sport','Not covered by AQA A-level.','approaches'],
['robbers cave;sherif;social identity theory;tajfel;minimal groups;realistic conflict','Social identity theory and Robbers Cave','Group prejudice is on Edexcel, not here.','social'],
['language acquisition;chomsky;language development','Learning language','Not covered. Vygotsky links language and thought.','cogdev'],
['parkinsons;alzheimers;dementia','Dementia and Parkinson\'s','Not topics. Useful background for memory and dopamine.','memory'],
['tourettes;dyslexia;dyspraxia','Tourette\'s and dyslexia','Not covered by AQA A-level.','biopsych'],
['parenting styles;baumrind;birth order','Parenting styles','Not a topic. Parents come up in attachment and addiction.','attachment'],
['body language;lying;lie detection;facial expressions;ekman;micro expressions','Lying and body language','Not covered. Skin conductance is in measuring stress.','stress'],
['consciousness;meaning of life;happiness;positive psychology;seligman;learned helplessness','Happiness and consciousness','Not topics. Humanistic psychology is the closest.','approaches'],
['self harm;suicide;suicidal','Self-harm and suicide','Not a revision topic here. If this is about you or a friend, please talk to someone. In the UK, Samaritans are free on 116 123 and Shout is free by texting 85258.','clinical']];
const STOP=new Set('why im am a an and are as at be been being but by can could did do does doing for from get gets getting go had has have how i if in into is it its just me my of on or our out so some that the their them then there these they thing things this those to too up us very was we were what whats when where which who whos will with would you your about explain describe discuss outline evaluate tell theory theories study studies experiment research psychology psychological mean meaning definition define people person someone really actually between'.split(' '));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/\*/g,'').replace(/ization/g,'isation').replace(/izing/g,'ising').replace(/behavior/g,'behaviour').replace(/&/g,' and ').replace(/[^a-z0-9%.]+/g,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim();
const stem=w=>{if(w.length<5||/\d/.test(w))return w;return w.replace(/ies$/,'y').replace(/([^su])s$/,'$1').replace(/(?<=.{4})(ing|ed)$/,'')};
const toks=s=>norm(s).split(' ').filter(Boolean).map(stem);
function dist(a,b,mx){if(Math.abs(a.length-b.length)>mx)return 9;let p=[],c=[],pp=null;for(let j=0;j<=b.length;j++)p[j]=j;for(let i=1;i<=a.length;i++){c=[i];let lo=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>mx)return 9;pp=p;p=c}return p[b.length]}
let lines=[],post=new Map(),vocab=[],docs=[],T,alias=[];
const KIND={T:'Topic',H:'Notes',K:'Key term',S:'Study',A:'Notes',E:'Evaluation',X:'Exam tip',N:'Examiners',P:'Past question',M:'Model answer'};
const WT={T:4.5,H:8,K:6,S:3.2,A:2.6,E:2.2,X:1.6,N:1.6,P:2,M:.8};
function build(topics){T=topics;docs=[];lines=[];post=new Map();
 const add=(d,k,s)=>{const id=lines.length;lines.push({d,k,s,n:norm(s)});const seen=new Map();for(const w of toks(s))seen.set(w,(seen.get(w)||0)+1);const L=Math.sqrt(8+seen.size)/4;for(const[w,c]of seen){let a=post.get(w);if(!a)post.set(w,a=[]);a.push([id,(1+Math.log(c))/(k==='H'||k==='K'||k==='T'?1:L)])}};
 T.forEach((t,ti)=>t.points.forEach((p,i)=>{const d=docs.length;docs.push({t,i,ti});add(d,'H',p.t);if(i===0)add(d,'T',t.title);p.k.forEach(k=>{add(d,'K',k[0]+': '+k[1])});p.s.forEach(s=>add(d,'S',s));p.a.forEach(s=>add(d,'A',s));p.e.forEach(e=>add(d,'E',e[1]));p.x.forEach(s=>add(d,'X',s));(p.n||[]).forEach(s=>add(d,'N',s[0]+': '+s[1]));(p.pq||[]).forEach(s=>add(d,'P',`${s[0]}, ${s[2]} marks. ${s[3]}`))}));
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
