'use strict';
const $=id=>document.getElementById(id), euro=n=>n==null?'—':new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'}).format(n), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, store=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const destinations='Alemanha|Áustria — Viena|Áustria — interior|Bélgica|Bulgária|Chipre|Croácia|Dinamarca|Eslováquia|Eslovênia|Espanha|Estônia|Finlândia|França|Grécia|Hungria|Irlanda|Itália|Letônia|Lituânia|Luxemburgo|Malta|Países Baixos|Polônia|Portugal|Tchéquia|Romênia|Suécia|Noruega|Suíça|Islândia|Liechtenstein|Brasil — Bebedouro|Brasil — Curitiba|Brasil — interior do Sul|Vietnã|Tailândia'.split('|');
const flag=n=>(["DE","AT","AT","BE","BG","CY","HR","DK","SK","SI","ES","EE","FI","FR","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","CZ","RO","SE","NO","CH","IS","LI","BR","BR","BR","VN","TH"][destinations.indexOf(n)]??'').replace(/[A-Z]/g,c=>String.fromCodePoint(127397+c.charCodeAt(0)));
const criteria={'fin':'Poupança mensal','health':'Saúde pública','environment':'Saúde ambiental','mental':'Acesso a tratamento psicológico e psiquiátrico','safety':'Segurança','career':'Carreira e empregos','labor':'Direitos e jornada','family':'Benefícios e criação dos filhos','housing':'Qualidade da moradia','property':'Facilidade de comprar imóvel ou terreno','transport':'Mobilidade','infra':'Infraestrutura','bureau':'Burocracia','justice':'Justiça','nature':'Natureza','quiet':'Silêncio e privacidade','culture':'Integração cultural','pension':'Aposentadoria','food':'Alimentação','travel':'Viagens ao Brasil','temp':'Temperatura preferida','rain':'Chuva intensa','humidity':'Umidade','mold':'Mofo','mosquito':'Mosquitos','parasite':'Parasitas e doenças','animals':'Animais perigosos','air':'Poluição','disaster':'Riscos naturais','sun':'Horas de sol','leisure':'Lazer'};
const defaults={adults:1,workers:1,children:0,ages:[],job:'Limpeza',partnerJob:'Limpeza',hours:40,partnerHours:40,housing:'Compartilhada',transport:'Automático',citizenship:'Portuguesa e brasileira',languages:'Português e inglês',minTemp:10,maxTemp:26,target:500,legal:true};
let p={...defaults,...read('cr-profile',{}),citizenship:defaults.citizenship,languages:defaults.languages,legal:true}, weights=read('cr-weights',Object.fromEntries(Object.keys(criteria).map(k=>[k,['fin','health','safety','quiet'].includes(k)?10:7]))), records=read('cr-records',{}), saved=read('cr-saved',{}); 
for(const k in criteria)if(weights[k]==null)weights[k]=7;
const options=(a,v)=>a.map(x=>'<option '+(String(x)===String(v)?'selected':'')+'>'+esc(x)+'</option>').join('');
const select=(k,l,a)=>'<label>'+l+'<select data-p="'+k+'">'+options(a,p[k])+'</select></label>';
const step=(k,l,min,max,inc=1)=>'<label>'+l+'<div class="step"><button type="button" data-step="'+k+'" data-delta="'+(-inc)+'" data-min="'+min+'" data-max="'+max+'">−</button><output>'+esc(p[k])+'</output><button type="button" data-step="'+k+'" data-delta="'+inc+'" data-min="'+min+'" data-max="'+max+'">+</button></div></label>';
const num=step;
const multi=(k,l,choices)=>'<fieldset><legend>'+l+'</legend>'+choices.map(x=>'<label><input type="checkbox" data-multi="'+k+'" value="'+esc(x)+'" '+(p[k].toLowerCase().includes(x.toLowerCase())?'checked':'')+'> '+esc(x)+'</label>').join('')+'</fieldset>';
function profile(){ $('profile').innerHTML=step('adults','Adultos',1,2)+step('workers','Adultos trabalhando',0,p.adults)+step('children','Filhos',0,6)+Array.from({length:p.children},(_,i)=>'<label>Idade do filho '+(i+1)+'<input type="number" min="0" max="25" data-age="'+i+'" value="'+(p.ages[i]??(2+i*3))+'"></label>').join('')+select('job','Profissão',['Regular','Part-time','Limpeza','Programação','Indústria','Logística','Serviços','Remoto','Outra'])+num('hours','Horas semanais',0,80)+(p.workers===2?select('partnerJob','Profissão do parceiro',['Regular','Part-time','Limpeza','Programação','Indústria','Logística','Serviços','Remoto','Outra'])+num('partnerHours','Horas semanais do parceiro',0,80):'')+select('housing','Moradia',['Compartilhada','Aluguel privado','Financiada','Quitada'])+select('transport','Transporte',['Automático','Sem carro','Um carro','Dois carros'])+num('minTemp','Temperatura mínima preferida',-40,50)+num('maxTemp','Temperatura máxima preferida',-40,50)+step('target','Meta de poupança mensal (€)',0,100000,100)+'<label><input type="checkbox" data-p="legal" '+(p.legal?'checked':'')+'> Mostrar apenas destinos com residência facilitada (filtro preliminar)</label>'; }
const key=()=>JSON.stringify([p.adults,p.workers,p.children,p.ages.slice(0,p.children),p.job,p.partnerJob,p.hours,p.partnerHours,p.housing,p.transport,p.citizenship,p.languages,p.minTemp,p.maxTemp]);
const financial={gross:'Renda bruta familiar',tax:'Impostos',social:'Contribuições sociais',benefit:'Benefícios elegíveis em dinheiro',rent:'Moradia',food:'Alimentação',health:'Saúde',childcare:'Creche e educação',transport:'Transporte',other:'Outras despesas'};
function balance(d){const f=d?.financial;if(!f||Object.keys(financial).some(k=>!Number.isFinite(f[k])))return null;return f.gross-f.tax-f.social+f.benefit-f.rent-f.food-f.health-f.childcare-f.transport-f.other}
const easyResidence=name=>{const pt=p.citizenship.toLowerCase().includes('portuguesa'),br=p.citizenship.toLowerCase().includes('brasileira');return (br&&name.startsWith('Brasil'))||(pt&&!['Vietnã','Tailândia'].includes(name)&&!name.startsWith('Brasil')&&name!=='Liechtenstein')};
const demo=(name)=>{let i=destinations.indexOf(name), wage=job=>({Regular:1,'Part-time':1,Limpeza:1,Programação:1.9,Indústria:1.25,Logística:1.1,Serviços:1.05,Remoto:1.6,Outra:1.1}[job]??1), base=1700+(i*137)%2100, gross=base*((p.workers>0?wage(p.job)*p.hours/40:0)+(p.workers===2?wage(p.partnerJob)*p.partnerHours/40:0)), tax=gross*(.12+(i%7)*.025), social=gross*.08, benefit=p.children*(80+i%6*35)+(p.workers===0?450:0), rent=(650+i%9*90)*(p.housing==='Compartilhada'?.65:p.housing==='Quitada'?.25:1)*(1+.18*(p.adults-1)+.14*p.children), cars=p.transport==='Sem carro'?0:p.transport==='Dois carros'?2:p.transport==='Um carro'?1:i%3===0?0:1, food=(p.adults*260+p.children*130)*(1+i%5*.08), childcare=p.children&&p.workers===p.adults?p.ages.reduce((a,x)=>a+(x<6?180+i%4*50:35),0):0, temp=5+i%15, scores=Object.fromEntries(Object.keys(criteria).map((k,j)=>[k,40+(i*17+j*13)%61]));scores.temp=Math.max(0,100-8*Math.max(0,p.minTemp-temp,temp+12-p.maxTemp));return {financial:{gross,tax,social,benefit,rent,food,health:45*p.adults+20*p.children,childcare,transport:cars*280+50,other:150*p.adults+65*p.children},scores,legal:easyResidence(name)?'yes':'unknown',source:'Fictício'}};
let research=null;
const countryCode=n=>["DE","AT","AT","BE","BG","CY","HR","DK","SK","SI","ES","EE","FI","FR","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","CZ","RO","SE","NO","CH","IS","LI","BR","BR","BR","VN","TH"][destinations.indexOf(n)];
let austria=null;
const cityCosts={
  "AT": {
    "city": "Vienna",
    "rent1": 850,
    "rent3": 1650,
    "utilities": 265,
    "phone": 20,
    "internet": 30,
    "transport": 65,
    "childcare": 340,
    "food": 300,
    "gym": 40,
    "date": "2026-12-08",
    "basket": 184.92
  },
  "DE": {
    "city": "Berlin",
    "rent1": 965,
    "rent3": 1880,
    "utilities": 335,
    "phone": 20,
    "internet": 45,
    "transport": 65,
    "childcare": 135,
    "food": 285,
    "gym": 45,
    "date": "2026-12-05",
    "basket": 174.34
  },
  "SE": {
    "city": "Stockholm",
    "rent1": 925,
    "rent3": 1575,
    "utilities": 215,
    "phone": 20,
    "internet": 40,
    "transport": 95,
    "childcare": 140,
    "food": 310,
    "gym": 45,
    "date": "2026-12-06",
    "basket": 190.32
  },
  "NO": {
    "city": "Oslo",
    "rent1": 1480,
    "rent3": 2200,
    "utilities": 370,
    "phone": 30,
    "internet": 65,
    "transport": 65,
    "childcare": 210,
    "food": 410,
    "gym": 55,
    "date": "2026-12-10",
    "basket": 252.56
  },
  "DK": {
    "city": "Copenhagen",
    "rent1": 1370,
    "rent3": 2200,
    "utilities": 185,
    "phone": 20,
    "internet": 40,
    "transport": 95,
    "childcare": 945,
    "food": 360,
    "gym": 50,
    "date": "2026-12-06",
    "basket": 220.6
  },
  "CH": {
    "city": "Zurich",
    "rent1": 1935,
    "rent3": 3590,
    "utilities": 270,
    "phone": 35,
    "internet": 50,
    "transport": 95,
    "childcare": 2995,
    "food": 595,
    "gym": 80,
    "date": "2026-12-05",
    "basket": 366.29
  },
  "NL": {
    "city": "Amsterdam",
    "rent1": 1825,
    "rent3": 2680,
    "utilities": 280,
    "phone": 20,
    "internet": 45,
    "transport": 105,
    "childcare": 2415,
    "food": 300,
    "gym": 55,
    "date": "2026-12-09",
    "basket": 185.7
  },
  "FI": {
    "city": "Helsinki",
    "rent1": 815,
    "rent3": 1405,
    "utilities": 155,
    "phone": 25,
    "internet": 30,
    "transport": 75,
    "childcare": 485,
    "food": 295,
    "gym": 45,
    "date": "2026-12-05",
    "basket": 181.11
  },
  "IE": {
    "city": "Dublin",
    "rent1": 1975,
    "rent3": 3020,
    "utilities": 245,
    "phone": 20,
    "internet": 50,
    "transport": 95,
    "childcare": 1115,
    "food": 270,
    "gym": 55,
    "date": "2026-12-05",
    "basket": 165.21
  }
};
function foodBudget(base,ages){return Math.round(base*(1+(p.adults-1)*.8+ages.reduce((t,x)=>t+(x<4?.4:x<13?.6:.85),0)) *100)/100;}
function cityBudget(n){const c=cityCosts[countryCode(n)];if(!c)return {};const ages=Array.from({length:p.children},(_,i)=>p.ages[i]??2+i*3),f={food:foodBudget(c.food,ages)};if(p.housing==='Aluguel privado')f.rent=p.children?c.rent3:c.rent1;if(p.housing==='Aluguel privado')f.other=c.utilities+c.internet+c.phone*p.adults;if(p.transport==='Sem carro'||p.transport==='Automático')f.transport=c.transport*p.adults;if(!p.children||p.workers<p.adults||ages.every(x=>x>=6))f.childcare=0;else f.childcare=ages.filter(x=>x<6).length*c.childcare;if(!p.children)f.benefit=0;return f;}
function austrianBudget(n){const a=austria;if(!a)return {};const ages=Array.from({length:p.children},(_,i)=>p.ages[i]??2+i*3), vienna=n.includes('Viena'), region=vienna?'vienna':'interior', idx=p.housing==='Compartilhada'?0:p.children>=3?4:p.children?3:2, rental=['Compartilhada','Aluguel privado'].includes(p.housing), f={};
const workers=[[p.job,p.hours],[p.partnerJob,p.partnerHours]].slice(0,p.workers);
if(workers.every(([j,h])=>h===0||a.hourly[j]!=null)){f.gross=workers.reduce((t,[j,h])=>t+(a.hourly[j]??0)*h*52*14/12/12,0)}
f.food=foodBudget(a.food[0],ages);
if(rental){f.rent=vienna&&p.housing==='Aluguel privado'?(p.children?cityCosts.AT.rent3:cityCosts.AT.rent1):a.rent[region][idx];f.other=(vienna&&p.housing==='Aluguel privado'?cityCosts.AT.utilities:a.utilities[idx])+(vienna?cityCosts.AT.internet:a.internet)+a.phone*p.adults+a.personal*p.adults}
f.health=a.health*p.adults;
const cars=p.transport==='Dois carros'?2:p.transport==='Um carro'?1:p.transport==='Sem carro'?0:vienna?0:1;
f.transport=cars*a.car+(cars?0:p.adults*(vienna?cityCosts.AT.transport:a.publicTransport));
if(!p.children||p.workers<p.adults)f.childcare=0;else if(ages.every(x=>x>=6))f.childcare=0;else f.childcare=ages.filter(x=>x<6).length*(vienna?cityCosts.AT.childcare:a.privateChildcare);
if(!p.children)f.benefit=0;
return f}
function realData(n){const raw=research?.countries?.[countryCode(n)]??{};return {raw,scores:{},financial:countryCode(n)==='AT'?austrianBudget(n):cityBudget(n),source:'Base preliminar — indicadores nacionais, ainda não validados para pontuação'}}
function data(n){return $('mode').value==='demo'?demo(n):$('mode').value==='custom'?records[n]?.[key()]??{}:realData(n)}
function evidence(n){const c=cityCosts[countryCode(n)];const cityEvidence=c&&!n.includes('interior')?'<h2>Orçamento de referência — '+esc(c.city)+'</h2><p><a href="https://www.numbeo.com/cost-of-living/in/'+esc(c.city)+'" target="_blank" rel="noopener">Numbeo</a> · '+esc(c.date)+' · valores arredondados em euros, fornecidos pelo usuário. Não são médias nacionais.</p><p>Aluguel fora do centro: 1 quarto '+euro(c.rent1)+' · 3 quartos '+euro(c.rent3)+' · contas (85 m²) '+euro(c.utilities)+' · celular '+euro(c.phone)+' · internet '+euro(c.internet)+' · transporte '+euro(c.transport)+' · creche privada '+euro(c.childcare)+' · academia '+euro(c.gym)+'</p><p>Alimentação: '+euro(c.food)+' por adulto de referência; cesta parcial '+euro(c.basket)+'; extrapolação a partir de Viena. Segundo adulto 80%; filhos 40%, 60% ou 85% conforme idade. Creche sem subsídios; saúde, impostos, salários e demais despesas ainda não validados. Orçamento parcial, não poupança final.</p>':'';let extra=countryCode(n)==='AT'&&austria?'<h2>Premissas financeiras acordadas</h2><p>'+esc(austria.status)+'</p><p>Limpeza €13/h · Programação €23/h · 14 pagamentos equivalentes. Alimentação adulto €300 · celular €20 · internet €30 em Viena; €32 no interior.</p><p>Aluguéis observados (Rentola): '+austria.examples.map(x=>esc(x[0])+' '+x[1]+' m²: '+euro(x[2])).join(' · ')+'</p><p>Despesas: Numbeo e orçamento acordado. Creche privada €340 em Viena; €390 no interior; creche municipal de Viena sujeita a vaga e elegibilidade. Impostos e benefícios pendentes de implementação.</p>':'';let raw=research?.countries?.[countryCode(n)]??{};return cityEvidence+extra+'<h2>Indicadores pesquisados</h2><p class="muted">Dados nacionais preliminares. Não equivalem a notas gerais nem a orçamento familiar. Valores ainda precisam de conferência nas fontes.</p><table>'+Object.entries(research?.sources??{}).map(([k,v])=>'<tr><td><a href="'+esc(v.url)+'" target="_blank" rel="noopener">'+esc(v.title)+'</a><br><small>'+esc(v.period)+' · '+esc(v.note)+'</small></td><td>'+(raw[k]==null?'—':esc(raw[k])+' '+esc(v.unit))+'</td></tr>').join('')+'</table>'}

function viability(d){let f=d.financial??{}, b=balance(d);if(!['gross','tax','social','benefit','rent','food'].every(k=>Number.isFinite(f[k])))return {level:-1,label:'Dados insuficientes',basic:null};let basic=f.gross-f.tax-f.social+f.benefit-f.rent-f.food;return {basic,level:basic<0?0:b===null?-1:b<0?1:b<p.target?2:3,label:basic<0?'Inviável':b===null?'Dados insuficientes':b<0?'Insuficiente':b<p.target?'Viável':'Confortável'}}
function result(n){let d=data(n), b=balance(d), sum=0,w=0,total=0;let scores={...d.scores,fin:b===null?null:Math.max(0,Math.min(100,p.target===0?(b>=0?100:0):b/p.target*100))};for(const k in criteria){let v=weights[k]??0;total+=v;if(Number.isFinite(scores[k])){sum+=scores[k]*v;w+=v}}return {n,d,b,scores,v:viability(d),coverage:total?w/total:0,score:w?sum/w:null,eligible:!p.legal||easyResidence(n)||d.legal==='yes'}}
function render(){store('cr-profile',p);store('cr-weights',weights);let rows=destinations.map(result).filter(r=>!p.legal||easyResidence(r.n)||r.d.legal==='yes').sort((a,b)=>(b.eligible-a.eligible)||(b.v.level-a.v.level)||((b.coverage===1)-(a.coverage===1))||((b.score??-1)-(a.score??-1)));$('summary').textContent=p.adults+' adulto(s) · '+p.workers+' trabalhando · '+p.children+' filho(s)';$('notice').textContent=$('mode').value==='demo'?'Dados fictícios. Residência: filtro preliminar por cidadania; Tailândia e Vietnã exigem verificação.':$('mode').value==='real'?'Base de pesquisa preliminar. Clique no destino para consultar indicadores e fontes. Nove cidades: orçamento parcial recalculado conforme perfil; salários, impostos, saúde e benefícios ainda pendentes de validação.':'Dados personalizados deste navegador.';$('rank').innerHTML=rows.map((r,i)=>'<button type="button" class="entry" data-destination="'+esc(r.n)+'"><span>'+(r.eligible&&r.coverage===1?i+1:'—')+'</span><div><strong>'+flag(r.n)+' '+esc(r.n)+'</strong><small>'+(!r.eligible?'Elegibilidade não confirmada · ':'')+'Sobra '+euro(r.b)+' · Líquido '+euro(['gross','tax','social'].every(k=>Number.isFinite(r.d.financial?.[k]))?r.d.financial.gross-r.d.financial.tax-r.d.financial.social:null)+' · Benefícios '+euro(r.d.financial?.benefit)+' · Cobertura '+Math.round(r.coverage*100)+'%</small><small class="viability level-'+r.v.level+'">'+r.v.label+' · Após moradia e alimentação: '+euro(r.v.basic)+'</small><div class="bar"><i style="width:'+(r.score??0)+'%"></i></div></div><div class="score">'+(r.score==null?'—':r.score.toFixed(1))+'</div></button>').join('');let a=result($('compareA').value),b=result($('compareB').value);if($('mode').value==='real'){$('comparison').innerHTML='<h2>'+esc(a.n)+'</h2>'+evidence(a.n)+'<h2>'+esc(b.n)+'</h2>'+evidence(b.n);return}$('comparison').innerHTML='<table><tr><th>Indicador</th><th>'+flag(a.n)+' '+esc(a.n)+'</th><th>'+flag(b.n)+' '+esc(b.n)+'</th></tr><tr><td>Sobra mensal</td><td>'+euro(a.b)+'</td><td>'+euro(b.b)+'</td></tr>'+Object.entries(criteria).map(([k,l])=>'<tr><td>'+l+'</td><td>'+(a.scores[k]?.toFixed(1)??'—')+'</td><td>'+(b.scores[k]?.toFixed(1)??'—')+'</td></tr>').join('')+'</table>'}
function editor(){let d=records[$('editor').value]?.[key()]??{};$('fields').innerHTML='<div class="grid">'+Object.entries(financial).map(([k,l])=>'<label>'+l+' (€)<input type="number" min="0" step="0.01" data-f="'+k+'" value="'+(d.financial?.[k]??'')+'"></label>').join('')+Object.entries(criteria).filter(([k])=>k!=='fin').map(([k,l])=>'<label>'+l+' (0–100)<input type="number" min="0" max="100" data-s="'+k+'" value="'+(d.scores?.[k]??'')+'"></label>').join('')+'</div><label>Elegibilidade legal<select id="legal">'+options(['unknown','yes','no'],d.legal??'unknown')+'</select></label><label>Fonte, data e observações<input id="source" value="'+esc(d.source??'')+'"></label>'}
$('profile').addEventListener('change',e=>{let t=e.target,k=t.dataset.p;if(t.dataset.multi){let m=t.dataset.multi;p[m]=[...$('profile').querySelectorAll('[data-multi="'+m+'"]:checked')].map(x=>x.value).join(', ');editor();render();return}if(k){p[k]=t.type==='checkbox'?t.checked:typeof defaults[k]==='number'?Number(t.value):t.value;if(k==='job'&&p.job==='Part-time')p.hours=20;if(k==='partnerJob'&&p.partnerJob==='Part-time')p.partnerHours=20;p.workers=Math.min(p.adults,p.workers);p.ages=Array.from({length:p.children},(_,i)=>p.ages[i]??(2+i*3))}else if(t.dataset.age!==undefined)p.ages[+t.dataset.age]=Number(t.value);profile();editor();render()});
$('weights').innerHTML=Object.entries(criteria).map(([k,l])=>'<label>'+l+'<output id="w-'+k+'">'+(weights[k]??7)+'</output><input type="range" min="0" max="10" value="'+(weights[k]??7)+'" data-w="'+k+'"></label>').join('');$('weights').oninput=e=>{let k=e.target.dataset.w;if(k){weights[k]=+e.target.value;$('w-'+k).value=weights[k];render()}};
for(const id of ['editor','compareA','compareB'])$(id).innerHTML=options(destinations,id==='compareB'?destinations[1]:destinations[0]);$('editor').onchange=editor;for(const id of ['mode','compareA','compareB'])$(id).onchange=render;
$('apply').onclick=()=>{let inputs=[...$('fields').querySelectorAll('input[type=number]')];if(inputs.some(x=>!x.checkValidity())){alert('Revise os valores.');return}let d={financial:{},scores:{},legal:$('legal').value,source:$('source').value};for(let x of inputs)if(x.value!=='')d[x.dataset.f?'financial':'scores'][x.dataset.f??x.dataset.s]=Number(x.value);let n=$('editor').value;(records[n]??={})[key()]=d;store('cr-records',records);render()};
$('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({records,saved},null,2)],{type:'application/json'}));a.download='country-rank-data.json';a.click();URL.revokeObjectURL(a.href)};profile();editor();render();
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.page').forEach(x=>x.hidden=x.id!==b.dataset.tab);document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.tab===b.dataset.tab)));window.scrollTo(0,0)});
$('profile').addEventListener('click',e=>{let b=e.target.closest('[data-step]');if(!b)return;let k=b.dataset.step;p[k]=Math.max(+b.dataset.min,Math.min(+b.dataset.max,Number(p[k])+Number(b.dataset.delta)));p.workers=Math.min(p.workers,p.adults);p.ages=Array.from({length:p.children},(_,i)=>p.ages[i]??(2+i*3));if(k==='minTemp')p.maxTemp=Math.max(p.minTemp,p.maxTemp);if(k==='maxTemp')p.minTemp=Math.min(p.minTemp,p.maxTemp);profile();editor();render()});
const families=[
['Solo Saver','1 adulto · 40h · casa compartilhada',{adults:1,workers:1,children:0,hours:40,housing:'Compartilhada'}],
['Solo Comfort','1 adulto · 40h · moradia privada',{adults:1,workers:1,children:0,hours:40,housing:'Aluguel privado'}],
['Family','Casal · 1 filho · 40h + 0h',{adults:2,workers:1,children:1,hours:40,housing:'Aluguel privado'}],
['Family Plus','Casal · 3 filhos · 40h + 0h',{adults:2,workers:1,children:3,hours:40,housing:'Aluguel privado'}],
['Family Light','Casal · 3 filhos · 30h + 20h',{adults:2,workers:2,children:3,hours:30,partnerHours:20,housing:'Aluguel privado'}]];
const lifestyles=[
['Wealth Builder','Renda, poupança e carreira',{fin:10,career:10,property:8,housing:6}],
['Future Secure','Aposentadoria e estabilidade',{pension:10,health:9,property:8,safety:8,fin:7}],
['Balanced Living','Saúde, natureza e tempo livre',{health:10,environment:10,mental:8,quiet:10,nature:10,labor:10,safety:9,family:9,housing:9,fin:5}]];
function presetCards(items,type){return items.map(([name,desc],i)=>'<button class="preset" data-'+type+'="'+i+'"><strong>'+name+'</strong><small>'+desc+'</small></button>').join('')}
$('familyPresets').innerHTML=presetCards(families,'family');$('lifePresets').innerHTML=presetCards(lifestyles,'life');
function markPresets(){document.querySelectorAll('[data-family]').forEach(b=>{let v=families[+b.dataset.family][2];b.classList.toggle('selected',Object.entries(v).every(([k,x])=>p[k]===x))});document.querySelectorAll('[data-life]').forEach(b=>{let v=lifestyles[+b.dataset.life][2];b.classList.toggle('selected',Object.keys(criteria).every(k=>weights[k]===(v[k]??3)))})}
$('familyPresets').onclick=e=>{let b=e.target.closest('[data-family]');if(!b)return;Object.assign(p,{partnerHours:0},families[+b.dataset.family][2]);p.ages=Array.from({length:p.children},(_,i)=>2+i*3);profile();editor();render();markPresets()};
$('lifePresets').onclick=e=>{let b=e.target.closest('[data-life]');if(!b)return;let v=lifestyles[+b.dataset.life][2];for(let k in criteria){weights[k]=v[k]??3;let input=$('weights').querySelector('[data-w="'+k+'"]');input.value=weights[k];$('w-'+k).value=weights[k]}render();markPresets()};
$('profile').addEventListener('change',markPresets);$('profile').addEventListener('click',markPresets);$('weights').addEventListener('input',markPresets);markPresets();
$('rank').onclick=e=>{let b=e.target.closest('[data-destination]');if(!b)return;let r=result(b.dataset.destination),f=r.d.financial??{}, total=Object.keys(criteria).reduce((a,k)=>a+(Number.isFinite(r.scores[k])?weights[k]:0),0), list=Object.keys(criteria).filter(k=>Number.isFinite(r.scores[k])&&weights[k]>0).sort((a,b)=>r.scores[b]*weights[b]-r.scores[a]*weights[a]);$('detailTitle').textContent=flag(r.n)+' '+r.n+($('mode').value==='demo'?' — TESTE FICTÍCIO':'');$('detailBody').innerHTML='<p class="muted">'+($('mode').value==='demo'?'ATENÇÃO: SIMULAÇÃO FICTÍCIA. Nenhum salário, imposto ou custo deste modo representa dados reais.':$('mode').value==='real'?'Dados reais parciais; — significa não validado.':'Dados cadastrados manualmente')+'</p><div class="metrics"><div><small>Nota geral</small><strong>'+(r.score?.toFixed(1)??'—')+'</strong></div><div><small>Sobra mensal</small><strong>'+euro(r.b)+'</strong></div></div><h2>O que mais contribui para a nota</h2>'+list.slice(0,5).map(k=>'<p>'+criteria[k]+' · '+(r.scores[k]*weights[k]/total).toFixed(2)+' pontos</p>').join('')+($('mode').value==='real'?evidence(r.n):'')+'<h2>Viabilidade financeira</h2><p>'+r.v.label+' · Após moradia e alimentação: '+euro(r.v.basic)+'</p><p class="muted">A viabilidade tem precedência sobre a nota geral no ranking.</p><h2>Orçamento mensal</h2>'+($('mode').value==='demo'?'<p><strong>VALORES FICTÍCIOS — NÃO UTILIZAR PARA DECISÕES.</strong></p>':'')+'<table>'+Object.entries(financial).map(([k,l])=>'<tr><td>'+l+'</td><td>'+euro(f[k])+'</td></tr>').join('')+'<tr><th>Sobra</th><th>'+euro(r.b)+'</th></tr></table><h2>Composição da nota</h2><p class="muted">Nota × peso ÷ soma dos pesos com dados disponíveis.</p><table><tr><th>Critério</th><th>Nota</th><th>Peso</th><th>Pontos</th></tr>'+Object.keys(criteria).map(k=>'<tr><td>'+criteria[k]+'</td><td>'+(r.scores[k]?.toFixed(1)??'—')+'</td><td>'+weights[k]+'</td><td>'+(Number.isFinite(r.scores[k])&&total?(r.scores[k]*weights[k]/total).toFixed(2):'—')+'</td></tr>').join('')+'</table>';$('detail').showModal();$('detail').scrollTop=0;$('detailBody').scrollTop=0};$('closeDetail').onclick=()=>$('detail').close();


fetch('data/research.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(d=>{research=d;render()}).catch(()=>{if($('mode').value==='real')$('notice').textContent='Não foi possível carregar a base de pesquisa.'});
// Persist navigation independently of simulation settings.
(()=>{const k='cr-navigation', old=read(k,{}), tabs=['ranking','compare','settings','database'];let active=tabs.includes(old.tab)?old.tab:'ranking';const ids=['mode','compareA','compareB','editor'];for(const id of ids){const el=$(id);if(id==='mode'){el.value='real';continue}if([...el.options].some(o=>o.value===old[id]))el.value=old[id]}function persist(){store(k,{tab:active,scroll:window.scrollY,...Object.fromEntries(ids.map(id=>[id,$(id).value]))})}document.querySelectorAll('.page').forEach(x=>x.hidden=x.id!==active);document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.tab===active)));document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.tab;persist()}));for(const id of ids)$(id).addEventListener('change',persist);editor();render();if('scrollRestoration' in history)history.scrollRestoration='manual';requestAnimationFrame(()=>requestAnimationFrame(()=>{window.scrollTo(0,Number(old.scroll)||0);window.addEventListener('scroll',persist,{passive:true});window.addEventListener('pagehide',persist)}));})();

fetch('data/austria.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(d=>{austria=d;render()}).catch(()=>{});
