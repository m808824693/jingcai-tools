// 定时抓取：500彩票网竞彩五玩法 -> data/matches.json；快照追加 data/snapshots.json（初赔=首次抓取）
import fs from 'node:fs';
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'};
async function get(url,enc='utf-8'){const r=await fetch(url,{headers:UA});if(!r.ok)throw new Error(url+' '+r.status);const b=Buffer.from(await r.arrayBuffer());return new TextDecoder(enc).decode(b);}
const attr=(s,k)=>{const m=s.match(new RegExp(k+'="([^"]*)"'));return m?m[1]:'';};
async function main(){
 const html=await get('https://trade.500.com/jczq/?playid=312&g=2','gbk');
 const parts=html.split('<tr');const rows=[];let cur=null;for(const p of parts){if(p.includes('data-matchnum')){cur=p;rows.push(cur);}else if(cur){rows[rows.length-1]+=p;}}
 const matches=[];
 for(const row of rows){
  const head=row.slice(0,row.indexOf('>'));
  const odds={};
  for(const m of row.matchAll(/data-type="(nspf|spf|jqs|bf|bqc)" data-value="([^"]*)" data-sp="([\d.]+)"/g)){
    (odds[m[1]]??={})[m[2]]=parseFloat(m[3]);
  }
  const ranks=[...row.matchAll(/<i title="(\d+)">\[\d+\]<\/i>/g)].map(x=>+x[1]);
  const score=(row.match(/class="score"[^>]*>(\d+:\d+)</)||[])[1]||null;
  matches.push({code:attr(head,'data-matchnum'),date:attr(head,'data-processdate'),kickoff:attr(head,'data-matchdate')+' '+attr(head,'data-matchtime'),
   league:attr(head,'data-simpleleague'),home:attr(head,'data-homesxname'),away:attr(head,'data-awaysxname'),
   homeRank:ranks[0]??null,awayRank:ranks[1]??null,handicap:parseInt(attr(head,'data-rangqiu'))||0,
   single:/nspfdg:1/.test(attr(head,'data-subactive')),ended:attr(head,'data-isend')==='1',score,odds});
 }
 if(!matches.length)throw new Error('no matches parsed');
 // 皇冠亚盘（懂球帝，尽力匹配，失败留空）
 try{ await crown(matches);}catch(e){console.log('crown skip',e.message);}
 const now=new Date().toISOString();
 fs.mkdirSync('data',{recursive:true});
 fs.writeFileSync('data/matches.json',JSON.stringify({updatedAt:now,matches},null,1));
 let snaps=[];try{snaps=JSON.parse(fs.readFileSync('data/snapshots.json'));}catch{}
 const last=snaps[snaps.length-1];
 if(!last||Date.now()-Date.parse(last.at)>25*60e3){
   snaps.push({at:now,odds:Object.fromEntries(matches.map(m=>[m.date+m.code,{jqs:m.odds.jqs,nspf:m.odds.nspf,crown:m.crown||null,score:m.score}]))});
   snaps=snaps.slice(-3000);
   fs.writeFileSync('data/snapshots.json',JSON.stringify(snaps));
 }
 console.log('ok',matches.length,'matches',now);
}
async function crown(matches){
 const html=await get('https://m.dongqiudi.com/match/12');
 // 页面内嵌JSON含 match_id 与队名，粗匹配
 const ids=[...html.matchAll(/"match_id":(\d+)[^}]*?"team_A_name":"([^"]+)"[^}]*?"team_B_name":"([^"]+)"/g)];
 for(const m of matches){
   const hit=ids.find(x=>x[2].includes(m.home.slice(0,2))&&x[3].includes(m.away.slice(0,2)));
   if(!hit)continue;
   const y=await get('https://m.dongqiudi.com/yapan/'+hit[1]);
   const row=y.split('皇')[1]; if(!row)continue;
   const nums=[...row.slice(0,2000).matchAll(/>([\d.]+)</g)].map(x=>parseFloat(x[1])).filter(n=>n>0&&n<10);
   if(nums.length>=3)m.crown={raw:nums.slice(0,6)};
 }
}
main().catch(e=>{console.error(e);process.exit(1);});
