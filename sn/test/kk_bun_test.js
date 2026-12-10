/* 特別支援学級版：評価の文の分類・言い換え・欄ごとの組み立てのテスト（SN v1.6〜）
   使い方：node sn/test/kk_bun_test.js
   sn/index.html から「画面に触らない処理」（TEXT-CORE と、個別の指導計画の読み取りの囲み）だけを切り出して動かす。
   文はすべて架空。実際の計画の文は入れないこと。 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const core = html.slice(html.indexOf('/* ===TEXT-CORE-START==='), html.indexOf('/* ===TEXT-CORE-END=== */'));
const kkStart = html.indexOf('   個別の指導計画（様式3-1 .xlsx）の読み取り');
const kk = html.slice(html.lastIndexOf('/* ====', kkStart), html.indexOf('</script>', kkStart));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(core + '\n' + kk + '\nthis.API = { kkPutPhrase, kkSplit, kkKind, kkPart, kkPolite, kkFix, kkSentsOf, kkCompose, kkHas, kkPending, kkResolve, kkResetPick, kkNameKey, kkMatch, kkDupTo, kkKeepSecs, kkRedoPlan, kkSubjKey, kkJoinItems, kkItemHits, kkItemTail, SUB_BY_KEY, scanMemo, lintDB, exSentences, SUBJECTS, checksOf, buildText, supCands, ITEM_SUP, ITEM_BY_ID, ENDINGS_BY, FIXED_END, fixedFor, toIkou, END_ORDER, lintText, KW, memoCue, scanMemoSegs };', ctx);
const A = ctx.API;

let ng = 0, n = 0;
const eq = (got, want, label)=>{ n++; if(got !== want){ ng++; console.log(`NG ${label}\n   got : ${got}\n   want: ${want}`); } };

/* 1. 文末を敬体に */
[
  ['名前を書くことができた。', '名前を書くことができました。'],
  ['最後まで取り組んだ', '最後まで取り組みました。'],
  ['友達と遊んだ。', '友達と遊びました。'],
  ['順番を待った。', '順番を待ちました。'],
  ['歌を歌った。', '歌を歌いました。'],
  ['係の仕事を頑張った。', '係の仕事を頑張りました。'],
  ['作品を作った。', '作品を作りました。'],
  ['楽しく体を動かしていた。', '楽しく体を動かしていました。'],
  ['手紙を書いた。', '手紙を書きました。'],
  ['教室にいた。', '教室にいました。'],
  ['発表を行った。', '発表を行いました。'],
  ['公園に行った。', '公園に行きました。'],
  ['とても楽しかった。', 'とても楽しかったです。'],
  ['やり方が分かった。', 'やり方が分かりました。'],
  ['ひらがなを覚えた。', 'ひらがなを覚えました。'],
  ['プールで泳いだ。', 'プールで泳ぎました。'],
  ['意欲的だった。', '意欲的でした。'],
  ['一人で準備ができる。', '一人で準備ができます。'],
  ['自分から話しかけるようになった。', '自分から話しかけるようになりました。'],
  ['すでに敬体で書きました。', 'すでに敬体で書きました。'],
  ['「ありがとう。」と言った。', '「ありがとう。」と言いました。'],
].forEach(([a,b])=>eq(A.kkPolite(a), b, `敬体：${a}`));

/* SN v1.10：実物の計画で見つかった形（文はすべて架空に作り直したもの） */
[
  ['紙を丸く切ることが難しく、気持ちも沈んだため、のりに変更した', 'teacher'],
  ['口を閉じるよう合図をして意識できるよう声をかけた', 'teacher'],
  ['机の上を片付けさせることで、集中をうながした', 'teacher'],
  ['話のあとに内容をたずねて、聞く意識づけをはかった', 'teacher'],
  ['教師が正しい言い方で言い直すことで修正した', 'teacher'],
  ['教師が声をかけることで、最後まで書くことができた', 'pos'],
  ['友達に声をかけた', 'act'],
  ['練習の時間を十分に確保することができた', 'teacher'],
  ['週の終わりに、集中が続かない傾向が見られる', 'issue'],
  ['気持ちを伝えることが難しく、教師の声掛けを必要とする場面が見られた', 'issue'],
  ['体のふらつきがあり、高い所の活動では苦労していた', 'issue'],
  ['手先の作業は苦手で、支援が必要な場面が多かった', 'issue'],
  ['反面、うまくいかないと返事をしなくなることがあった', 'issue'],
  ['自分で考えることが難しく、友達の言葉をそのまま言うことが多かった', 'issue'],
  ['広い場所で気が散ることはあるものの、周りを見て動くことができた', 'pos'],
].forEach(([a,b])=>eq(A.kkPart(a).kind, b, `種類（v1.10）：${a}`));
eq(A.kkPart('５まではできたが６からは誤答があった').t, '５まではできた', '読点のない「できたが」→前');
eq(A.kkPart('相手が嫌がることをしない大切さを理解できたが、毎日の生活では支援を必要とする場面が見られた').t, '相手が嫌がることをしない大切さを理解できた', '「相手が嫌がる」は課題の語にしない');
eq(A.kkPart('その都度、言葉遣いを教えてきたが、今後も指導が必要').kind, 'teacher', '教師の行動＋様子は教師の行動');
eq(A.kkPart('名前を書こうとする意識は見られるが、形を整えることは難しかった').t, '名前を書こうとする意識が見られる', '前だけ使うときは対比の「は」を「が」に');
eq(A.kkPart('善悪を判断することはできるが、行動を抑えることは難しかった').t, '善悪を判断することができる', '「ことは」も「ことが」に');
eq(A.kkPart('発音を聞かせて修正をはかっている').kind, 'teacher', '「〜をはかっている」は教師の行動');
eq(A.kkPolite('意識づけをはかった'), '意識づけをはかりました。', '敬体：をはかった');
{
  const s = A.kkSentsOf({ ev:'･ひらがなを読めるようになった。', sup:{k:'none'} }, 0, '');
  eq(s[0].text, 'ひらがなを読めるようになりました。', '行頭の半角の中黒を取る');
  const h = A.kkSentsOf({ ev:'自分で食べられる量を減らしてもらうことができた。', sup:{k:'none'} }, 0, '');
  eq(h[0].chk.join(), 'health', '食べる量は健康・家庭');
  const n1 = A.kkSentsOf({ ev:'知的学級の学習で、楽しく歌うことができた。', sup:{k:'none'} }, 0, '');
  eq(n1[0].names.join(), '知的学級', '学級の種類は要確認');
  const n2 = A.kkSentsOf({ ev:'団体種目の「東小タイフーン」に参加することができた。', sup:{k:'none'} }, 0, '');
  eq(n2[0].names.join(), '東小', '学校名入りの種目名');
}

/* 2. 種類の見分け */
[
  ['教師の話を最後まで聞き、問いに答えることができた', 'pos'],
  ['後期も支援していきたい', 'teacher'],
  ['今後も指導が必要である', 'teacher'],
  ['後期に評価を記述する', 'teacher'],
  ['個別に声をかけて取り組ませた', 'teacher'],
  ['作品を完成させた', 'act'],
  ['長い文を読むことは難しかった', 'issue'],
  ['友達の物を取ってしまうことがあった', 'issue'],
  ['友達と一緒に歌った', 'act'],
  ['ひらがなの視写', 'memo'],
].forEach(([a,b])=>eq(A.kkKind(a), b, `種類：${a}`));

/* 3. 「〜が、〜」は肯定の側 */
eq(A.kkPart('ひらがなを形よく書くことは難しかったが、手本を見ながら名前を書けるようになった').t, '手本を見ながら名前を書けるようになった', 'が、→後ろ');
eq(A.kkPart('たし算はできたが、ひき算は難しかった').t, 'たし算ができた', 'が、→前（対比の「は」は「が」に）');
eq(A.kkPart('友達が、声をかけてくれた').part, '', '主語の「が、」では切らない');

/* 4. 書き癖 */
eq(A.kkFix('本児なりに最後まで取り組んだ', '').t, '自分なりに最後まで取り組んだ', '本児なりに');
eq(A.kkFix('本児は、友達に教えてあげた', '').t, '友達に教えた', '本児は／てあげた');
eq(A.kkFix('下級生に説明してあげることができた', '').t, '下級生に説明することができた', 'してあげる');
eq(A.kkFix('友達に本を貸してあげることができた', '').kuse, true, '直しきれない「てあげる」は要確認');

/* 5. 1文ずつに分ける */
eq(A.kkSplit('・数を数えた。\n○10まで言えた。「はい。」と答えた。').map(x=>x.t).join('|'), '数を数えた。|10まで言えた。|「はい。」と答えた。', '分割');
eq(A.kkSplit('※面談で確認すること')[0].memo, true, '※はメモ');

/* 6. 要確認・既定の選択 */
const S = ev => A.kkSentsOf({ ev }, 0, '');
eq(S('給食を残さず食べることができた。')[0].on, false, '健康（食事の量）は既定で外す');
eq(S('給食を残さず食べることができた。')[0].chk.join(), 'health', '健康の印');
eq(S('ひまわり学級の友達とゲームをすることができた。')[0].chk.join(), 'name', '学級名の印');
eq(S('ひまわり学級の友達とゲームをすることができた。')[0].on, true, '学級名は既定で使う');
eq(S('友達のたろうくんと遊ぶことができた。')[0].chk.join(), 'name', '人名の印');
eq(S('交流学級で、友達と音読をすることができた。')[0].chk.join(), '', '交流学級は固有名ではない');
eq(S('お店の人に質問することができた。')[0].chk.join(), '', 'お店の人');

/* 7. 欄の組み立て */
const rec = { kk:{ blocks:[
  { sec:'ko', ev:'教師の話を最後まで聞き、問いに答えることができた。', sup:{k:'table', id:'kiku3'} },
  { sec:'ko', ev:'ひらがなを形よく書くことは難しかったが、手本を見ながら自分の名前を書けるようになった。後期も支援していきたい。', sup:{k:'item'} },
  { sec:'ko', ev:'ふりがなを付けた文章を、すらすらと読むことができた。', sup:{k:'table', id:'yomu4'} },
  { sec:'sa', ev:'具体物を使って、繰り上がりのないたし算ができた。後期も支援していきたい。', sup:{k:'table', id:'yomu1'} },
  { sec:'sa', ev:'', sup:{k:'none'} },
], pick:{} } };
const r1 = A.kkCompose(rec, 'ko', { len:150, subject:A.SUB_BY_KEY.ko });
eq(r1.text, '教師の話を最後まで聞き、問いに答えることができました。また、手本を見ながら自分の名前を書けるようになりました。ふりがなを付けた文章を、すらすらと読むことができました。', '国語の組み立て（手立ての言い回しは足さない。SN v1.25〜）');
eq(r1.n.teacher, 1, '教師の方針の文を外した数');
const r2 = A.kkCompose(rec, 'sa', { len:150, name:'児童01さん' });
eq(r2.text, '児童01さんは、具体物を使って、繰り上がりのないたし算ができました。', '呼び方');
const r3 = A.kkCompose({ kk:{ blocks:[{ sec:'sa', ev:'数を数えることができた。10までのたし算ができた。', sup:{k:'table', id:'yomu1'} }], pick:{} } }, 'sa', { len:150 });
eq(r3.text, '数を数えることができました。10までのたし算ができました。', '文末を整えるだけ（手立ての言い回しは足さない）');
const r4 = A.kkCompose(rec, 'ko', { len:60 });
eq(r4.sents.filter(s=>s.use).length, 3, '字数を超えても外さない（SN v1.25〜）');
eq(r4.sents.some(s=>s.cut), false, '字数で外した文はない');
eq(r4.n.cut, 0, 'n.cut');
const recP = JSON.parse(JSON.stringify(rec)); recP.kk.pick = { '1.1': 1 };
eq(A.kkCompose(recP, 'ko', { len:500 }).text.includes('後期も支援していきたい'), true, '担任が選んだ文は入る（言い換えはしない）');
const r5 = A.kkCompose({ kk:{ blocks:[{ sec:'sh', ev:'町たんけんで、お店の人に質問することができた。', sup:{k:'table', id:'yomu1'} }], pick:{} } }, 'sh', { len:150 });
eq(r5.text, '町たんけんで、お店の人に質問することができました。', '場面の文もそのまま（手立ては入れない）');
eq(A.kkCompose(rec, 'ko', { len:150, closer:true, subject:A.SUB_BY_KEY.ko, seed:0 }).closer, '', '結びの一文は足さない（SN v1.25〜）');
eq(A.kkPutPhrase('ふりがなを付けると、', '町たんけんで、質問した。'), '町たんけんで、ふりがなを付けると、質問した。', 'kkPutPhrase（残している関数）');
eq(A.kkHas(rec, 'sa'), true, 'kkHas');
eq(A.kkHas(rec, 'on'), false, 'kkHas（計画にない欄）');

/* 8. 要確認の文（SN v1.7〜） */
const recC = { kk:{ blocks:[
  { sec:'ko', ev:'さくら学級で、友達と音読することができた。給食を残さず食べることができた。進んで手を挙げた。', sup:{k:'none'} },
  { sec:'sa', ev:'数を数えることができた。', sup:{k:'none'} },
], pick:{} } };
const c1 = A.kkCompose(recC, 'ko', { len:150 });
eq(A.kkPending(c1).map(s=>s.key).join(), '0.0,0.1', '要確認が残っている文（固有の名前・健康）');
eq(c1.n.pend, 2, 'n.pend');
eq(c1.sents.find(s=>s.key==='0.1').use, false, '健康の文は既定で使わない');
recC.kk.pick['0.0'] = 0;
eq(A.kkPending(A.kkCompose(recC, 'ko', { len:150 })).length, 1, '担任が決めた文は要確認から外れる');
eq(A.kkCompose(recC, 'ko', { len:150 }).text.includes('さくら学級'), false, '外した文は入らない');
eq(A.kkResolve(recC, 'ko', { len:150 }), 1, 'OKで残りを確定した数');
eq(recC.kk.pick['0.1'], 0, '確定はいまの選び方のまま（健康の文は使わない）');
eq(A.kkPending(A.kkCompose(recC, 'ko', { len:150 })).length, 0, '確定後は要確認なし');
eq(A.kkResolve(recC, 'sa', { len:150 }), 0, '要確認のない欄は何もしない');
recC.kk.pick['1.0'] = 0;
A.kkResetPick(recC, 'ko');
eq(Object.keys(recC.kk.pick).join(), '1.0', 'おすすめに戻すのは、その欄の文だけ');

/* 7. 計画と児童の照合（SN v1.9〜）。氏名はすべて架空 */
eq(A.kkNameKey('髙橋　一郎さん'), '高橋一郎', '照合の名前：敬称・空白・異体字');
{
  const stu = [ { id:'a', no:'1', name:'青木 一郎さん' }, { id:'b', no:'2', name:'花子さん' }, { id:'c', no:'3', name:'' } ];
  const plans = [
    { name:'青木　一郎', noFromFile:'' },      // 氏名が一致
    { name:'山田 花子', noFromFile:'' },       // 名だけ一致
    { name:'', noFromFile:'3' },               // 番号
    { name:'架空 太郎', noFromFile:'' },       // 見つからない
    { name:'青木一郎', noFromFile:'' },        // 同じ児童がもう1つ
  ];
  const m = A.kkMatch(plans, stu, null);
  eq(m.assign.map(a=>a.to + '/' + a.how + (a.check?'!':'')).join(' '), 'rec:a/name rec:b/part! rec:c/no new/ rec:a/name', '名簿なしの照合');
  eq([...A.kkDupTo(m.assign)].join(), 'rec:a', '同じ児童に2つの計画');
  const ros = [ { no:'1', name:'青木 一郎' }, { no:'4', name:'架空 太郎' }, { no:'5', name:'架空 次郎' } ];
  const m2 = A.kkMatch([ { name:'架空 太郎', noFromFile:'' }, { name:'', noFromFile:'5' }, { name:'', noFromFile:'3' }, { name:'別の 名前', noFromFile:'' } ], stu, ros);
  eq(m2.assign.map(a=>a.to + '/' + a.how + (a.check?'!':'')).join(' '), 'ros:1/name ros:2/no new/! new/!', '名簿ありの照合（名簿にない番号は使わない）');
  eq(m2.targets.filter(t=>t.src === 'ros').map(t=>t.no).join(), '4,5', '名簿の児童のうち学級にいない人だけが行き先に増える');
  /* 学年ごとに番号が振られた名簿（特別支援学級）：番号が重なっても別の児童として扱い、番号は同じ学年とだけ合わせる */
  const ros3 = [ { no:'1', name:'架空 一子', year:1 }, { no:'2', name:'架空 二郎', year:1 }, { no:'2', name:'架空 三太', year:4 }, { no:'2', name:'架空 四季', year:5 } ];
  const m3 = A.kkMatch([ { name:'架空 三太', noFromFile:'', grade:4 }, { name:'架空 四季', noFromFile:'', grade:5 }, { name:'', noFromFile:'2', grade:1 }, { name:'', noFromFile:'1', grade:0 } ], [], ros3);
  eq(m3.assign.map(a=>a.to + '/' + a.how).join(' '), 'ros:2/name ros:3/name ros:1/no ros:0/no', '学年ごとの番号の名簿：氏名で別の児童に・番号は同じ学年と');
  eq(new Set(m3.targets.map(t=>t.to)).size, 4, '番号が重なっても行き先は別');
  /* 同じ番号で始まるファイル名が2つ以上あるときは、その番号を出席番号として使わない */
  const m4 = A.kkMatch([ { name:'', noFromFile:'2', grade:1 }, { name:'', noFromFile:'2', grade:1 } ], [], ros3);
  eq(m4.assign.map(a=>a.to + '/' + a.how).join(' '), 'new/ new/', 'ファイル名の番号が重なるときは使わない');
}
{
  /* 読み込み直し：手直し・OKの欄は残し、ほかは作り直す。評価がなくなった欄は消す */
  const sec = (o)=>Object.assign({ sel:[], out:'', okOut:'', hand:false }, o);
  const rec = { active:['ko','sa','on','gy','gk'], kk:{ blocks:[] }, secs:{
    ko: sec({ out:'前の国語' }), sa: sec({ out:'手で直した算数', hand:true }), on: sec({ out:'OKの音楽', okOut:'OKの音楽' }),
    zu: sec({}), gy: sec({ out:'項目の文', sel:[['x','a']] }), gk: sec({}), ta: sec({ out:'前の体育' }) } };
  rec.active.push('ta');
  eq(A.kkKeepSecs(rec).join(), 'sa,on', '残す欄（手直し・OK）');
  const kk = { blocks:[ { sec:'ko', ev:'新しい国語。' }, { sec:'sa', ev:'新しい算数。' }, { sec:'zu', ev:'新しい図工。' } ], pick:{} };
  const r = A.kkRedoPlan(rec, kk, (rc, k)=>'新:' + k);
  eq([rec.secs.ko.out, rec.secs.sa.out, rec.secs.on.out, rec.secs.zu.out, rec.secs.gy.out, rec.secs.ta.out].join('|'),
     '新:ko|手で直した算数|OKの音楽|新:zu|項目の文|', '読み込み直しの下書き');
  eq(r.drafted + '/' + r.kept.join(), '2/sa,on', '作った欄と残した欄');
  eq(rec.active.join(), 'ko,sa,on,zu,gy,gk', '使う欄（計画の欄＋作業のある欄）');
  /* はじめての取り込み：文章がある欄はそのまま */
  const rec2 = { active:['ko'], secs:{ ko: sec({ out:'先に書いた文' }), sa: sec({}), gy: sec({}), gk: sec({}) } };
  A.kkRedoPlan(rec2, { blocks:[ { sec:'ko', ev:'国語。' }, { sec:'sa', ev:'算数。' } ], pick:{} }, (rc, k)=>'新:' + k);
  eq(rec2.secs.ko.out + '|' + rec2.secs.sa.out, '先に書いた文|新:sa', 'はじめての取り込みは、文章のある欄を残す');
}

{
  /* SN v1.12：項目を足した欄の読み込み直し。選んだ項目はそのままで、計画の文章を作り直す */
  const sec = (o)=>Object.assign({ sel:[], out:'', okOut:'', hand:false }, o);
  const rec = { active:['ko','sa','gy','gk'], kk:{ blocks:[ { sec:'ko', ev:'前の国語。' }, { sec:'sa', ev:'前の算数。' } ] }, secs:{
    ko: sec({ out:'前の国語＋項目', sel:[['x','a']] }),
    sa: sec({ out:'OKの算数＋項目', okOut:'OKの算数＋項目', sel:[['x','a']] }),
    gy: sec({ out:'項目だけ', sel:[['x','a']] }), gk: sec({}) } };
  eq(A.kkKeepSecs(rec).join(), 'sa', '残す欄（項目を足した欄のOKも数える）');
  A.kkRedoPlan(rec, { blocks:[ { sec:'ko', ev:'新しい国語。' } ], pick:{} }, (rc, k)=>'新:' + k);
  eq([rec.secs.ko.out, rec.secs.sa.out, rec.secs.gy.out].join('|'), '新:ko|OKの算数＋項目|項目だけ', '項目を足した欄の読み込み直し');
  eq(rec.secs.ko.sel.length, 1, '読み込み直しで選んだ項目は消さない');
}
/* SN v1.12：計画の文章と項目の文章のつなぎ */
[
  ['計画の文です。', '項目の文です。', '計画の文です。また、項目の文です。'],
  ['計画の文です。また、二つ目です。', '項目の文です。', '計画の文です。また、二つ目です。項目の文です。'],
  ['計画の文です。', 'また、項目の文です。', '計画の文です。また、項目の文です。'],
  ['計画の文です。', '項目の文です。また、次です。', '計画の文です。項目の文です。また、次です。'],
  ['', '〇〇さんは、項目の文です。', '〇〇さんは、項目の文です。'],
  ['計画の文です。', '', '計画の文です。'],
].forEach(([a,b,c])=>eq(A.kkJoinItems(a, b), c, `つなぎ：${a}＋${b}`));

/* 外国語・外国語活動の振り分け（SN v1.11〜） */
[
  ['外国語', 6, 'gg'], ['外国語', 5, 'gg'], ['外国語', 4, 'ga'], ['外国語', 0, 'gg'],
  ['外国語活動', 3, 'ga'], ['外国語活動', 5, 'gg'], ['外国語活動', 0, 'ga'],
].forEach(([nm, g, want])=>eq(A.kkSubjKey(nm, g).key, want, `欄の振り分け：${nm}（${g}年）`));
eq(!!A.SUB_BY_KEY.gg && A.SUB_BY_KEY.gg.name, '外国語', '外国語の欄がある');
/* 交流及び共同学習の書き方の違い（SN v1.15〜） */
['交流及び共同学習','交流および共同学習','交流\nおよび\n共同学習','（交流学級）'].forEach(nm=>eq(A.kkSubjKey(nm, 2).key, 'prev', `欄の振り分け：${nm.replace(/\n/g,'⏎')}→直前の教科`));

/* 計画の文に同じ内容がありそうな項目（SN v1.13〜）。use の文だけ・2文字以上の語だけで見る */
{
  const S = (text, use)=>({ text, src: text, use });
  const ids = (sents, k)=>[...A.kkItemHits(sents, A.SUB_BY_KEY[k]).keys()].sort().join(',');
  eq(ids([S('たし算の計算ができました。', true)], 'sa'), 'sa3', '計画の文にあり：算数のたし算');
  eq(ids([S('たし算の計算ができました。', false)], 'sa'), '', '計画の文にあり：使わない文は見ない');
  eq(ids([S('自分の名前を書くことができました。', true), S('友達の話を最後まで聞くことができました。', true)], 'ko').split(',').includes('ko9'), true, '計画の文にあり：名前を書く');
  eq(ids([S('友達の話を最後まで聞くことができました。', true)], 'ko').split(',').includes('ko2'), true, '計画の文にあり：話を聞く');
  eq(ids([S('楽しく過ごしました。', true)], 'sa'), '', '計画の文にあり：当たらない文');
  eq(A.kkItemHits([S('たし算ができました。', true)], null).size, 0, '計画の文にあり：欄がないとき');
  eq(ids([S('好きな食べ物を英語で伝えることができました。', true)], 'gg'), 'gg2', '計画の文にあり：項目の文の終わり（英語で伝え）');
  eq(A.kkItemTail('教師や友達の話を最後まで聞く'), '最後まで聞', '項目の文の終わり');
  eq(A.kkItemTail('整理整頓や掃除をする'), '', '項目の文の終わり：短いときは使わない');
}

/* 項目の追加（SN v1.14〜）。個別の指導計画10人分から足した項目に印が付くか（文はすべて架空） */
{
  const S = (text)=>({ text, src: text, use: true });
  const has = (text, k, id)=>[...A.kkItemHits([S(text)], A.SUB_BY_KEY[k]).keys()].includes(id);
  [
    ['漢字を覚えて書くことができました。', 'ko', 'ko20'],
    ['ひらがなを読めるようになりました。', 'ko', 'ko17'],
    ['正しい持ち方で鉛筆を持って書けるようになりました。', 'ko', 'ko18'],
    ['九九を使ってかけ算ができました。', 'sa', 'sa14'],
    ['〇時、〇時半の時刻を読めるようになりました。', 'sa', 'sa7'],
    ['リコーダーの指づかいに気を付けて練習しました。', 'on', 'on9'],
    ['サーキット運動で３分間走り続けることができました。', 'ta', 'ta11'],
    ['よい言葉を選択肢から選ぶ学習で、ぽかぽか言葉を選べました。', 'do', 'do10'],
    ['畑で野菜の収穫に取り組みました。', 'se', 'se11'],
    ['日直の仕事に喜んで取り組みました。', 'tk', 'tk8'],
    ['課題の解決に向けて、友達と取り組みました。', 'so', 'so8'],
    ['教師や友達と一緒にキャッチボールをして遊びました。', 'ji', 'ji7'],
    // 交流学級・集団での学習（各教科に同じ4項目）
    ['全体指示を聞いて、活動することができました。', 'sa', 'sa18'],
    ['周りの児童の動きを参考にして活動しました。', 'zu', 'zu15'],
    ['交流学級で、大勢の友達との活動を楽しみました。', 'on', 'on16'],
    ['困っていることを教師に伝えようとしました。', 'gg', 'gg13'],
  ].forEach(([t, k, id])=>eq(has(t, k, id), true, `項目の追加（v1.14）：${id} ← ${t}`));
  // まちがって印が付かないこと
  eq(has('音に合わせて正しく歌うことができました。', 'on', 'on15'), false, '項目の追加（v1.14）：「音に合わせて」は「友達の動きを見てまねる」に当てない');
  eq(A.lintDB().join(' / '), '', '文例データの点検（ID の重複・KW の登録・act の文末）');
}

/* メモ読み取り：交流学級・集団での学習の項目は、文に教科名があるときだけ候補にする（SN v1.14〜） */
{
  const kou = (memo)=>A.scanMemo(memo, ['ko','sa','on','zu','ta','do']).filter(h=>h.cat === '交流学級・集団での学習').map(h=>h.id).sort().join(',');
  eq(kou('大勢の友達と一緒に活動を楽しんだ。'), '', 'メモ：教科名がないと交流の項目は候補にしない');
  eq(kou('音楽では、大勢の友達と一緒に活動を楽しんだ。'), 'on16', 'メモ：教科名がある欄の交流の項目だけ候補にする');
  eq(kou('図工の時間に、友達の動きを見てまねた。'), 'zu15', 'メモ：図工（略した名前）でも見分ける');
}

/* 項目の追加（SN v1.16〜）。過去の個別の指導計画（Word）の文から足した項目・語に印が付くか（文はすべて架空） */
{
  const S = (text)=>({ text, src: text, use: true });
  const has = (text, k, id)=>[...A.kkItemHits([S(text)], A.SUB_BY_KEY[k]).keys()].includes(id);
  [
    ['小さい「っ」の入った言葉で、促音を正しく書けるようになりました。', 'ko', 'ko25'],
    ['黒板の字をノートに書き写すことができました。', 'ko', 'ko26'],
    ['物語の登場人物の気持ちを考えました。', 'ko', 'ko27'],
    ['絵柄を見ながらパズルを完成させました。', 'sa', 'sa22'],
    ['カレンダーで今日の日付を確かめました。', 'sa', 'sa23'],
    ['10の合成分解を覚えました。', 'sa', 'sa11'],
    ['赤や青など、色の区別ができるようになりました。', 'sa', 'sa16'],
    ['わらべうたに合わせて手を動かしました。', 'on', 'on18'],
    ['彫刻刀を正しく使うことができました。', 'zu', 'zu18'],
    ['紙の輪を動物の足に見立てて作品にしました。', 'zu', 'zu19'],
    ['長縄で連続して跳ぶことができました。', 'ta', 'ta20'],
    ['プールで顔を水につけることができました。', 'ta', 'ta21'],
    ['笛の合図で素早く整列できました。', 'ta', 'ta22'],
    ['校外学習では、約束を守って見学しました。', 'se', 'se22'],
    ['学校探検で、いろいろな部屋を見つけました。', 'sk', 'sk19'],
    ['話の大まかな内容をつかむことができました。', 'do', 'do21'],
    ['自分の考えをワークシートに書きました。', 'do', 'do22'],
    ['朝の会で、みんなに呼びかけることができました。', 'tk', 'tk13'],
    ['献立係として毎日の献立を伝えました。', 'tk', 'tk2'],
    ['片足立ちでバランスをとることができました。', 'ji', 'ji21'],
    ['聞こえなかったときに「もう一回」と伝えられました。', 'ji', 'ji20'],
    ['下級生に優しく声をかけていました。', 'se', 'se18'],
    ['大切なところに線を引いてノートにまとめました。', 'sh', 'sh10'],
    ['実験の結果をノートに記録しました。', 'ri', 'ri10'],
    ['タブレットを使って調べました。', 'so', 'so10'],
    ['交流学級で、友達の様子を手掛かりにして参加しました。', 'on', 'on15'],
    ['交流学級で、集団の一員として参加しました。', 'ta', 'ta18'],
  ].forEach(([t, k, id])=>eq(has(t, k, id), true, `項目の追加（v1.16）：${id} ← ${t}`));
  // 全角・半角の違いは無視して見分ける
  eq(has('ＡＬＴの先生とやり取りをしました。', 'ga', 'ga5'), true, '項目の印：全角の「ＡＬＴ」でも当たる');
  // まちがって印が付かないこと
  eq(has('挿絵を手掛かりに考えました。', 'do', 'do18'), false, '項目の追加（v1.16）：「挿絵を手掛かりに」は「友達の動きを見てまねる」に当てない');
  eq(has('学習発表会に向けて練習しました。', 'tk', 'tk13'), false, '項目の追加（v1.16）：「学習発表会」は「みんなの前で呼びかける」に当てない');
}

/* 文例の整理（SN v1.27）：生活の欄の項目を行動のようす・生活単元へ移した。音楽の項目を直した */
{
  const S = (text)=>({ text, src: text, use: true });
  const has = (text, k, id)=>[...A.kkItemHits([S(text)], A.SUB_BY_KEY[k]).keys()].includes(id);
  const ids = k=>A.SUB_BY_KEY[k].groups.filter(g=>g.cat!=='学習への取り組み').flatMap(g=>g.items.map(i=>i.id)).join(',');
  eq(ids('sk'), 'sk19,sk10,sk11,sk12,sk20,sk14,sk15,sk16,sk17', 'v1.27：生活の欄は学習の内容と交流学級の項目だけ（v1.35 の学習への取り組みを除く）');
  eq(has('一日の予定が分かって行動できました。', 'gy', 'gy10'), true, 'v1.27：予定 → 行動のようす gy10');
  eq(has('あいさつをしてやり取りをしました。', 'gy', 'gy11'), true, 'v1.27：あいさつ → 行動のようす gy11');
  eq(has('みんなのものを大切に使いました。', 'gy', 'gy12'), true, 'v1.27：みんなのもの → 行動のようす gy12');
  eq(has('信号を見て横断歩道を渡りました。', 'se', 'se19'), true, 'v1.27：交通 → 生活単元 se19');
  eq(has('お手伝いをしました。', 'se', 'se20'), true, 'v1.27：手伝い → 生活単元 se20');
  eq(has('はさみの使い方が分かりました。', 'se', 'se21'), true, 'v1.27：道具 → 生活単元 se21');
  eq(ids('on').includes('on19'), false, 'v1.27：音楽「発表会に向けて練習する」を除いた');
  const on = id=>A.SUB_BY_KEY.on.groups.flatMap(g=>g.items).find(i=>i.id===id);
  eq(on('on11').act.includes('教科書の歌'), true, 'v1.27：音楽 on11 は教科書の歌');
  eq(on('on12').act.includes('体を使って楽しく表現'), false, 'v1.27：音楽 on12 は体育の表現運動と重ならない文');
  eq(has('曲の強弱を感じ取って手拍子をしました。', 'on', 'on12'), true, 'v1.27：強弱・手拍子 → on12');
}

/* 文例の整理（SN v1.28）：体育・道徳・生活単元・行動のようす・家庭 */
{
  const S = (text)=>({ text, src: text, use: true });
  const has = (text, k, id)=>[...A.kkItemHits([S(text)], A.SUB_BY_KEY[k]).keys()].includes(id);
  const ids = k=>A.SUB_BY_KEY[k].groups.flatMap(g=>g.items.map(it=>it.id));
  const item = (k, id)=>A.SUB_BY_KEY[k].groups.flatMap(g=>g.items).find(it=>it.id===id);
  eq(ids('ta').includes('ta10'), false, 'v1.28：体育「運動会の踊りや団体種目」を除いた');
  eq(item('ta','ta11').txt, '休まずに運動を続ける', 'v1.28：体育 ta11 の表記');
  eq(/決められた時間/.test(item('ta','ta11').act), false, 'v1.28：体育 ta11 に「決められた時間」がない');
  eq(has('持久走で休まずに走り続けました。', 'ta', 'ta11'), true, 'v1.28：持久走 → ta11');
  // 道徳：すべて inner を持ち、「できました」「姿が見られました」で終わらない
  let bad = 0, cnt = 0;
  A.SUB_BY_KEY.do.groups.forEach(g=>g.items.forEach(it=>{
    if(it.fixed) return;   // SN v1.41：しろさんの段階別の文例（fixed）は下で別に確かめる
    if(!it.inner || it.inner.length < 2) { bad++; return; }
    ['solo','verbal','together'].forEach(lvl=>[0,1,2,3].forEach(seed=>{
      cnt++;
      const t = A.buildText([{ it, lvl }], { subject:A.SUB_BY_KEY.do, variant:true, regenSeed:seed, name:'', scene:'' }).text;
      if(/できました|姿が見られました|ています。|ようになりました/.test(t) || !/(気付きました|高まってきました|高まりました)。$/.test(t)) bad++;
    }));
  }));
  eq(bad, 0, `v1.28：道徳の文は心の変化で終わる（${cnt}通り）`);
  const d1 = item('do','do1');
  const t2 = A.buildText([{ it:d1, lvl:'solo' }, { it:item('do','do2'), lvl:'solo' }], { subject:A.SUB_BY_KEY.do, join:true, variant:false, name:'', scene:'' }).text;
  eq(t2, 'あいさつや返事をすると、お互いに気持ちよく過ごせることに気付きました。きまりを守ると、みんなが安心して過ごせることに気付きました。', 'v1.28：道徳は2項目を1文にまとめない');
  eq(A.exSentences(d1).verbal, '言葉かけを受けて、あいさつや返事をすると、お互いに気持ちよく過ごせることに気付きました。', 'v1.28：道徳の文例を見る');
  eq(has('役割演技で登場人物を演じました。', 'do', 'do18'), true, 'v1.28：役割演技 → do18');
  // 生活単元
  eq(item('se','se1').txt + '|' + item('se','se1').act, 'めあてを知って活動に参加する|活動のめあてを知って参加する', 'v1.28：生活単元「めあて」');
  // 行動のようす
  ['gy13','gy14','gy15','gy16','gy17'].forEach(id=>eq(ids('gy').includes(id), true, 'v1.28：行動のようすに ' + id));
  eq(has('朝のあいさつや返事をしました。', 'gy', 'gy13'), true, 'v1.28：あいさつ → gy13');
  eq(has('手洗いやうがいを忘れずにしました。', 'gy', 'gy14'), true, 'v1.28：健康 → gy14');
  eq(has('休み時間に外で遊びました。', 'gy', 'gy15'), true, 'v1.28：体力 → gy15');
  eq(has('あきらめずに取り組みました。', 'gy', 'gy16'), true, 'v1.28：粘り強さ → gy16');
  eq(has('誰にでも公平に接しました。', 'gy', 'gy17'), true, 'v1.28：公平 → gy17');
  // 家庭
  eq(A.SUB_BY_KEY.kt.groups.map(g=>g.cat).includes('家庭生活'), true, 'v1.28：家庭に「家庭生活」');
  eq(A.exSentences(item('kt','kt9')).solo, '家族とのふれあいや団らんの大切さに気付くことができました。', 'v1.28：家庭生活の文例');
  eq(A.lintDB().length, 0, 'v1.28：lintDB 指摘なし');
  // 道徳には作業の支援の言い回しを付けない
  let odd = 0;
  const dos = A.SUB_BY_KEY.do.groups.flatMap(g=>g.items);
  ['verbal','together'].forEach(lvl=>[0,1,2,3,4,5].forEach(seed=>{
    const list = dos.slice(0, 5).map(it=>({ it, lvl }));
    const t = A.buildText(list, { subject:A.SUB_BY_KEY.do, variant:true, regenSeed:seed, name:'', scene:'' }).text;
    if(/手順|手を添え|同じ動き|見本を示/.test(t)) odd++;
  }));
  eq(odd, 0, 'v1.28：道徳に「手順を伝えると」などが付かない');
}

/* セルの中の折り返しの改行をつなぐ（SN v1.15〜。文はすべて架空） */
{
  const sp = ev => A.kkSplit(ev).map(x=>x.t).join('|');
  eq(sp('・先生の話を最後まで聞くこ\nとができた。\n・計算カードを使っ\nて練習した。'), '先生の話を最後まで聞くことができた。|計算カードを使って練習した。', '折り返し：文の途中の改行はつなぐ');
  eq(sp('ひらがなを読むことができた。\n絵本を楽しんで読んだ。'), 'ひらがなを読むことができた。|絵本を楽しんで読んだ。', '折り返し：「。」のあとの改行ではつながない');
  eq(sp('・係の仕事をした\n・発表をした'), '係の仕事をした|発表をした', '折り返し：次の行が「・」で始まればつながない');
  eq(sp('①数を数えることができ\nた。\n②形を見分けた。'), '数を数えることができた。|形を見分けた。', '折り返し：丸数字の行');
  eq(sp('前の段落\n\n次の段落'), '前の段落|次の段落', '折り返し：空の行をはさむときはつながない');
  eq(A.kkPart(A.kkSplit('・話を聞く意識が低く、内容を理解できてい\nないことが多かった。')[0].t).kind, 'issue', '折り返し：つないだ文で種類を見分ける');
}

/* 文例を見る（SN v1.19）：すべての項目の3段階の文例が、通知表に載る形になっているか */
{
  let bad = 0, cnt = 0;
  const ex1 = A.exSentences(A.SUB_BY_KEY.ko.groups[0].items[0]);
  eq(ex1.solo, '名前を呼ばれて返事をすることができました。', '文例：一人で');
  eq(ex1.verbal, '言葉かけを受けて、名前を呼ばれて返事をすることができました。', '文例：言葉かけ');
  eq(ex1.together, '教師と一緒に、名前を呼ばれて返事をすることができました。', '文例：一緒に');
  A.SUBJECTS.forEach(sb=>sb.groups.forEach(g=>g.items.forEach(it=>{
    const ex = A.exSentences(it);
    ['solo','verbal','together'].forEach(l=>{
      cnt++;
      const t = ex[l];
      if(!t || /undefined|。。|、、/.test(t) || !(it.fixed ? /(ました|ます)。$/ : /ました。$/).test(t)) bad++;   // しろさんの文例（fixed）は「〜ています。」もそのまま（SN v1.36）
    });
  })));
  eq(bad, 0, `文例：全項目の文（${cnt}文）に undefined・「。。」がなく「ました。」で終わる（fixed は「ます。」も可）`);
}

/* 確かめてほしい語（SN v1.22）：「委員会」の文は使うまま、要確認の印 */
{
  const a = A.kkSentsOf({ ev:'放送委員会の仕事に進んで取り組んだ。給食を残さず食べた。音読を楽しんだ。', sup:{k:'none'} }, 0, '');
  eq(a[0].chk.includes('word') + '|' + a[0].on + '|' + a[0].words.join(','), 'true|true|委員会', '確かめる語：委員会→要確認・使うまま');
  eq(a[2].chk.includes('word'), false, '確かめる語：ない文には付かない');
  eq(A.checksOf('図書委員会では、本の整理をしました。').length, 1, 'checksOf：委員会');
  eq(A.checksOf('交流学級で発表しました。').length, 0, 'checksOf：なし');
}

/* 結びの一文は付けない（SN v1.26〜）：closer:true を渡しても、どの欄でも「育っています」などの文が付かない */
{
  let bad = 0, cnt = 0;
  A.SUBJECTS.forEach(sub=>{
    const it = sub.groups[0].items[0];
    ['solo','verbal','together'].forEach(lvl=>{
      [0,1,2,3].forEach(seed=>{
        cnt++;
        const r = A.buildText([{ it, lvl }], { closer:true, subject:sub, variant:true, regenSeed:seed, name:'', scene:'' });
        if((sub.closers||[]).some(c=>r.text.includes(c)) || r.text.includes('育っています')) bad++;
      });
    });
  });
  eq(bad, 0, `結びの一文は付かない（${cnt}通り）`);
}


/* 項目ごとの手立て（SN v1.33） */
{
  eq(A.lintDB().filter(x=>/手立て/.test(x)).join('\n'), '', '手立ての候補：lintDB の指摘なし');
  const all = A.SUBJECTS.flatMap(s=>s.groups.flatMap(g=>g.items.map(it=>({ it, sub:s }))));
  eq(all.filter(x=>!x.it.fixed && !A.ITEM_SUP[x.it.id]).length, 0, '手立ての候補：全項目にある（fixed の項目を除く）');
  eq(A.supCands('ko7','solo').length, 0, 'supCands：一人では候補なし');
  eq(A.supCands('ko7','verbal').includes('ふりがなを付けると、'), true, 'supCands：言葉かけ');
  eq(A.supCands('ko7','together').includes('ふりがなを付けると、'), false, 'supCands：一緒にには言葉かけの候補を出さない');
  eq(A.supCands('ta13','together').includes('教師が間に入ってつなぐと、'), true, 'supCands：b はどちらにも');
  /* 全項目×全候補×（呼び方あり／なし）×（1文目／2文目）で、文が壊れない */
  let bad = 0, cnt = 0; const badList = [];
  const other = it => ({ it: it.sub.groups[0].items.find(x=>x.id !== it.it.id), lvl:'solo', sup:'' });
  all.forEach(x=>['verbal','together'].forEach(lvl=>A.supCands(x.it.id, lvl).forEach(p=>{
    [['', ''], ['太郎さん', '']].concat(x.sub.scene ? [['太郎さん','買い物'], ['','買い物']] : []).forEach(([name, scene])=>{
      [true, false].forEach(first=>{
        cnt++;
        const me = { it:x.it, lvl, sup:p };
        const list = first ? [me] : [other(x), me];
        const t = A.buildText(list, { name, scene, subject:x.sub, variant:true, regenSeed:cnt % 4, join:true }).text;
        const lead = (x.it.fixed || x.it.inner) ? '' : (A.ITEM_BY_ID[x.it.id].lead || '');   // 小見出しの書き出し（SN v1.43）
        const ok = !/undefined|、、|。。|、。/.test(t) && /。$/.test(t) && t.split(p).length === 2
          && !/(言葉かけを受けて|教師と一緒に、)/.test(t.split('。').find(z=>z.includes(p.slice(0,-1))) .replace(p,''))
          && (!first || !name || t.startsWith((scene ? '「' + scene + '」の学習で、' : '') + lead + p + name + 'は、'))
          && (!first || name || t.startsWith(scene ? '「' + scene + '」の学習では、' + lead + p : lead + p));
        if(!ok){ bad++; if(badList.length < 5) badList.push(t); }
      });
    });
  })));
  eq(bad, 0, `手立て：全項目・全候補で文が壊れない（${cnt}通り）` + (badList.length ? '\n   ' + badList.join('\n   ') : ''));
  /* 1文目の手立ては呼び方の前 */
  const ko = A.SUB_BY_KEY.ko, it7 = ko.groups.flatMap(g=>g.items).find(i=>i.id==='ko7');
  eq(A.buildText([{ it:it7, lvl:'verbal', sup:'ふりがなを付けると、' }], { name:'太郎さん', subject:ko, variant:false }).text,
     'ふりがなを付けると、太郎さんは、教科書の文を声に出して読むことができました。', '手立て：1文目は呼び方の前');
  /* 選ばなければ今までどおり */
  eq(A.buildText([{ it:it7, lvl:'verbal', sup:'' }], { name:'太郎さん', subject:ko, variant:false }).text,
     '太郎さんは、言葉かけを受けて、教科書の文を声に出して読むことができました。', '手立て：選ばなければふつうの言い方');
  /* 支援の程度が変わる文：「また、」＋手立て */
  const it2 = ko.groups.flatMap(g=>g.items).find(i=>i.id==='ko2');
  eq(A.buildText([{ it:it2, lvl:'solo', sup:'' }, { it:it7, lvl:'verbal', sup:'ふりがなを付けると、' }], { name:'太郎さん', subject:ko, variant:false }).text,
     '太郎さんは、教師や友達の話を最後まで聞くことができました。また、ふりがなを付けると、教科書の文を声に出して読むことができました。', '手立て：2文目は「また、」のあと');
  /* 手立てを選んだ項目は2項目を1文にまとめない */
  const sa = A.SUB_BY_KEY.sa, s1 = sa.groups[0].items[0], s2 = sa.groups[0].items[1];
  const j0 = A.buildText([{ it:s1, lvl:'verbal', sup:'' }, { it:s2, lvl:'verbal', sup:'' }], { subject:sa, join:true, variant:false }).text;
  const j1 = A.buildText([{ it:s1, lvl:'verbal', sup:'数える物を並べて示すと、' }, { it:s2, lvl:'verbal', sup:'' }], { subject:sa, join:true, variant:false }).text;
  eq((j0.match(/。/g)||[]).length + '|' + (j1.match(/。/g)||[]).length, '1|2', '手立て：選んだ項目は1文にまとめない');
}

/* メモ読み取りの照合（SN v1.34〜）：表記のゆれ・除外語・欄が1つのときの交流の項目（文はすべて架空） */
{
  const ids = (memo, keys)=>A.scanMemo(memo, keys).map(h=>h.id).sort().join(',');
  const has = (memo, k, id)=>A.scanMemo(memo, [k]).some(h=>h.id === id);
  // 表記をそろえる
  eq(has('すらすらと読むことができた。', 'ko', 'ko7'), true, '照合：「すらすらと読む」でも「すらすら読」に当たる');
  eq(has('１０個ずつ袋に入れた。', 'sa', 'sa11'), true, '照合：全角の数字でも当たる');
  eq(has('友だちと関わりながら遊んだ。', 'ji', 'ji7'), true, '照合：「友だち」「関わ」の書き分け');
  eq(has('手掛かりを見て動いた。', 'ji', 'ji10'), true, '照合：「手掛かり」「手がかり」の書き分け');
  eq(has('ゆっくりと音読した。', 'ko', 'ko7'), true, '照合：繰り返しでない言葉の「と」はそのまま（音読で当たる）');
  // 除外語・広すぎる語の見直し
  eq(has('具体物を用いずに計算することができた。', 'sa', 'sa4'), false, '除外：「具体物を用いず」は「具体物を使って計算を考える」にしない');
  eq(has('具体物を用いずに計算することができた。', 'sa', 'sa13'), true, '除外：「具体物を用いず」は「具体物を使わずに計算する」');
  eq(has('鍵盤ハーモニカを正しい指遣いで弾いた。', 'on', 'on9'), false, '除外：鍵盤ハーモニカの指遣いはリコーダーにしない');
  eq(has('話や演奏を聞いて活動した。', 'on', 'on5'), false, '除外：「演奏を聞いて」は演奏する項目にしない');
  eq(has('補助を受けながら前転をした。', 'ta', 'ta3'), false, '語の見直し：「受け」だけではボールの項目にしない');
  eq(has('補助を受けながら前転をした。', 'ta', 'ta4'), true, '語の追加：前転→マットや跳び箱');
  eq(has('作業に取り組むことができた。', 'se', 'se10'), false, '語の見直し：「できた」だけでは「できた喜びを分かち合う」にしない');
  eq(has('用具を適切に扱って制作した。', 'zu', 'zu8'), false, '語の見直し：「用具を」だけでは片付けの項目にしない');
  eq(has('英語であいさつをした。', 'ga', 'ga1'), true, '語の追加：英語であいさつ');
  eq(has('好きな食べ物を英語で伝えた。', 'gg', 'gg2'), true, '語の追加：英語で伝える');
  eq(has('踊りの練習に意欲的に取り組んだ。', 'ta', 'ta5'), true, '語の追加：踊り');
  // 交流の項目：欄が1つなら教科名がなくても候補にする。2つ以上なら今までどおり
  eq(has('大勢での活動を楽しんだ。', 'ta', 'ta18'), true, '交流：欄が1つなら教科名がなくても候補');
  eq(ids('大勢での活動を楽しんだ。', ['ta','on']), '', '交流：欄が2つ以上なら教科名が要る');
}

/* しろさんの文例（SN v1.35）：fixed の項目は文をそのまま使う */
{
  const IT = id=>A.ITEM_BY_ID[id].it;
  const sub = k=>A.SUB_BY_KEY[k];
  const fx = A.SUBJECTS.flatMap(s=>s.groups.flatMap(g=>g.items.filter(i=>i.fixed).map(it=>({ it, s, g }))));
  eq(fx.length, 240, 'fixed：240項目（自立活動25＋学習への取り組み44＋学校から132＋段階別の文例39）');
  eq(fx.filter(x=>x.s.key==='ji').length, 28, 'fixed：自立活動に28（25＋段階別の文例3）');
  eq(A.lintDB().join('\n'), '', 'fixed：lintDB の指摘なし');
  eq(fx.every(x=>x.it.id.replace(/^[a-z]+/,'') >= 101), true, 'fixed：IDは101番から（消した項目のIDを使い回さない）');
  eq(fx.filter(x=>A.supCands(x.it.id,'verbal').length || A.supCands(x.it.id,'together').length).length, 0, 'fixed：手立ての候補は出ない');
  ['do','ji','gy','tk','gk'].forEach(k=>eq(sub(k).groups.some(g=>g.cat==='学習への取り組み'), false, `学習への取り組み：${sub(k).name}には入れない`));
  ['ko','sa','sk','on','zu','ta','sh','ri','kt','ga','gg','so','se'].forEach(k=>eq(sub(k).groups.some(g=>g.cat==='学習への取り組み'), true, `学習への取り組み：${sub(k).name}に入れる`));
  const learn = k=>sub(k).groups.find(g=>g.cat==='学習への取り組み').items.map(i=>i.fixed).join('|');
  eq(/文字の読み書き/.test(learn('ko')) && !/計算/.test(learn('ko')), true, '書き分け：国語は読み書き');
  eq(/計算の基礎/.test(learn('sa')) && !/読み書き/.test(learn('sa')), true, '書き分け：算数は計算');
  eq(/書くことへの負担/.test(learn('ta')), false, '体育に「書くことへの負担」の文は入れない');
  eq(/答えようとする/.test(learn('on')), false, '音楽に「答えようとする」の文は入れない');
  eq(/では、/.test(learn('se').split('|').map(t=>t.slice(0,15)).join()), false, '生活単元：文頭が「〜では、」の文は入れない');
  const pick = (ids, l)=>ids.map(id=>({ it:IT(id), lvl:l }));
  // 支援の言い回しを付けず、まとめず、そのまま
  const t1 = A.buildText(pick(['ji104','ji106'],'verbal'), { name:'', join:true, subject:sub('ji') }).text;
  eq(t1, '「心理的な安定」の学習では、' + IT('ji104').fixed + '。' + IT('ji106').fixed + '。', 'fixed：言葉かけでも文をそのまま並べる（区分名は最初の文だけ。SN v1.46）');
  const t2 = A.buildText(pick(['ji104'],'together'), { name:'太郎さん', join:true, subject:sub('ji') }).text;
  eq(t2, '太郎さんは、「心理的な安定」の学習では、' + IT('ji104').fixed + '。', 'fixed：1文目は呼び方→区分名のあとにそのまま（SN v1.46）');
  const t3 = A.buildText([...pick(['ji1'],'solo'), ...pick(['ji104'],'verbal')], { name:'', join:true, subject:sub('ji') }).text;
  eq(t3.endsWith('また、「心理的な安定」の学習では、' + IT('ji104').fixed + '。'), true, 'fixed：程度が変わる所は「また、」だけ付く');
  const t4 = A.buildText(pick(['ji104'],'verbal').map(c=>Object.assign(c,{ sup:'前もって予告すると、' })), { name:'', join:true, subject:sub('ji') }).text;
  eq(t4, '「心理的な安定」の学習では、' + IT('ji104').fixed + '。', 'fixed：古い手立てが残っていても付けない');
  eq(new Set(Object.values(A.exSentences(IT('ji104')))).size, 1, '文例を見る：3段階とも同じ文');
  // メモの読み取り
  const ids2 = (memo, keys)=>A.scanMemo(memo, keys).map(h=>h.id).sort().join(',');
  eq(ids2('興味のある学習では粘り強く考えた。', ['ko','sa']), '', 'メモ：学習への取り組みは欄が2つ以上なら教科名が要る');
  eq(ids2('算数では、興味のある学習で粘り強く考えた。', ['ko','sa']), 'sa101', 'メモ：教科名がある欄だけ');
  eq(ids2('興味のある学習では粘り強く考えた。', ['sa']), 'sa101', 'メモ：欄が1つなら教科名がなくてもよい');
  eq(ids2('タイマーを使うと次の活動に移れた。', ['ji']), 'ji116', 'メモ：タイマー→自立活動');
  eq(ids2('深呼吸をして気持ちを落ち着けた。', ['ji']).includes('ji104'), true, 'メモ：深呼吸→自立活動');
  // 確かめる語
  eq(A.checksOf(IT('ji117').fixed).map(c=>c.label).join(), '〇〇', '確かめる語：〇〇');
}

/* しろさんの総合所見の文例（SN v1.36）：「学校から」に9つの小見出し×15文 */
{
  const IT = id=>A.ITEM_BY_ID[id].it;
  const gk = A.SUB_BY_KEY['gk'];
  const cats = ['学校生活・環境への適応','基本的生活習慣・身辺自立','意思表出・コミュニケーション','友達との関わり・協働','情緒の安定・自己調整','学習への向き合い方・主体性','係活動・役割・責任感','行事・集団活動・新しい挑戦','健康・安全・自己管理'];
  eq(gk.groups.map(g=>g.cat).join('|'), ['一年の育ち', ...cats, '段階別の文例'].join('|'), '総合所見：学校からの小見出し（もとの「一年の育ち」＋9＋段階別の文例）');
  eq(gk.groups.slice(1, 10).map(g=>g.items.length).join(), '15,15,15,15,15,15,13,14,15', '総合所見：各15文（係活動から2文・行事から1文を消した）');
  eq(gk.groups.slice(1).every(g=>g.items.every(i=>i.fixed)), true, '総合所見：すべて fixed');
  eq(['gk195','gk205','gk207'].some(id=>A.ITEM_BY_ID[id]), false, '総合所見：委員会・地域の清掃・文化祭の文は消した（SN v1.37）');
  eq(/委員会|文化祭|地域の清掃/.test(gk.groups.slice(1).flatMap(g=>g.items.map(i=>i.fixed)).join()), false, '総合所見：委員会・文化祭・地域の清掃の語がない');
  eq(gk.groups[0].items.map(i=>i.id).join(), 'gk1,gk2,gk3,gk4,gk5,gk6', '総合所見：もとの6項目は残す');
  const ids = gk.groups.slice(1, 10).flatMap(g=>g.items.map(i=>i.id));
  eq(ids[0] + '〜' + ids[ids.length-1] + ':' + ids.length, 'gk101〜gk235:132', '総合所見：IDは gk101〜gk235');
  eq(IT('gk101').fixed, "新しい教室や担任に緊張する様子が見られましたが、朝の予定を一緒に確認することで安心して過ごせる時間が増え、現在は笑顔で一日の活動を始めています", '総合所見：文はWordのまま（1）');
  eq(IT('gk235').fixed, "緊急時に助けを求める相手や場所を確認し、困ったときの伝え方を練習することができました", '総合所見：文はWordのまま（135）');
  const t = A.buildText([{ it:IT('gk101'), lvl:'verbal' }, { it:IT('gk116'), lvl:'verbal' }], { name:'', join:true, subject:gk }).text;
  eq(t, IT('gk101').fixed + '。' + IT('gk116').fixed + '。', '総合所見：言葉かけでも文をそのまま並べる');
  const ids2 = (memo, keys)=>A.scanMemo(memo, keys).map(h=>h.id);
  eq(ids2('避難訓練では落ち着いて避難できた。', ['gk']).includes('gk216'), true, 'メモ：避難訓練→学校から');
  eq(ids2('給食当番で丁寧に配膳した。', ['gk']).includes('gk193'), true, 'メモ：給食当番→学校から');
}

/* 文末の3段階（SN v1.38）：できました／できつつあります／やろうとしました */
{
  const IT = id=>A.ITEM_BY_ID[id].it;
  const sub = k=>A.SUB_BY_KEY[k];
  // 意向形
  [['書く','書こう'],['話す','話そう'],['読む','読もう'],['伝える','伝えよう'],['参加する','参加しよう'],['取り組む','取り組もう'],
   ['楽しむ','楽しもう'],['選ぶ','選ぼう'],['待つ','待とう'],['使う','使おう'],['移る','移ろう'],['かかわる','かかわろう'],['見る','見よう'],
   ['応じる','応じよう'],['関心をもつ','関心をもとう'],['気付く','気付こう'],['泳ぐ','泳ごう']].forEach(([a,b])=>eq(A.toIkou(a), b, `意向形：${a}`));
  // すべての項目（act）で、どの段階・どの言い回しでも文になる（ます／ました で終わり、意向形が残らない）
  let bad = [];
  A.SUBJECTS.forEach(s=>s.groups.forEach(g=>g.items.forEach(it=>{
    if(it.fixed || it.inner) return;
    A.END_ORDER.forEach(e=>A.ENDINGS_BY[e].forEach(f=>{
      const t = f(it.act);
      if(!/(ます|ました)。$/.test(t) || (e==='try' && !/[おこごそとのぼもろよ]うと/.test(t))) bad.push(it.id+':'+t);
    }));
  })));
  eq(bad.join(' / '), '', '文末：すべての項目で3段階の文になる');
  // 1項目の文
  const one = (id, end, seed)=>A.buildText([{ it:IT(id), lvl:'solo', end }], { name:'', join:true, variant:true, regenSeed:seed||0, subject:sub(id.replace(/\d+$/,'')) }).text;
  eq(one('ko2','done'), '教師や友達の話を最後まで聞くことができました。', '文末：できた');
  eq(one('ko2','nearly'), '教師や友達の話を最後まで聞くことができるようになってきました。', '文末：できるようになってきた');
  eq(one('ko2','nearly',1), '教師や友達の話を最後まで聞くようになってきました。', '文末：できるようになってきた（別の言い回し）');
  eq(one('ko2','nearly',2), '教師や友達の話を最後まで聞く姿が増えてきました。', '文末：できるようになってきた（3つ目）');
  // 「つつあります」はどこにも出ない（SN v1.39）
  { let tsu=[]; A.SUBJECTS.forEach(s=>s.groups.forEach(g=>g.items.forEach(it=>{ if(!it.fixed&&!it.inner) A.ENDINGS_BY.nearly.forEach(f=>{ const t=f(it.act); if(/つつあ/.test(t)) tsu.push(t); }); }))); Object.values(A.FIXED_END).forEach(v=>{ if(v&&v[0]&&/つつあ/.test(v[0])) tsu.push(v[0]); }); eq(tsu.join(' / '), '', '文末：「つつあります」を使わない'); }
  eq(one('ko2','try'), '教師や友達の話を最後まで聞こうとしました。', '文末：やろうとした');
  eq(one('ko2','try',1), '教師や友達の話を最後まで聞こうとする姿が見られました。', '文末：やろうとした（別の言い回し）');
  eq(one('ko2','try',2), '教師や友達の話を最後まで聞こうと頑張りました。', '文末：やろうとした（3つ目）');
  eq(one('ko5','try',2), '絵本や物語の読み聞かせを楽しんで聞こうと頑張りました。', '文末：「聞く」は頑張りましたでよい');
  eq(one('ko23','try',2), '交流学級での学習では、大勢の友達と一緒に活動を楽しもうとしました。', '文末：「楽しむ」に「頑張りました」を付けない（次の言い回しへ）');
  eq(one('ko2', undefined), one('ko2','done'), '文末：選んでいなければ「できた」');
  // 段階の違う2項目は1文にまとめない／同じなら今までどおり
  const two = (e1, e2)=>A.buildText([{ it:IT('ko1'), lvl:'solo', end:e1 }, { it:IT('ko2'), lvl:'solo', end:e2 }], { name:'', join:true, subject:sub('ko') }).text;
  eq((two('done','done').match(/。/g)||[]).length, 1, '文末：同じ段階は1文にまとめる');
  eq((two('done','try').match(/。/g)||[]).length, 2, '文末：段階が違えば2文');
  eq(two('try','done').indexOf('ことができました') < two('try','done').indexOf('しようと'), true, '文末：できた → やろうとした の順に並べる');
  // 同じ終わり方が続かない
  const t3 = A.buildText([{ it:IT('ko2'), lvl:'solo', end:'done' }, { it:IT('ko7'), lvl:'solo', end:'try' }], { name:'', join:false, variant:true, regenSeed:1, subject:sub('ko') }).text;
  const tails = t3.split('。').filter(Boolean).map(x=>x.slice(-6));
  eq(tails[0] !== tails[1], true, '文末：前の文と同じ終わり方を続けない：' + t3);
  // 用意した文（fixed）：できたはそのまま／合わないときだけ直す
  eq(one('gk235','done'), IT('gk235').fixed + '。', '用意した文：できたはそのまま');
  eq(one('gk235','nearly'), '緊急時に助けを求める相手や場所を確認し、困ったときの伝え方を練習することができるようになってきました。', '用意した文：できるようになってきた');
  eq(one('gk235','try'), '緊急時に助けを求める相手や場所を確認し、困ったときの伝え方を練習しようとしました。', '用意した文：やろうとした');
  eq(one('gk180','nearly'), IT('gk180').fixed + '。', '用意した文：もとから「しようとする姿が増えました」はそのまま');
  eq(one('gk164','nearly'), IT('gk164').fixed + '。', '用意した文：もとから「場面が増えました」はできるようになってきたでそのまま');
  eq(one('gk164','try'), '勝敗のある活動で負けたときにも、結果を受け止め、相手に拍手を送ろうとする場面が増えました。', '用意した文：やろうとしたでは直す');
  // 用意した文の表：原文がすべて今の文例にある／直した文は「ます・ました」で終わる／やろうとしたは「〜うと」を含む
  const all = new Set();
  A.SUBJECTS.forEach(s=>s.groups.forEach(g=>g.items.forEach(it=>{ if(it.fixed) all.add(it.fixed); (it.inner||[]).forEach(x=>all.add(x)); })));
  const orphan = Object.keys(A.FIXED_END).filter(k=>!all.has(k));
  eq(orphan.join(' / '), '', '用意した文の表：原文がすべて文例にある');
  const badF = Object.entries(A.FIXED_END).filter(([k,[n,t]])=>(n && !/(ます|ました)$/.test(n)) || (t && (!/(ます|ました)$/.test(t) || !/うと/.test(t))));
  eq(badF.map(x=>x[0]).join(' / '), '', '用意した文の表：直した文の形');
  // 「できた」の文（〜ことができました など）で、できつつある・やろうとしたの直しがない文が残っていない
  const doneLike = [...all].filter(x=>/(ことができました|ようになりました|できました|ました)$/.test(x) && !/うと(する|して|意識)/.test(x.split('、').pop()) && !/(増えました|てきました|高まりました)$/.test(x));
  eq(doneLike.filter(x=>!A.FIXED_END[x] || !A.FIXED_END[x][0] || !A.FIXED_END[x][1]).join(' / '), '', '用意した文：できた形の文はすべて直した文がある');
  // 道徳（inner）
  eq(A.fixedFor('友達や教師の言葉から、自分のよいところに気付きました', 'nearly'), '友達や教師の言葉から、自分のよいところに気付くようになってきました', '道徳：できるようになってきた');
  eq(A.fixedFor('友達に優しく接しようとする気持ちが高まってきました', 'try'), '友達に優しく接しようとする気持ちが高まってきました', '道徳：もとから「しようとする気持ち」はそのまま');
}

/* SN v1.40：文の途中の「〜だが、」「〜たが、」なども敬体に */
[
  ['体を動かすことが好きだが、休み時間も友達と元気に遊んだ', '体を動かすことが好きでしたが、休み時間も友達と元気に遊びました。'],
  ['初めての活動は不安そうだが、見通しをもつと参加できた', '初めての活動は不安そうでしたが、見通しをもつと参加できました。'],
  ['はじめは緊張していたが、少しずつ慣れて友達と遊べるようになった', 'はじめは緊張していましたが、少しずつ慣れて友達と遊べるようになりました。'],
  ['声は小さいが、自分の考えを発表することができた', '声は小さいですが、自分の考えを発表することができました。'],
  ['友達と遊ぶことができたが、順番を守ることもできた', '友達と遊ぶことができましたが、順番を守ることもできました。'],
  ['ひらがなは読めるが、カタカナも読もうとしている', 'ひらがなは読めますが、カタカナも読もうとしています。'],
  ['緊張していたけれど、発表できるようになった。', '緊張していましたが、発表できるようになりました。'],
  ['５までは数えられたが６からも数えようとした', '５までは数えられましたが、６からも数えようとしました。'],
  ['手伝ってもらっていたが、一人で着替え、友達も手伝っていたが、最後までできた', '手伝ってもらっていましたが、一人で着替え、友達も手伝っていましたが、最後までできました。'],
  ['「できた。」と喜んでいたが、片付けもできました。', '「できた。」と喜んでいましたが、片付けもできました。'],
  ['友達が、声をかけてくれると笑顔で遊んだ', '友達が、声をかけてくれると笑顔で遊びました。'],
  ['集中できる時間は短いものの、課題に取り組めた', '集中できる時間は短いものの、課題に取り組めました。'],
  ['ていねいに見たがる様子があり、絵を見ることができた', 'ていねいに見たがる様子があり、絵を見ることができました。'],
].forEach(([a,b])=>eq(A.kkPolite(a), b, `敬体（文の途中）：${a}`));
eq(/(?<!まし|でし)[たるいだ](が|けれど|けど)、/.test(A.kkSentsOf({ ev:'運動が好きだが、毎日元気に走った。絵を描くのは得意だが、色ぬりも丁寧にできた。' }, 0, '').map(x=>x.text).join('')), false, '敬体（文の途中）：組み立てた文に常体の「〜が、」が残らない');

/* SN v1.41：しろさんの所見文サンプル（13の欄×3段階）を小見出し「段階別の文例」に登録 */
{
  const keys = ['ko','sa','on','zu','ta','do','ga','so','ji','se','tk','gy','gk'];
  const G = k=>A.SUB_BY_KEY[k].groups.find(g=>g.cat==='段階別の文例');
  eq(keys.filter(k=>!G(k) || G(k).items.length!==3).join(), '', '段階別：13の欄に3項目ずつ');
  eq(['sh','ri','kt','gg','sk'].filter(k=>G(k)).join(), '', '段階別：社会・理科・家庭・外国語・生活には入れない');
  const its = keys.flatMap(k=>G(k).items);
  eq(its.filter(i=>!i.fixed).map(i=>i.id).join(), '', '段階別：すべて fixed');
  eq(keys.filter(k=>G(k).items.map(i=>i.txt.slice(0,4)).join()!=='【基礎】,【定着】,【応用】').join(), '', '段階別：基礎→定着→応用の順');
  eq(keys.filter(k=>{ const gs=A.SUB_BY_KEY[k].groups; const i=gs.findIndex(g=>g.cat==='段階別の文例'); return gs[i+1] && gs[i+1].cat!=='交流学級・集団での学習'; }).join(), '', '段階別：交流学級の小見出しの前（なければ最後）');
  eq(its.filter(i=>/気づ|嬉し|挨拶|真似|活か|叩|素敵|足し算|引き算|感情カード|視覚|1対1|一つひとつ|光りました/.test(i.fixed + i.txt + i.act)).map(i=>i.id).join(), '', '段階別：ほかの文例と表記をそろえた');
  eq(its.filter(i=>!/(ました|ます)$/.test(i.fixed)).map(i=>i.id).join(), '', '段階別：文は「ました」「ます」で終わる');
  eq(its.filter(i=>A.lintText(i.fixed).length).map(i=>i.id).join(), '', '段階別：避けたい表現がない');
  eq(its.filter(i=>!A.KW[i.id] || !A.KW[i.id].length).map(i=>i.id).join(), '', '段階別：キーワードがある');
  eq(G('do').items.filter(i=>/できました|姿が見られました/.test(i.fixed) || !/(気付きました|深めました)$/.test(i.fixed)).map(i=>i.id).join(), '', '段階別：道徳は心の変化で終わる');
  eq(G('do').items.filter(i=>{ const e=A.FIXED_END[i.fixed]; return !e || !/ようになってきました$/.test(e[0]) || !/しようとしていました$|ようとしていました$/.test(e[1]); }).map(i=>i.id).join(), '', '段階別：道徳の文末の段階');
  eq(G('se').items.filter(i=>/^[^、]*では、/.test(i.fixed)).map(i=>i.id).join(), '', '段階別：生活単元の文は「〜では、」で始まらない');
  eq(/季節の遊び|野菜の栽培/.test(G('se').items.map(i=>i.fixed).join()), false, '段階別：生活単元は単元名と重なる活動名を外した');
  eq(A.ITEM_BY_ID['ko106'].it.fixed, '絵カードや実物を見ながら、物の名前や簡単な言葉に関心をもち、教師と一緒に楽しくやり取りや発音に取り組めました', '段階別：直す所のない文はサンプルのまま');
  const t = A.buildText([{ it:A.ITEM_BY_ID['se104'].it, lvl:'verbal' }], { subject:A.SUB_BY_KEY.se, variant:true, regenSeed:0, name:'', scene:'お店屋さんへ行こう' }).text;
  eq(t, '「お店屋さんへ行こう」の学習では、手順表を確認しながら、自分の役割に責任をもって最後までやり遂げることができました。', '段階別：生活単元の単元名＋文（支援の言い回しは付かない）');
  const t2 = A.buildText([{ it:A.ITEM_BY_ID['ta104'].it, lvl:'solo', end:'try' }], { subject:A.SUB_BY_KEY.ta, variant:true, regenSeed:0, name:'', scene:'' }).text;
  eq(t2, '手本の動きや目標の回数を手がかりに練習を積み重ね、体のバランス感覚や体力を高めようとしています。', '段階別：文末「やろうとした」');
  eq(A.ITEM_BY_ID['gk238'].it.fixed.endsWith('今後も支援していきます'), true, '段階別：総合所見の応用はどの段階でも同じ文');
}

/* メモ読み取りの見直し（SN v1.42）：指導要録の所見の書き方に合わせた語・除外語（文はすべて架空） */
{
  const has = (memo, k, id)=>A.scanMemo(memo, [k]).some(h=>h.id === id);
  // 書き分け
  eq(has('友達と挨拶を交わした。', 'do', 'do1'), true, 'v1.42：「挨拶」も「あいさつ」に当たる');
  eq(has('糊を端まで塗った。', 'zu', 'zu3'), true, 'v1.42：「糊」も「のり」に当たる');
  eq(has('定時排泄に取り組んだ。', 'gy', 'gy5'), true, 'v1.42：「排泄」も「排せつ」に当たる');
  eq(has('かたかなを読む練習をした。', 'ko', 'ko17'), true, 'v1.42：ひらがな書きの「かたかな」');
  eq(has('手本をよく見て真似て動いた。', 'ji', 'ji10'), true, 'v1.42：「手本をよく見」「真似」');
  // 語の追加
  eq(has('短い文を聞いて書く練習をした。', 'ko', 'ko10'), true, 'v1.42：聞いて書く→短い文で書く');
  eq(has('交流学年の学習に参加した。', 'ta', 'ta18'), true, 'v1.42：交流学年→大勢の友達と');
  eq(has('小さい順に並べることができた。', 'sa', 'sa12'), true, 'v1.42：順に並べる→数の大きさを比べる');
  eq(has('色を見て色名を答えた。', 'sa', 'sa16'), true, 'v1.42：色名→色や形を見分ける');
  eq(has('紙をちぎって季節の飾りを作った。', 'se', 'se23'), true, 'v1.42→v1.43：飾りづくり→手指を使って作品をつくる');
  eq(has('線をなぞる練習で運筆が上手になった。', 'ji', 'ji12'), true, 'v1.42：運筆→手指を使った作業');
  eq(has('朝の会の司会を務めた。', 'gy', 'gy8'), true, 'v1.42：司会→当番や係');
  eq(has('自分で決めた量を完食した。', 'gy', 'gy5'), true, 'v1.42：完食→身の回りのこと');
  eq(has('混色して色をつくった。', 'zu', 'zu5'), true, 'v1.42：混色→色の組み合わせ');
  // 除外語
  eq(has('季節の飾りを作った。', 'se', 'se16'), false, 'v1.42 除外：季節の飾りは「自然の変化」にしない');
  eq(has('公共交通機関を利用した。', 'se', 'se19'), false, 'v1.42 除外：公共交通機関は「交通のきまり」にしない');
  eq(has('混色してイメージした色をつくった。', 'zu', 'zu19'), false, 'v1.42 除外：色をつくるのは見立てにしない');
  eq(has('相手の動きを見てタッチをかわした。', 'ta', 'ta17'), false, 'v1.42 除外：相手の動きは「友達の動きを見てまねる」にしない');
  eq(has('休み時間の切り替えが早くなった。', 'gy', 'gy7'), false, 'v1.42 除外：休み時間の切り替えは「友達と過ごす」にしない');
  eq(has('健康観察係の仕事をした。', 'gy', 'gy14'), false, 'v1.42 除外：健康観察係は健康の項目にしない');
  eq(has('一生懸命働く大切さを考えた。', 'do', 'do9'), false, 'v1.42 除外：「一生懸命」は命の項目にしない');
  eq(has('物の名称の学習に苦手意識があった。', 'gk', 'gk214'), false, 'v1.42 除外：言葉の学習の苦手意識は運動の項目にしない');
}

/* SN v1.43：指導要録で足りなかった4項目、自立活動の区分名・交流学級の書き出し */
{
  const IT = id=>A.ITEM_BY_ID[id].it;
  const one = (list, opt)=>A.buildText(list.map(([id, lvl='solo', end='done', sup=''])=>({ it:IT(id), lvl, end, sup })),
    Object.assign({ name:'', scene:'', subject:A.ITEM_BY_ID[list[0][0]].sub, variant:false, join:true }, opt||{})).text;
  eq(['ji129','se23','se24','gy18'].map(id=>A.ITEM_BY_ID[id] && A.ITEM_BY_ID[id].cat).join(), '環境の把握,生活に生かす,生活に生かす,生活のしかた', 'v1.43：4項目の小見出し');
  eq(['ji129','se23','se24','gy18'].every(id=>!IT(id).fixed && A.ITEM_SUP[id] && A.ITEM_SUP[id].some(([p])=>/ながらであれば、$/.test(p))), true, 'v1.43：4項目に「〜ながらであれば、」の手立て');
  eq(one([['ji129']]), '「環境の把握」の学習では、カレンダーを見て、日付や曜日を確かめることができました。', 'v1.43：自立活動は区分名から');
  eq(one([['ji9'],['ji129']]).split('「環境の把握」の学習では、').length, 2, 'v1.43：区分名は同じ区分の最初の文だけ');
  eq(/^「健康の保持」の学習では、/.test(one([['ji1'],['ji129','verbal']])) && one([['ji1'],['ji129','verbal']]).includes('また、「環境の把握」の学習では、'), true, 'v1.43：区分が変われば区分名を付け直す（「また、」のあと）');
  eq(one([['ji104']]), '「心理的な安定」の学習では、' + IT('ji104').fixed + '。', 'v1.46：しろさんの文例（fixed）にも区分名を付ける');
  eq(one([['ji101']]), '「健康の保持」の学習では、朝の準備で持ち物表を確認しながら、自分で一つずつ準備を進められるようになりました。', 'v1.46：文頭の「では」は重ならないよう「で」に');
  eq(one([['ji118']]).startsWith('「環境の把握」の学習では、周囲の音が気になる場面で、'), true, 'v1.46：「場面では、」→「場面で、」');
  eq(one([['ji108']]).startsWith('「心理的な安定」の学習では、気持ちが大きくなったときには、'), true, 'v1.46：「には」はそのまま');
  eq(one([['ji126']]), IT('ji126').fixed + '。', 'v1.46：段階別の文例（区分のない小見出し）には付けない');
  eq(one([['ji104'],['ji4','verbal']]).split('「心理的な安定」の学習では、').length, 2, 'v1.46：fixed のあとの同じ区分の文には付けない');
  eq(one([['ta18']]), '交流学級での学習では、大勢の友達と一緒に活動を楽しむことができました。', 'v1.43：交流学級の書き出し');
  eq(/^交流学級での学習では、/.test(one([['do17']])), false, 'v1.43：道徳（inner）には交流学級の書き出しを付けない');
  eq(one([['ta4'],['ta2']]).includes('学習では、'), false, 'v1.43：ほかの小見出しには付けない');
  eq(one([['ji129','verbal','done','一つずつ指でたどりながらであれば、']]), '「環境の把握」の学習では、一つずつ指でたどりながらであれば、カレンダーを見て、日付や曜日を確かめることができました。', 'v1.43：区分名→手立て→文');
  const has = (memo, k, id)=>A.scanMemo(memo, [k]).some(h=>h.id === id);
  eq(has('カレンダーを見て曜日を答えた。', 'ji', 'ji129'), true, 'v1.43 メモ：カレンダー・曜日');
  eq(has('折り紙をちぎって貼り、作品を仕上げた。', 'se', 'se23'), true, 'v1.43 メモ：ちぎる→手指の制作');
  eq(has('バスを利用して校外学習に行った。', 'se', 'se24'), true, 'v1.43 メモ：バス→公共交通機関');
  eq(has('清掃では床拭きを頑張った。', 'gy', 'gy18'), true, 'v1.43 メモ：清掃→行動のようす');
}

/* SN v1.44：全欄でメモを読むとき、ほかの教科の候補を出さない（文はすべて架空） */
{
  const ALL = ['ko','sa','on','zu','ta','do','ji','se','gy','tk','so','ga','gk'];
  const sure = memo=>A.scanMemo(memo, ALL).filter(h=>h.sure).map(h=>h.sub);
  const unsure = memo=>A.scanMemo(memo, ALL).filter(h=>!h.sure).map(h=>h.sub);
  // 見出しだけの行は、空いた行か次の見出しまで効く
  const m1 = '【音楽】\n友達と声を合わせて歌った。\nリズムに合わせて体を動かした。\n\n【体育】\nボールを投げたり受けたりした。';
  eq([...new Set(sure(m1))].sort().join(), 'on,ta', 'v1.44：見出しの欄だけで探す（音楽・体育）');
  eq(unsure(m1).length, 0, 'v1.44：見出しの下の文はほかの欄を探さない');
  eq(sure('国語：音読ができた。').join(), 'ko', 'v1.44：「国語：」の形');
  eq(sure('図工では、はさみを使って切った。').every(k=>k==='zu'), true, 'v1.44：「図工では」の形');
  eq(sure('■ 自立活動\n深呼吸をして気持ちを落ち着けた。').every(k=>k==='ji'), true, 'v1.44：記号付きの見出し');
  eq(sure('「環境の把握」の学習では、カレンダーを見て曜日を答えた。').join(), 'ji', 'v1.44：自立活動の区分名も欄の名前');
  eq(sure('【行動のようす】\n片足立ちを続けた。').length + unsure('【行動のようす】\n片足立ちを続けた。').length, 0, 'v1.44：見出しの欄に合う項目がなければ、ほかの欄でも探さない');
  // 文の中の欄の名前は、その行の中だけ
  const m2 = '国語では音読ができた。給食を残さず食べた。\n手洗いをした。';
  eq(A.scanMemo(m2, ALL).filter(h=>h.sure && h.sub!=='ko').length, 0, 'v1.44：前の文の欄の名前が続く文は、ほかの欄なら決めない');
  // 生活・家庭・外国語の取り違え
  eq(A.memoCue('学校生活では落ち着いて過ごした').join(), '', 'v1.44：「学校生活では」は生活科ではない');
  eq(A.memoCue('家庭で練習した').join(), '', 'v1.44：「家庭で」は家庭科ではない');
  eq(A.memoCue('生活単元の学習では、買い物をした').join(), 'se', 'v1.44：生活単元');
  eq(A.memoCue('外国語活動の時間に歌った').join(), 'ga', 'v1.44：外国語活動は外国語にしない');
  eq(A.memoCue('体育館で遊んだ').join(), '', 'v1.44：「体育館」は体育ではない');
  // 名前がない文：いくつかの欄にまたがる候補はチェックなし
  const m3 = '友達と一緒に遊んだ。';
  eq(A.scanMemo(m3, ALL).every(h=>h.sure === (new Set(A.scanMemo(m3, ALL).map(x=>x.sub)).size === 1)), true, 'v1.44：またがるときだけ決めない');
  // 欄が1つなら今までどおり（すべて決まる）
  eq(A.scanMemo('音読ができた。給食を残さず食べた。', ['ko']).every(h=>h.sure), true, 'v1.44：欄が1つなら今までどおり');
}

/* SN v1.46：1文だけ出て合う項目がなかった所に6項目 */
{
  const IT = id=>A.ITEM_BY_ID[id].it;
  const sub = k=>A.SUB_BY_KEY[k];
  const NEW = ['ko28','do23','do24','ji130','ji131','gy19'];
  eq(NEW.every(id=>A.ITEM_BY_ID[id] && A.ITEM_SUP[id] && A.ITEM_SUP[id].length===3), true, 'v1.46：6項目に手立ての候補が3つずつ');
  eq(A.lintDB().join('\n'), '', 'v1.46：lintDB の指摘なし');
  eq(A.buildText([{ it:IT('ji130'), lvl:'solo' }], { name:'', subject:sub('ji'), variant:false }).text.startsWith('「環境の把握」の学習では、'), true, 'v1.46：短期記憶は環境の把握');
  eq(A.buildText([{ it:IT('ji131'), lvl:'solo' }], { name:'', subject:sub('ji'), variant:false }).text.startsWith('「コミュニケーション」の学習では、'), true, 'v1.46：語彙はコミュニケーション');
  ['nearly','try'].forEach(e=>eq(/気付きました。$/.test(A.buildText([{ it:IT('do23'), lvl:'solo', end:e }], { name:'', subject:sub('do'), variant:false }).text), false, 'v1.46：道徳（努力）の文末が段階で変わる：' + e));
  const hit = (memo, k)=>A.scanMemo(memo, [k]).map(h=>h.id);
  eq(hit('助詞の「は」を正しく使って書けた。','ko').includes('ko28'), true, 'v1.46：メモ「助詞」→ ko28');
  eq(hit('助詞の「は」を正しく使って書けた。','ko').includes('ko10'), false, 'v1.46：「助詞」は ko10 から外した');
  eq(hit('勤労について考えた。','do').includes('do24'), true, 'v1.46：メモ「勤労」→ do24');
  eq(hit('伝言を覚えておいて伝えられた。','ji').includes('ji130'), true, 'v1.46：メモ「伝言」→ ji130');
  eq(hit('合同学習に参加した。','gy').includes('gy19'), true, 'v1.46：メモ「合同学習」→ gy19');
}

console.log(`${n - ng} / ${n} OK`);
process.exit(ng ? 1 : 0);
