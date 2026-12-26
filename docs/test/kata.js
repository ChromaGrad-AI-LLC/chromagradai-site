// AI につながらない時も、お店のノートから 5 案と企画書を組み立てる型（0 円）。
// 質問と順番は要件定義の 1-2、案の決まりは前提定義のまま。事実は、お店の人の言葉だけを入れる。
const KATA=(()=>{
// 種類ごとの線の絵: 品・作業・できあがり・材料・店の中
const KIND={'麺・丼・定食':['bowl','pour','lift','box','seat'],'焼き物・居酒屋':['plate','fire','section','box','seat'],'カフェ・パン・お菓子':['cup','pour','section','box','seat'],'花・雑貨・本':['flower','hands','thing','box','shelf'],'修理・仕立て・物づくり':['cloth','hands','thing','tool','shelf'],'美容・手入れのサービス':['tool','hands','thing','tool','seat'],'そのほか':['thing','hands','thing','box','seat']};
const CARE={'材料':'例: 鶏だけでスープを取る','下準備':'例: 前の晩から仕込む','作業のやり方':'例: 注文のたびに炭であぶる','道具':'例: 20年同じ鉄板で焼く','仕上げ':'例: 出す直前に切る','店の空間':'例: 天井まで本が並ぶ','接客':'例: 目の前で説明しながら作る','その他':'例: その日の分しか作らない'};
// 要件定義 1-2 の 8 問。k=答えの置き場、fill=押すと文が入る、one=1 つ選ぶ、many=いくつでも
const QS=[
 {q:'初めて来た人に、まず何を見せたい・試してほしいですか？',why:'動画で見せる物になります',need:'show',f:[{k:'show',t:'fill',ph:'例: 炭火チャーシュー麺',opts:'items'},{k:'how',t:'fill',label:'それは、見ると何が分かりますか？',ph:'例: 丼からはみ出す大きさ',opts:['手より大きい','中までぎっしり入っている','何種類も入っている','前と後の違いが見える']}]},
 {q:'手間がかかっても、やめられない事は何ですか？',why:'企画の芯。そのまま撮る画になります。2つ書けると、案の幅が広がります',need:'care',f:[{k:'care',t:'care'}]},
 {q:'お客さんに、よく言われる事は何ですか？',why:'お店では当たり前の事が、隠れた良さかもしれません',f:[{k:'said',t:'fill',ph:'例: 出てきた時の香りがすごい',opts:'voices'},{k:'fact',t:'fill',label:'そう言われるのは、お店で何をしているからですか？',ph:'例: 注文が入ってから火を入れる',opts:'voicefacts'}]},
 {q:'よく来るのは、どんな人ですか？ いつ来ますか？',why:'だれに向けて話すかの証拠になります',f:[{k:'people',t:'many',opts:['1人','友だち','カップル','家族','仕事の人']},{k:'times',t:'many',opts:['朝','昼','夕方','夜']}]},
 {q:'今、一番増やしたいのはどんなお客さんですか？',why:'動画の目的になります',f:[{k:'grow',t:'one',opts:['初めての人','空いている時間に来る人','その品を頼む人']}]},
 {q:'動画に出てよい人は？ 映してはいけない物は？',why:'撮る物から外します',f:[{k:'ok',t:'many',opts:['手元だけ','後ろ姿まで','声だけ','顔も出てよい']},{k:'ng',t:'fill',label:'映してはいけない物',ph:'例: タレの仕込み',opts:['お客さん','厨房の中','特にない']}]},
 {q:'1回に何分撮れますか？ 撮りやすいのはいつですか？',why:'撮る画の数を決めます',f:[{k:'minutes',t:'one',opts:['5分','15分','30分']},{k:'slot',t:'one',opts:['開店の前','お昼の後','閉店の後','仕事をしながら']}]},
 {q:'どこに出しますか？',why:'投稿文の形が変わります',f:[{k:'where',t:'many',opts:['Instagram','TikTok','YouTube','LINE','まだ決めていない']}]}];
// 段2 の「毎回 1 問」。前と同じ事は聞かない
const NEWS=['初めてのお客さんは、何に驚きますか？','最近、お客さんに言われてうれしかった事はありますか？','今週、いつもと違う事はありますか？','最近、よく聞かれる事は何ですか？','常連さんは、いつも何を頼みますか？'];
const PRICE=/[0-9０-９,，]+\s*円|[¥￥]|割引|無料|半額|お得|コスパ|安い|安さ/,CLAIM=/一番|No\.?\s*1|日本一|人気|話題|有名|行列/i,MOOD=/雰囲気|世界観|居心地|おしゃれ|オシャレ|素敵|かっこい|癒/,TASTE=/おいし|美味|うまい|絶品|最高/,VAGUE=/こだわ|素材がい|素材が良|丁寧|ていねい|心を込め/;
const bad=t=>PRICE.test(t)||CLAIM.test(t)||MOOD.test(t)||TASTE.test(t)||VAGUE.test(t);
// 要件定義 1-4: どの店でも言える答えは、1 回だけ掘る
const dig=t=>!t?'':PRICE.test(t)?'値段は変わるので、動画には出しません。見て分かる事だと、何ですか？':CLAIM.test(t)?'それは、どこを見れば分かりますか？':MOOD.test(t)?'それは、どこを見れば分かりますか？':TASTE.test(t)?'どの品の時に、どんな言葉で言われますか？ 作り方で分かる事はありますか？':VAGUE.test(t)?'ふつうの店と、どこが違いますか？':'';
const z=t=>String(t??'').trim().replace(/[。.、]+$/,''),cares=n=>Object.entries(n.a.care||{}).map(([c,t])=>[c,z(t)]).filter(x=>x[1]).slice(0,3);
// 根拠の番号（A1〜）。AI にも同じ並びで渡す
const base=(n,news)=>{const a=n.a,c=cares(n);return[['まず見せたい物',a.show],['見ると分かる事',a.how],...[0,1,2].map(i=>['こだわり（'+(c[i]?.[0]||'')+'）',c[i]?.[1]]),['お客さんにほめられる事の裏で、していること',a.fact],['席や設備',(n.seats||[]).join('、')],['品やサービス',(n.items||[]).join('、')],['よく来る人と時間',[...(a.people||[]),...(a.times||[])].join('、')],['増やしたいお客さん',a.grow],['出てよい人・映してはいけない物',[...(a.ok||[]),a.ng&&'映さない: '+a.ng].filter(Boolean).join('、')],['撮れる時間',[a.minutes,a.slot].filter(Boolean).join('、')],['この店が選ばれる訳（店が確認）',n.reason],['今回のネタ',news]].map(([q,x])=>({q,a:z(x)}))};
// 要件定義 1-3: こだわりから「選ばれる訳」の下書き。候補は 3 つまで、元の番号つき
const reasons=n=>{const it=z(n.a.show),o=[],c=cares(n);c.forEach(([k,t],i)=>o.push({text:k==='店の空間'||k==='接客'||k==='その他'?t:`${it}は、${t}`,id:'A'+(3+i)}));if(z(n.a.fact))o.splice(1,0,{text:`${it}は、${z(n.a.fact)}`,id:'A6'});if(z(n.a.how))o.push({text:`${it}は、${z(n.a.how)}`,id:'A2'});return o.filter((x,i)=>o.findIndex(y=>y.text===x.text)===i).slice(0,3)};
// 店の人の手がふさがる画だけ置いたまま。ほかは必ず動かし、同じ動きは続けない
// ponytail: 手がふさがるかは言葉で見分ける。外れたら、画面の「この画を直す」で変えられる
const HANDS=/置く|置い|返す|裏返|持ち上げ|のせる|乗せる|盛る|盛り付|注[ぐい]|切る|切っている|開け|手に取|手で|作業|焼く|焼いて|あぶる|あぶって|混ぜ|打つ|打って|縫/,NAT={sign:'in',storefront:'out',seat:'pan',view:'pan',shelf:'up',hands:0,fire:0,pour:0,lift:0};
const lively=cs=>{cs.forEach((c,i)=>{const no=[cs[i-1]?.move,cs[i+1]?.move],want=c.angle==='top'?'right':NAT[c.art]??'turn';if((!c.move||c.move==='fix')&&want&&!HANDS.test(c.do))c.move=[want,'turn','in','out'].find(x=>!no.includes(x))});cs.forEach((c,i)=>{if(i&&c.move!=='fix'&&c.move===cs[i-1].move)c.move=c.move==='in'?'up':'in'});return cs};
const make=(n,news)=>{
 const[I,W,R,M,S]=KIND[n.shop.kind]||KIND['そのほか'],it=z(n.a.show)||'一番見せたい物',name=n.shop.name,P=[];
 const c=(what,art,sec,d)=>({what,art,sec,d}),d=(do_,place,angle,size,telop,fact,why,x)=>({do:do_,place,angle,size,telop,fact:fact||'',why,move:'fix',burden:'軽い',reuse:false,...x});
 const side='すぐ横に、箱やコップに立てかけて置く',over='真上に、腕を伸ばして両手で持つ',same='同じ置き場所のまま、少し近づける';
 const sign=c('看板','sign',3,d('看板か店の名前を、まっすぐ映す','入口の前で、胸の高さに両手で持つ','front','mid','','','どの店かが分かる',{reuse:true,move:'in'}));
 const add=(ids,text,axis,stage,who,hook,lead,o)=>{if(P.some(p=>p.axis===axis))return;const ending=lead+'は '+name+'へ',cuts=[...o.cuts,sign].map(x=>({...x,d:{...x.d}}));if(P.length%2)cuts.at(-1).d.move='up';lively(cuts.map(x=>Object.assign(x.d,{art:x.art})));cuts[0].d.telop=hook;cuts.at(-1).d.telop=ending;
  P.push({axis,title:o.title,stage,who:{state:who[0],want:who[1],trouble:who[2]},reason:o.reason,evidence:ids,only_here:o.only,message:o.reason,hook,story:o.story,ending,subject:o.subject,cuts,hooks:o.hooks,bad:bad(text)?[`「${text}」は、見ても分からない言葉か、値段が入っています。お店のノートで、見て分かる形に直してください`]:[]})};
 const made=(t,w)=>c(it,I,3.5,d(`できあがった${it}を映す`,side,'diag','mid',t??it,'A1',w||'何の話だったかが分かる',{move:'turn'}));
 const fact=z(n.a.fact)||(bad(z(news))?'':z(news)),fid=z(n.a.fact)?'A6':'A14';
 if(fact)add([fid,'A1'],fact,'隠れた良さ','認知',['店の前は通るけど、入った事がない人','入る理由がほしい','外からだと、ほかの店との違いが分からない'],'まだ、知らないですよね。','まだ知らない人',{title:fact,reason:fid==='A6'?`${it}は、${fact}`:fact,only:'お客さんがほめる事の裏側を、店の人が自分で見せるから',subject:'手仕事',
  story:`「${fact}」その手元から始まります。最後に、できあがった${it}を見せて終わります。`,hooks:['見えない所で、これ。','ほめられる訳は、裏にある。','ふだんは、言わない話。','店の人には、ふつうの事。','中で、こんな事をしてます。'],
  cuts:[c('手元の作業','hands',3,d(`「${fact}」の手元だけを、そのまま映す`,side,'diag','mid','','','ほかの店と何が違うかが、手の動きで分かる')),c('同じ作業に寄る',W,3.5,d('同じ作業を、もう一度ゆっくりやる',same,'front','near',fact,fid,'文字と動きで、やっている事が伝わる')),made()]});
 cares(n).forEach(([k,t],i)=>{const id='A'+(3+i);
  if(k==='材料'||k==='道具')add([id,'A1'],t,'元の姿','興味',['物ができるまでを見るのが好きな人','何からできているのか知りたい','できあがった姿しか、見た事がない'],'始まりは、これ。','始まりから見たい日',{title:t,reason:`${it}は、${t}`,only:'できあがる前の姿は、店の人にしか見せられないから',subject:'品',
   story:`使っている${k}を、真上から見せる所から始まります。それが${it}になるまでを、順番に見せます。`,hooks:['これが、こうなります。','まだ、途中です。','何になると思います？','できる前を、見せます。','ふだんは、見えない姿。'],
   cuts:[c(`使う${k}`,k==='道具'?'tool':M,3,d(`使っている${k}を、真上から映す`,over,'top','mid','','','何だろうと思って手が止まる',{move:'right'})),c('手に取る','hands',3,d(`${k}を手に取って、ゆっくり見せる`,side,'front','near',t,id,'何を使っているかが分かる')),c('途中の作業',W,3,d('途中の作業を、手元だけ映す',side,'diag','mid','','','形が変わっていくのが見える')),((m)=>(m.d.move='fall',m))(made(`${it}になります`,'始まりと終わりがつながる'))]});
  else if(k==='店の空間')add([id],t,'空間','興味',['休みの日に、行く場所を探している人','いつもと違う所で過ごしたい','写真1枚だと、中の様子が分からない'],'扉の先、見ますか。','扉の先が気になる日',{title:t,reason:`店の中は、${t}`,only:'数えたり見上げたりできる物が、店の中にあるから',subject:'空間',
   story:'入口から始まり、店の中をゆっくり横に見せます。最後に、一番目を引く所で止まります。',hooks:['この中、こうなってます。','外からは、見えません。','入ると、まずこれ。','数えてみてください。','ふり向くと、こう。'],
   cuts:[c('入口へ','storefront',3,d('入口へ近づいて、中を見せる','入口の前で、胸の高さに両手で持つ','front','mid','','','中が見えると分かる',{move:'in'})),c('店の中',S,4,d('一番目を引く所を、端から端まで見せる','店の真ん中で、胸の高さに両手で持つ','front','far',t,id,'量や広さが分かる',{move:'pan'})),c('見上げる','shelf',3.5,d('下から上へ、ゆっくり見せる','同じ場所で、両手で持つ','low','mid','','','高さが伝わる',{move:'up'}))]});
  else add([id,'A1'],t,'手間','認知',['休みの日に、行った事のない店を探している人','ここでしか会えない物に出会いたい','どの店も同じに見えて選べない'],'ここまで、やります。','ここまでの手間',{title:t,reason:`この店では、${t}`,only:'毎日の仕事をそのまま映すので、やっていない店には撮れないから',subject:'手仕事',
   story:`いつも使う道具に近づく所から始まります。「${t}」その様子を、手元だけで見せます。`,hooks:['やめれば、楽なのに。','今日も、これから。','ここが、時間のかかる所。','見えない所の仕事。','毎日、これをやってます。'],
   cuts:[c('いつもの道具','tool',3,d('いつも使う道具を映す',side,'front','mid','','','これから何かが始まると分かる',{move:'in'})),c('手間の所',W,3.5,d(`「${t}」の所を、手元だけ映す`,side,'diag','mid',t,id,'手間のかかる所が、そのまま見える')),c('同じ作業を横から','hands',3,d('同じ作業を、横から映す','反対側に置き直す','low','near','','','作業の細かさが伝わる')),made()]})});
 const how=z(n.a.how);
 if(how)add(['A2','A1'],how,'手に入る物','興味',['初めての店で、何を頼むか決めたい人','頼んだ後に、がっかりしたくない','写真だけだと、実物が想像できない'],'何を頼むか、迷ったら。','頼む物に迷った日',{title:`${it}は、${how}`,reason:`${it}は、${how}`,only:'手と並べたり、中を見せたりして、実物のまま確かめられるから',subject:'品',
  story:`${it}を、手と並べて見せる所から始まります。どんな物が手に入るかが、見るだけで分かります。`,hooks:['頼むと、こう出てきます。','写真より、実物で。','思ってたのと、違わない。','手と、比べてください。','先に、中身を見せます。'],
  cuts:[c('手と並べる','hands',3,d(`できあがった${it}の横に、自分の手を並べて置く`,over,'top','mid','','','大きさが一目で分かる')),c(it,I,3.5,d(`できあがった${it}を、いろいろな向きから見せる`,side,'diag','mid',how,'A2','何が手に入るかが分かる',{move:'turn'})),c('見せたい所に寄る',R,3.5,d('中や仕上がりが見える所を映す',same,'front','near','','','文字が無くても、見れば分かる',{move:'in'}))]});
 const seat=z((n.seats||[]).slice(0,2).join('と'));
 if(seat)add(['A7'],seat,'ためらいを消す','来店',['店の前まで来て、入るか迷った事がある人','入る前に、中の様子を知りたい','外からだと、中の様子が分からない'],'入る前に、中を見せます。','入るのを迷った日',{title:'入ったら、こうなっている',reason:`店の中は、${seat}`,only:'入る順番どおりに、実際の店の中を見せるから',subject:'空間',
  story:'入口から、入る順番どおりに見せます。初めての人が迷う所を、入る前に見られます。',hooks:['この扉の、向こう側。','入るの、迷ってた？','中、こうなってます。','初めての人へ。','入口の先へ。'],
  cuts:[c('入口へ','storefront',3,d('入口へ近づいて、中を見せる','入口の前で、胸の高さに両手で持つ','front','mid','','','中が見えると分かる',{move:'in'})),c('店の中',S,4,d('だれもいない店の中を、端から端まで見せる','入って3歩の所で、胸の高さに両手で持つ','front','far',seat,'A7','広さと席の様子が分かる',{move:'pan'})),c('座った目の高さ','seat',3,d('お客さんが座る所や立つ所から、前を映す','お客さんの目の高さに置く','front','mid','','','自分が入った時の景色が分かる'))]});
 const its=(n.items||[]).map(z).filter(Boolean);
 if(its.length>1)add(['A8'],its.join('、'),'比べる','興味',['行く前に、何があるか見ておきたい人','自分に合う物があるか知りたい','名前だけだと、違いが分からない'],'どれにします？','どれにするか迷う日',{title:`${its.slice(0,3).join('・')}を、並べて見せる`,reason:`${its.slice(0,3).join('・')}から選べる`,only:'この店にある物を、同じ場所に並べて比べられるから',subject:'品',
  story:`${its.slice(0,3).join('、')}を、横に並べた所から始まります。1つずつ寄って、違いを見せます。`,hooks:['右から、順番に。','違い、分かりますか。','全部、うちのです。','今日は、どれの日？','並べてみました。'],
  cuts:[c('並べて見せる',I,3,d(`横に並べた${its.slice(0,3).join('と')}を、真上から映す`,over,'top','far','','','選べると一目で分かる',{move:'right'})),...its.slice(0,3).map((x,j)=>c(x,I,3,d(`${x}だけを、少し手前に出しておいて映す`,side,'diag','mid',x,'A8','それぞれの違いが見える',{move:['turn','in','fall'][j]})))]});
 // 1 つ目は、必ず「選ばれる訳」が答えになる案（段3）
 const top=P.findIndex(p=>p.evidence[0]===n.reasonId);if(top>=0){const[p]=P.splice(top,1);if(n.reason)p.reason=p.message=z(n.reason);P.unshift(p)}
 return P.slice(0,5)};
// 段4: 企画書。5 分なら 3 個に減らす
const sheet=(p,n,news,minutes)=>{const few=p.cuts.length>3&&minutes<=5,cs=(few?[p.cuts[0],p.cuts[1],p.cuts.at(-1)]:p.cuts).map(x=>({...x.d,art:x.art,sec:x.sec})),ng=z(n.a.ng),t=s=>String(s||'').replace(/[\s　#、。・]/g,'').slice(0,20),seat=z((n.seats||[]).join('、'));
 const body=make(n,news).filter(x=>x.axis!==p.axis&&!x.bad.length).slice(0,2).map(x=>x.reason+'。').join('');
 return{cuts:cs,hooks:[p.hook,...p.hooks],hook_why:'見る人の気持ちから入り、次の画がそのまま答えになるため',worries:[{worry:'中の様子が分からない',where:p.axis==='ためらいを消す'?'動画':seat?'投稿文':'店に聞く',answer:seat},{worry:'いくらくらいか',where:'店に聞く',answer:''},{worry:'いつ開いているか',where:'店に聞く',answer:''}],
  order:cs.map((_,i)=>i+1),prepare:['レンズをふく','映る所を片づける',...(ng&&ng!=='特にない'?['映さない物: '+ng]:[])],caption:{first:`${n.shop.town?n.shop.town+'の':''}${n.shop.sort||n.shop.kind}、${n.shop.name}です。`,body:body+(p.axis!=='ためらいを消す'&&seat&&!body.includes(seat)?`店の中は、${seat}。`:''),tags:[...new Set([t(n.shop.town),t(n.a.show),t(n.shop.name)])].filter(Boolean)},confirm:['値段','営業時間と定休日'],bad:p.bad}};
return{KIND:Object.keys(KIND),CARE,QS,NEWS,dig,base,reasons,make,sheet,lively}})();
if(typeof module!=='undefined')module.exports=KATA;
