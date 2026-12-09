// Sinh lại nguon/hanviet.txt (âm Hán Việt của mọi từ). Chỉ cần chạy khi thêm từ mới; có thể sửa tay hanviet.txt thay vì chạy lại.
// Cần 2 file dữ liệu ngoài (không để trong repo):
//   hanviet.csv   https://github.com/ph0ngp/hanviet-pinyin-wordlist (chữ phồn thể + pinyin -> Hán Việt)
//   cedict_ts.u8  https://www.mdbg.net/chinese/dictionary?page=cc-cedict (giản thể -> phồn thể theo pinyin)
// Chạy: node nguon/tao-hanviet.js <đường dẫn hanviet.csv> <đường dẫn cedict_ts.u8>
const path=require('path');const N=__dirname+'/';const [HVCSV,CEDICT]=process.argv.slice(2);if(!HVCSV||!CEDICT){console.error('Cách dùng: node tao-hanviet.js hanviet.csv cedict_ts.u8');process.exit(1);}
const fs=require('fs');
// --- Hán Việt (phồn thể) ---
const HV=new Map();
fs.readFileSync(HVCSV,'utf8').split(/\r?\n/).slice(1).forEach(l=>{const m=l.match(/^(.),"?\[(.*)\]"?,(.*)$/);if(!m)return;
  const list=m[2].split(',').map(s=>s.trim().replace(/^'|'$/g,''));(HV.get(m[1])||HV.set(m[1],[]).get(m[1])).push({py:m[3].replace('u:','v'),list});});
// --- CEDICT ---
const CE=new Map();let maxLen=1;
fs.readFileSync(CEDICT,'utf8').split('\n').forEach(l=>{if(l[0]==='#')return;const m=l.match(/^(\S+) (\S+) \[([^\]]+)\]/);if(!m)return;
  const syl=m[3].toLowerCase().replace(/u:/g,'v').split(' ');const s=[...m[2]],t=[...m[1]];if(syl.length!==s.length)return;
  (CE.get(m[2])||CE.set(m[2],[]).get(m[2])).push({t,syl});maxLen=Math.max(maxLen,s.length);});
// --- pinyin có dấu -> chuỗi chữ cái + thanh cho từng chữ cái ---
const TM={'ā':'a1','á':'a2','ǎ':'a3','à':'a4','ē':'e1','é':'e2','ě':'e3','è':'e4','ī':'i1','í':'i2','ǐ':'i3','ì':'i4','ō':'o1','ó':'o2','ǒ':'o3','ò':'o4','ū':'u1','ú':'u2','ǔ':'u3','ù':'u4','ǖ':'v1','ǘ':'v2','ǚ':'v3','ǜ':'v4','ü':'v0','ń':'n2','ň':'n3','ǹ':'n4'};
function letters(p){const L=[],T=[];for(const ch of p.normalize('NFC').toLowerCase()){if(TM[ch]){L.push(TM[ch][0]);T.push(+TM[ch][1]);}else if(/[a-z]/.test(ch)){L.push(ch);T.push(0);}}return{s:L.join(''),T};}
const tl=s=>s.replace(/[0-9]/g,'');
function parse(h,p){const C=[...h],P=letters(p);const best={};
  // dp: tại (i chữ, j chữ cái) -> danh sách [trad, syl] ; ưu tiên khớp thanh nhiều nhất
  function go(i,j){const key=i+','+j;if(key in best)return best[key];
    if(i===C.length)return best[key]=(j===P.s.length?{sc:0,seq:[]}:null);
    if(!/\p{Script=Han}/u.test(C[i])){const r=go(i+1,j);return best[key]=r&&{sc:r.sc,seq:[[C[i],null]].concat(r.seq)};}
    let res=null;
    for(let n=Math.min(maxLen,C.length-i);n>=1;n--){const w=C.slice(i,i+n).join('');const es=CE.get(w);if(!es)continue;
      for(const e of es){let jj=j,sc=n>1?0.5*n:0,ok=true;const seq=[];
        for(let k=0;k<n;k++){const b=tl(e.syl[k]);if(P.s.substr(jj,b.length)!==b){ok=false;break;}
          if(HV.has(e.t[k]))sc+=2;const tone=+(e.syl[k].match(/\d/)||[5])[0];const pt=P.T.slice(jj,jj+b.length).find(x=>x>0)||5;if(tone===pt)sc+=1;
          seq.push([e.t[k],e.syl[k]]);jj+=b.length;}
        if(!ok)continue;const r=go(i+n,jj);if(!r)continue;const tot=sc+r.sc;if(!res||tot>res.sc)res={sc:tot,seq:seq.concat(r.seq)};}}
    return best[key]=res;}
  return go(0,0);}
const warn=[];
const FIX={'仿佛':'phảng phất','嗯':'ân','容易':'dung dị','当':'đương','部分':'bộ phận','词汇':'từ vựng'};
const OVR={'圍wei2':'vi','尺chi3':'xích','呆dai1':'ngai','更geng4':'cánh','幕mu4':'mạc','礦kuang4':'khoáng','摸mo1':'mô','繩sheng2':'thằng','種zhong4':'chủng','種zhong3':'chủng','卡ka3':'tạp','刷shua1':'loát','潮chao2':'triều','辰chen2':'thần','刺ci4':'thứ','慰wei4':'úy','受shou4':'thụ','鬆song1':'tùng','讀du2':'độc','切qie1':'thiết','捲juan3':'quyển','卷juan3':'quyển','卷juan4':'quyển','扶fu2':'phù','傭yong1':'dung','率lv4':'suất','油you2':'du','彙hui4':'vựng'};
const NEW={'à':'ò','á':'ó','ả':'ỏ','ã':'õ','ạ':'ọ'};const NEWU={'ý':'úy','ỳ':'ùy','ỷ':'ủy','ỹ':'ũy','ỵ':'ụy'};
const modern=w=>w.split(' ').map(x=>x.replace(/o([àáảãạ])$/,(m,a)=>NEW[a]+'a').replace(/o([èéẻẽẹ])$/,(m,e)=>({'è':'ò','é':'ó','ẻ':'ỏ','ẽ':'õ','ẹ':'ọ'})[e]+'e').replace(/u([ýỳỷỹỵ])$/,(m,y)=>NEWU[y])).join(' ');
function hvOf(h,p){if(FIX[h])return FIX[h];const r=parse(h,p);if(!r){warn.push('KHÔNG KHỚP PINYIN '+h+' '+p);return '';}
  return r.seq.filter(x=>x[1]).map(([t,s])=>{const rows=HV.get(t)||[];
    let m=rows.find(x=>x.py===s)||rows.find(x=>x.py==='*')||rows.find(x=>tl(x.py)===tl(s));
    if(s==='r5')return '';if(OVR[t+s])return OVR[t+s];if(!m&&rows.length){m=rows[0];warn.push('âm gần đúng '+h+' '+t+' '+s+' -> '+m.list[0]);}
    if(!m){warn.push('THIẾU '+h+' '+t+' '+s);return '?';}return m.list[0];}).filter(Boolean).join(' ');}
const words=[];
const rows=f=>fs.readFileSync(N+f,'utf8').split(/\r?\n/).filter(x=>x.trim()&&x[0]!=='#').map(l=>l.split('|'));
for(const f of['hsk4.txt','hsk5a.txt','hsk5b.txt','hsk5c.txt'])rows(f).forEach(x=>words.push([x[0],x[1]]));
for(const f of['bosung4.txt','bosung5.txt'])rows(f).forEach(x=>words.push([x[0],x[1]]));
rows('morong.txt').forEach(x=>words.push([x[2],x[3]]));
const seen=new Set(),out=[];
for(const [h,p] of words){const k=h+'|'+p;if(seen.has(k))continue;seen.add(k);out.push(h+'|'+p+'|'+modern(hvOf(h,p)));}
fs.writeFileSync(N+'hanviet.txt','# Âm Hán Việt: chữ|pinyin|âm Hán Việt (tự sinh từ CC-CEDICT + hanviet-pinyin-wordlist, có thể sửa tay)\n'+out.join('\n')+'\n');
console.log(out.length,'từ;',warn.length,'cảnh báo');console.log(warn.join('\n'));
