// Writes the inflation example in English and Arabic from one template.
import fs from 'node:fs';
const T = {
  en: { lang: 'en', dir: 'ltr', title: 'What is inflation?', big: 'Same money. Less bread.', lead: 'Inflation means prices go up over time, so the same money buys less.', now: 'Now', later: 'Later', note: '100', cur: 'pounds',
    s1: 'The loaf stays the same. The price grows.', p1: 'Here the price goes up by 20% each year.', steps: ['Today', '1 year', '2 years', '3 years'],
    s2: 'Why does the price go up?', p2: 'Often it is one of these two.', a: 'More buyers, same bread', at: 'People want more bread than there is.', b: 'Bread costs more to make', bt: 'Flour and fuel go up, so the baker asks for more.',
    s3: 'Try it', p3: 'Move the two sliders. Your 100 pounds does not change. Watch the basket.', rate: 'Price rise each year', years: 'Years', out: (l, p) => `One loaf: <b>${p}</b> pounds. You get <b>${l}</b> loaves.`, yr: 'years', start: '10 loaves', 
    s4: 'Slower is not cheaper', p4: 'When inflation goes down, prices still climb. They only climb more slowly.', hi: '30% a year', lo: '10% a year', zero: '0% = flat', axis: 'price of one loaf',
    lim: 'Where the bread story stops', limt: 'Bread is only one price. Inflation measures how much prices rise overall: food, rent, transport and more. Some rise faster. Some even fall.',
    q: 'Check yourself', qt: 'Bread went up 30% a year. Now it goes up 10% a year. Is bread getting cheaper?', y: 'Yes', n: 'No, still going up', ok: 'Right. The price still goes up, by 10% a year now and not 30%.', no: 'Not yet. 10% still means the price goes up. It only goes up more slowly.', foot: 'All the numbers on this page are examples.' },
  ar: { lang: 'ar', dir: 'rtl', title: 'يعني إيه تضخم؟', big: 'نفس الفلوس. عيش أقل.', lead: 'التضخم يعني الأسعار بتزيد مع الوقت، فنفس الفلوس بتشتري أقل.', now: 'دلوقتي', later: 'بعدين', note: '100', cur: 'جنيه',
    s1: 'الرغيف زي ما هو. سعره هو اللي بيزيد.', p1: 'هنا السعر بيزيد 20% كل سنة.', steps: ['النهارده', 'بعد سنة', 'بعد سنتين', 'بعد 3'],
    s2: 'السعر بيزيد ليه؟', p2: 'غالبًا بيحصل حاجة من الاتنين دول.', a: 'ناس أكتر، ونفس العيش', at: 'الناس عايزة عيش أكتر من الموجود.', b: 'العيش بقى يتكلف أكتر', bt: 'الدقيق والبنزين بيغلوا، فالفرّان بيطلب أكتر.',
    s3: 'جرّب بنفسك', p3: 'غيّر الزيادة وعدد السنين. شوف الـ 100 جنيه بتجيب كام رغيف.', rate: 'زيادة السعر كل سنة', years: 'عدد السنين', out: (l, p) => `الرغيف بـ <b>${p}</b> جنيه. عدد الأرغفة: <b>${l}</b>.`, yr: 'سنين', start: '10 أرغفة',
    s4: 'أبطأ مش معناها أرخص', p4: 'لما التضخم يقل، الأسعار لسه بتزيد. بس بتزيد أبطأ.', hi: '30% في السنة', lo: '10% في السنة', zero: '0% = ثابت', axis: 'سعر الرغيف',
    lim: 'الفرق بين المثال والحقيقة', limt: 'العيش سعر واحد بس. التضخم بيقيس الأسعار زادت قد إيه في المتوسط: الأكل والإيجار والمواصلات وغيرهم. فيه أسعار بتزيد أسرع، وفيه أسعار ممكن تنزل.',
    q: 'اتأكد إنك فهمت', qt: 'العيش كان بيزيد 30% كل سنة. دلوقتي بيزيد 10% كل سنة. العيش كده بيرخص؟', y: 'أيوه، بيرخص', n: 'لأ، لسه بيزيد', ok: 'صح. السعر لسه بيزيد، بس 10% في السنة بدل 30%.', no: 'لسه. 10% معناها إن السعر بيزيد برضه. بس بيزيد أبطأ.', foot: 'كل الأرقام في الصفحة دي أمثلة.' },
};
const page = t => `<!DOCTYPE html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,"><title>${t.title}</title>
<style>
:root{color-scheme:dark;--ink:#f2f7ff;--ink2:#c3d0e6;--ice:#8fdcff;--clay:#ff9a6b;--pink:#ff7fb6;--mint:#6ff0b8;--line:rgba(143,220,255,.35)}
*{box-sizing:border-box}
html{background:#050914}body{margin:0;color:var(--ink);font:500 20px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
body::before{content:'';position:fixed;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(140,180,255,.045) 0 1px,transparent 1px 13px),radial-gradient(90% 55% at 50% 0,#16264d,transparent 70%),radial-gradient(70% 45% at 85% 100%,rgba(120,40,95,.28),transparent 70%)}
main{max-width:720px;margin:auto;padding:28px 18px 48px}
h1{font-size:clamp(40px,11vw,68px);line-height:1.15;margin:0 0 8px;font-weight:800;text-wrap:balance;color:#d8f3ff;text-shadow:0 0 26px rgba(120,210,255,.45)}
h2{font-size:30px;line-height:1.25;margin:0 0 6px;font-weight:800}
p{margin:0 0 14px;text-wrap:pretty}
.kick{font-weight:700;color:var(--ice);margin:0}p{color:var(--ink2)}
section{--a:var(--ice);border:1px solid color-mix(in srgb,var(--a) 48%,transparent);background:repeating-linear-gradient(0deg,rgba(255,255,255,.022) 0 1px,transparent 1px 3px),linear-gradient(180deg,color-mix(in srgb,var(--a) 10%,#0a1429),#081022);box-shadow:0 0 26px color-mix(in srgb,var(--a) 13%,transparent),inset 0 1px 0 color-mix(in srgb,var(--a) 38%,transparent);border-radius:22px;padding:24px 20px;margin-top:20px}
svg{display:block;width:100%;height:auto;overflow:visible}main svg{filter:drop-shadow(0 0 7px rgba(120,200,255,.28))}main svg svg{filter:none}
svg text{font-family:inherit;font-weight:700;fill:var(--ink)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.two h3{font-size:20px;line-height:1.3;margin:8px 0 2px}.two p{font-size:18px;line-height:1.45;margin:0}
label{display:flex;justify-content:space-between;font-weight:700;margin-top:14px}
output{font-variant-numeric:tabular-nums}
input{width:100%;height:44px;margin:0;accent-color:var(--ice)}
.res{font-size:22px;margin:8px 0 0;min-height:2.9em}.res b{color:var(--clay);font-size:28px;font-variant-numeric:tabular-nums}
.lim{--a:var(--clay)}
button{font-family:inherit;font-size:20px;font-weight:700;line-height:1.3;min-height:56px;width:100%;border-radius:16px;border:1.5px solid var(--ice);background:rgba(143,220,255,.08);color:var(--ink);margin-top:10px;cursor:pointer}
button:focus-visible,input:focus-visible{outline:3px solid #fff;outline-offset:3px}
button.good{background:var(--mint);border-color:var(--mint);color:#04140d}button.bad{background:var(--pink);border-color:var(--pink);color:#1c0410}
.ans{margin:0}.ans:not(:empty){margin-top:14px}
small{display:block;text-align:center;margin-top:22px;font-size:16px;color:#a9bbd9}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<g id="loaf"><path d="M4 30C-2 16 12 4 32 4s34 12 28 26c-1 5-5 7-10 7H14c-5 0-9-2-10-7z" fill="rgba(255,154,107,.30)" stroke="#ff9a6b" stroke-width="2.5"/><path d="M9 27C6 17 17 9 32 9s26 8 23 18" fill="none" stroke="#ffd9c4" stroke-width="2.5" opacity=".55" stroke-linecap="round"/><path d="M22 14l-4 10M34 13l-4 11M46 15l-4 9" stroke="#ffc9ab" stroke-width="3" stroke-linecap="round"/></g>
<g id="note"><rect width="150" height="78" rx="10" fill="rgba(111,240,184,.16)" stroke="#6ff0b8" stroke-width="3"/><rect x="7" y="7" width="136" height="64" rx="6" fill="none" stroke="#6ff0b8" stroke-width="1.5" opacity=".6"/><circle cx="75" cy="39" r="25" fill="rgba(111,240,184,.20)"/></g>
<g id="basket"><path d="M0 0h200l-20 62c-2 6-7 10-14 10H34c-7 0-12-4-14-10z" fill="#0d2144" stroke="#8fdcff" stroke-width="2.5"/><path d="M5 16h190M11 34h178M17 52h166" stroke="#8fdcff" stroke-width="2" opacity=".45"/><rect x="-6" y="-7" width="212" height="14" rx="7" fill="#17375f" stroke="#8fdcff" stroke-width="2"/></g>
<g id="man"><circle cx="0" cy="-22" r="10"/><path d="M-15 14c0-14 6-22 15-22s15 8 15 22z"/></g>
</defs></svg>
<main>
<p class="kick">${t.title}</p>
<h1>${t.big}</h1>
<p>${t.lead}</p>
<svg viewBox="0 0 640 400" role="img" aria-label="${t.big}">
 ${[0, 334].map((x, k) => { const later = (t.dir === 'rtl') !== (k === 1), at = later ? [[56, 262], [120, 262], [184, 262], [88, 232], [152, 232]] : [[29, 262], [81, 262], [133, 262], [185, 262], [55, 234], [107, 234], [159, 234], [81, 206], [133, 206], [107, 178]]; return `<g transform="translate(${x})"><rect width="306" height="400" rx="28" fill="${later ? '#1c1430' : '#0c1d3a'}" stroke="${later ? '#ff7fb6' : '#8fdcff'}" stroke-opacity=".6" stroke-width="2"/><text x="153" y="50" text-anchor="middle" font-size="36">${later ? t.later : t.now}</text>
 <use href="#note" x="78" y="70"/><text x="153" y="120" text-anchor="middle" font-size="34" style="fill:#fff">100</text>
 ${at.map(([a, b]) => `<use href="#loaf" transform="translate(${a + (later ? 0 : 14)} ${b}) scale(${later ? 1 : .8})"/>`).join('')}<use href="#basket" x="53" y="296"/><text x="153" y="${348}" text-anchor="middle" font-size="38" style="fill:#fff">${later ? 5 : 10}</text></g>`; }).join('')}
</svg>

<section><h2>1. ${t.s1}</h2><p>${t.p1}</p>
<svg viewBox="0 0 640 330" role="img" aria-label="${t.p1}">
 ${[10, 12, 14.4, 17.3].map((v, k) => { const x = t.dir === 'rtl' ? 560 - k * 160 : 80 + k * 160, h = v * 11; return `<g transform="translate(${x})"><rect x="-56" y="${215 - h}" width="112" height="${h}" rx="14" fill="rgba(255,127,182,${[.12, .2, .3, .44][k]})" stroke="#ff7fb6" stroke-width="2.5"/><text y="${215 - h + 42}" text-anchor="middle" font-size="36" >${v}</text><use href="#loaf" transform="translate(-40 226) scale(1.25)"/><text y="318" text-anchor="middle" font-size="29">${t.steps[k]}</text></g>`; }).join('')}
</svg></section>

<section><h2>2. ${t.s2}</h2><p>${t.p2}</p>
<div class="two">
<div><svg viewBox="0 0 280 200" role="img" aria-label="${t.a}"><g fill="rgba(143,220,255,.35)" stroke="#8fdcff" stroke-width="2">${[30, 74, 118, 162, 206, 250].map(x => `<use href="#man" x="${x}" y="164"/>`).join('')}</g><use href="#loaf" x="76" y="66"/><use href="#loaf" x="144" y="66"/><g fill="none" stroke="#ff7fb6" stroke-width="5" stroke-linecap="round"><path d="M34 124l40-24M74 124l18-16M206 124l-18-16M246 124l-40-24"/></g><path d="M140 52V10m-15 15l15-16 15 16" fill="none" stroke="#ff7fb6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>${t.a}</h3><p>${t.at}</p></div>
<div><svg viewBox="0 0 280 200" role="img" aria-label="${t.b}"><g transform="${t.dir === 'rtl' ? 'translate(280) scale(-1 1)' : ''}"><path d="M30 100c-6-18 4-28 12-30h42c8 2 18 12 12 30 14 22 12 80 4 82H26c-8-2-10-60 4-82z" fill="rgba(143,220,255,.12)" stroke="#8fdcff" stroke-width="4"/><path d="M63 172v-52M63 136c-14-2-16-10-16-16 10 0 16 6 16 16zM63 136c14-2 16-10 16-16-10 0-16 6-16 16zM63 156c-14-2-16-10-16-16 10 0 16 6 16 16zM63 156c14-2 16-10 16-16-10 0-16 6-16 16z" fill="rgba(255,154,107,.35)" stroke="#ff9a6b" stroke-width="2"/><path d="M122 128h38m-14-14l15 14-15 14" fill="none" stroke="#d8f3ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><use href="#loaf" transform="translate(180 98) scale(1.4)"/><path d="M225 84V20m-17 17l17-18 17 18" fill="none" stroke="#ff7fb6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M63 56V20m-15 15l15-16 15 16" fill="none" stroke="#ff7fb6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg><h3>${t.b}</h3><p>${t.bt}</p></div>
</div></section>

<section style="--a:var(--mint)"><h2>3. ${t.s3}</h2><p>${t.p3}</p>
<svg viewBox="0 0 640 330" role="img" aria-labelledby="res"><g transform="translate(${t.dir === 'rtl' ? 428 : 24} 120)"><use href="#note" transform="scale(1.25)"/><text x="94" y="60" text-anchor="middle" font-size="36" style="fill:#fff">100</text></g>
<path transform="${t.dir === 'rtl' ? 'translate(640) scale(-1 1)' : ''}" d="M232 168h52m-17-17l18 17-18 17" fill="none" stroke="#d8f3ff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
<g id="pile"></g><use href="#basket" transform="translate(${t.dir === 'rtl' ? 30 : 326} 214) scale(1.42)"/></svg>
<p class="res" id="res" aria-live="polite"></p>
<label for="r"><span>${t.rate}</span><output id="ro"></output></label><input id="r" type="range" min="0" max="40" step="5" value="20">
<label for="y"><span>${t.years}</span><output id="yo"></output></label><input id="y" type="range" min="0" max="10" step="1" value="5">
</section>

<section><h2>4. ${t.s4}</h2><p>${t.p4}</p>
<svg viewBox="0 0 640 330" role="img" aria-label="${t.p4}"><path d="M40 20v280h580" fill="none" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/>
<path d="M40 262h560" stroke="#8fdcff" stroke-width="7" stroke-dasharray="3 16" stroke-linecap="round"/>
<path d="${[0, 1, 2, 3, 4, 5].map(k => `${k ? 'L' : 'M'}${40 + k * 112} ${(262 - 80 * (1.3 ** k - 1)).toFixed(0)}`).join('')}" fill="none" stroke="#ff7fb6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${[0, 1, 2, 3, 4, 5].map(k => `${k ? 'L' : 'M'}${40 + k * 112} ${(262 - 80 * (1.1 ** k - 1)).toFixed(0)}`).join('')}" fill="none" stroke="#ff9a6b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
<g style="direction:${t.dir}"><text x="300" y="108" text-anchor="middle" font-size="32" style="fill:#ffa3cb">${t.hi}</text><text x="542" y="182" text-anchor="middle" font-size="32" style="fill:#ffb894">${t.lo}</text><text x="520" y="294" text-anchor="middle" font-size="29" style="fill:#a9bbd9">${t.zero}</text><text x="${40 + 130}" y="34" text-anchor="middle" font-size="29" style="fill:#a9bbd9">${t.axis}</text></g></svg></section>

<section class="lim"><h2>${t.lim}</h2><p>${t.limt}</p></section>

<section><h2>${t.q}</h2><p>${t.qt}</p><button type="button" data-a="0">${t.y}</button><button type="button" data-a="1">${t.n}</button><p class="ans" aria-live="polite"></p></section>
<small>${t.foot}</small>
</main>
<script>
var S=${JSON.stringify({ yr: t.yr, ok: t.ok, no: t.no, tpl: t.out('{l}', '{p}') })};
var r=document.getElementById('r'),y=document.getElementById('y'),pile=document.getElementById('pile');
var spots=[[338,176],[400,176],[462,176],[524,176],[369,136],[431,136],[493,136],[400,96],[462,96],[431,56]];
function draw(){var price=10*Math.pow(1+r.value/100,+y.value),loaves=100/price,h='';
 for(var i=0;i<10;i++){var f=Math.max(0,Math.min(1,loaves-i));if(!f)break;h+='<svg x="'+(spots[i][0]${t.dir === 'rtl' ? '-296' : ''})+'" y="'+spots[i][1]+'" width="'+(76*f)+'" height="48" viewBox="0 0 '+(64*f)+' 40" style="overflow:hidden"><use href="#loaf"/></svg>';}
 pile.innerHTML=h;var L=Math.round(loaves*10)/10,P=price<100?Math.round(price*10)/10:Math.round(price);
 document.getElementById('res').innerHTML=S.tpl.replace('{l}',L).replace('{p}',P);
 document.getElementById('ro').textContent=r.value+'%';document.getElementById('yo').textContent=y.value;}
r.oninput=y.oninput=draw;draw();
var bs=document.querySelectorAll('button'),ans=document.querySelector('.ans');
bs.forEach(function(b){b.onclick=function(){bs.forEach(function(x){x.className=''});var ok=b.dataset.a==='1';b.className=ok?'good':'bad';ans.textContent=ok?S.ok:S.no;}});
</script>
</body></html>
`;
for (const k of ['en', 'ar']) fs.writeFileSync(new URL(`../../docs/example/${k}/index.html`, import.meta.url), page(T[k]));
