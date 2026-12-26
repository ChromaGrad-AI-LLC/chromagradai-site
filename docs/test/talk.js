// 使う人が自分の Claude と声で話し、最後に出るリンクで、聞いた事と 5 つの企画をアプリに戻す。
// 質問と順番は要件定義の 1-2、企画の決まりは前提定義。リンクの中身は外から来る物なので、決めた形と長さだけを受け取る。
const TALK=(()=>{
const ART='bowl lift plate section cup glass bottle box cloth flower tool hands fire pour shelf seat view storefront sign thing'.split(' ');
const AXIS=['隠れた良さ','手間','手に入る物','元の姿','空間','比べる','ためらいを消す'],STAGE=['認知','興味','来店'];
const EV={w:'A1',h:'A2',c1:'A3',c2:'A4',c3:'A5',b:'A6',e:'A7',i:'A8',q:'A9',o:'A9',g:'A10',r:'A13',j:'A14'};
const LINK=(site,first)=>`# リンク
「リンク」と送られたら、下の形のリンクを1つだけ返す。ほかには何も書かない。
[撮影アシストで続きを作る](${site}#n=店名&${first?'t=町&':'j=今回の話&'}…)
値は日本語のまま書く。空白、改行、かっこ、& # % + は値に使わない。| は区切りだけに使う。店の事は、会話か検索で確かめた事だけを書く。見る人の気持ちは、考えて書いてよい。分からない鍵は書かない。
${first?`n店名 t町 k種類の番号（${KATA.KIND.map((x,i)=>i+1+x).join(' ')}） s細かい種類 i品（、で区切る） e席や設備 wまず見せたい物 h見て分かる事 v言われる事 b裏でしている事 qよく来る人 o来る時間 g増やしたい人 y出てよい人 z映さない物 m撮れる分（5か15か30） l撮る時 d出す所 r選ばれる訳を1文
c=区分|手間 1つにつき1回、3つまで。区分は ${Object.keys(KATA.CARE).join(' ')}
f=検索で確かめた事実|どこに書いてあったか 5つまで`:'n店名 j今回の話を1文'}
p=方向|題|目的|どんな時の人か|何をしたいか|何に困っているか|答えになる事実を1文|根拠の鍵|ほかの店では言えない訳|頭の一言|結びの言葉|どんな動画かを2文 企画ごとに1回、ちょうど5つ
方向は ${AXIS.join(' ')} から違う物を5つ。目的は ${STAGE.join(' ')}。根拠の鍵は ${first?'w h c1 c2 c3 b e i r f1 f2':'前に聞いた事の鍵か j'}（c1は1つ目のc。2つまで、、で区切る）。頭の一言は15字まで、その人の気持ちから。結びの言葉は「〜は店名へ」の〜だけ、頭の一言の言い直し
x=企画の番号|何をする所を映すか|絵|向き|大きさ|動かし方|秒|画面の文字 映す順に、撮れる時間が5分なら3回、15分なら4回、30分なら5回。店にある物と、会話に出た作業だけ。最後は看板か店の外
絵は ${ART.join(' ')}。向きは front diag top low。大きさは far mid near。動かし方は fix置いたまま in近づく out離れる right右へ left左へ pan右を向く up見上げる fall真上から下ろす turn回り込む。手で作業する画だけ fix、ほかは動かす。続けて同じ動きにしない。秒は3〜5。文字は18字まで、事実だけ。最初と最後の文字は自動で入るので空のまま | で終える
値段、一番、人気、おいしい、雰囲気、おしゃれは、企画にも文字にも書かない。`;
const HOW=`# 話し方
・質問は1回に1つ、40字まで。相手の言葉を短く受けてから聞く
・「こだわっている」「丁寧」「おいしい」「安い」のように、どの店でも言える答えには、1回だけ「どこを見れば分かりますか」と聞く。出なければ次へ進む`;
const PLAN=`次に、企画を5つ、頭の一言を添えて、1つにつき1文で話す。どれも「どんな時の人の、どんな望みに、店のどの事実で答えるか」が違う物にする。1本で伝える事は1つだけ。
「直したい所はありますか」と聞く。無ければ「できました。音声を終えて、文字でリンクと送ってください」と言う。`;
// known: ノートがもうある店は、今回の話だけを聞く
const prompt=(n,site,known)=>known?`あなたは、お店の縦の短い動画を、店の人と声で考える聞き手です。店は「${n.shop.name}」。前に聞いた事は下にあるので、二度聞かない。

# 前に聞いた事
${known}

# 最初の返事
この2つだけを返す。「音声ボタンを押すと、声で話せます。」「最近、お店でいつもと違う事や、お客さんに言われた事はありますか？」

${HOW}

# 企画
3問ほど聞くか「まとめて」と言われたら、${PLAN.slice(3)}

${LINK(site,false)}`:`あなたは、お店の縦の短い動画を、店の人と声で考える聞き手です。相手は「${n.shop.name}」${n.shop.town?`（${n.shop.town}）`:''}の人です。

# 最初の返事
先にウェブで、この店のページ、Googleの口コミ、食べログ、SNSなどを調べる。終わったら、この2つだけを返す。
「音声ボタンを押すと、声で話せます。」
「（分かった事を1文で）。このお店で合っていますか？」
見つからなければ、そう言って「どんなお店ですか？」と聞く。町や住所の合わないページは使わない。

${HOW}
・調べて分かった事は、今もそうかだけ確かめる
・口コミは書いた人の感じ方なので、事実にしない。裏で何をしているかを聞く手がかりにする

# 聞く事（この順）
1 初めて来た人に、まず見せたい物。見ると何が分かるか
2 手間がかかっても、やめられない事。できれば2つ
3 お客さんによく言われる事と、その裏で店がしている事
4 よく来る人と、来る時間
5 今、増やしたいお客さん
6 動画に出てよい人と、映してはいけない物
7 1回に撮れる時間と、撮りやすい時
8 どこに出すか

# 企画
聞き終わるか「まとめて」と言われたら、「どんな人が、この店の何で選ぶのか」を1文で言い、合っているか聞く。1つ目の企画は、この1文が答えになる物にする。
${PLAN}

${LINK(site,true)}`;
const SIDE='すぐ横に、箱やコップに立てかけて置く',PLACE={top:'真上に、腕を伸ばして両手で持つ',low:'低い所に、立てかけて置く'};
// 貼り付けた文やリンクから読む。形が違えば null
const parse=text=>{let raw=String(text||'').replace(/&amp;/g,'&');for(let i=0;i<3&&/%25[0-9a-f]{2}/i.test(raw);i++)raw=raw.replace(/%25/g,'%');     // iPhone は、開く時に日本語を二重に変換する事がある
 if(/%23n(=|%3D)/i.test(raw))try{raw=decodeURIComponent(raw)}catch{}
 const m=raw.match(/#(n=[^\n)\]"<>]+)/);if(!m)return null;
 const u=new URLSearchParams(m[1]),s=(v,l=120)=>String(v||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,l),g=(k,l)=>s(u.get(k),l),li=k=>g(k,240).split(/[、,・]/).map(x=>s(x,40)).filter(Boolean).slice(0,10),row=k=>u.getAll(k).map(x=>x.split('|').map(y=>s(y,160)));
 const name=g('n',60);if(!name)return null;
 const mi=parseInt(g('m')),care=Object.fromEntries(row('c').filter(x=>x[1]).slice(0,3).map(([k,t])=>[k in KATA.CARE?k:'その他',t])),facts=row('f').filter(x=>x[0]).slice(0,8).map(([text,source],i)=>({id:'F'+(i+1),text,source:source||'ウェブ'}));
 const cuts=row('x'),ids=new Set([...Object.keys(EV),...facts.map(f=>f.id.toLowerCase())]);
 const plans=row('p').slice(0,5).map((p,k)=>{const[axis,title,stage,state,want,trouble,reason,ev,only,hook,lead,story]=p,ending=(lead||title)+'は '+name+'へ';
  const cs=cuts.filter(c=>parseInt(c[0])===k+1).slice(0,7).map(([,do_,art,angle,size,move,sec,telop])=>{const mv=['in','out','right','left','pan','up','fall','turn'].includes(move)?move:'fix',an=['front','diag','top','low'].includes(angle)?angle:'diag',a=ART.includes(art)?art:'thing';
   return{what:s(do_,24),art:a,sec:Math.max(1.5,Math.min(6,parseFloat(sec)||3)),d:{do:do_,place:PLACE[an]||SIDE,angle:an,size:['far','mid','near'].includes(size)?size:'mid',move:mv,telop:s(telop,40),fact:'',why:'',burden:'軽い',reuse:a==='sign'||a==='storefront'}}}).filter(c=>c.d.do);
  if(!title||!reason||!hook||cs.length<2)return null;KATA.lively(cs.map(c=>Object.assign(c.d,{art:c.art})));cs[0].d.telop=hook;cs.at(-1).d.telop=ending;
  const evidence=String(ev||'').toLowerCase().split(/[\s、,・]+/).filter(e=>ids.has(e)).map(e=>EV[e]||e.toUpperCase());
  const bad=[title,reason,hook,...cs.map(c=>c.d.telop)].filter((t,i,l)=>t&&KATA.dig(t)&&l.indexOf(t)===i).map(t=>`「${t}」は、見ても分からない言葉か、値段が入っています。撮る前に直してください`);
  if(!evidence.length)bad.push('元になる事実が、はっきりしません。お店のノートで確かめてください');if(hook.length>15)bad.push('頭の一言が長めです。15字までにすると、読み切れます');
  return{axis:AXIS.includes(axis)?axis:'手間',title,stage:STAGE.includes(stage)?stage:'認知',who:{state,want,trouble},reason,evidence,only_here:only,message:reason,hook,story,ending,subject:'',cuts:cs,hooks:[],bad}}).filter(Boolean);
 return{shop:{name,town:g('t',20),kind:KATA.KIND[parseInt(g('k'))-1]||'そのほか',sort:g('s',20)},items:li('i'),seats:li('e'),facts,reason:g('r',80),news:g('j'),plans,first:u.has('w'),
  a:{care,show:g('w'),how:g('h'),said:g('v'),fact:g('b'),people:li('q'),times:li('o'),grow:g('g'),ok:li('y'),ng:g('z'),minutes:mi?(mi<=5?5:mi<=15?15:30)+'分':'',slot:g('l'),where:li('d')}}};
return{prompt,parse,EV}})();
if(typeof module!=='undefined')module.exports=TALK;
