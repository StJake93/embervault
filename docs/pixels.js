'use strict';
const Pixels = (()=>{
const swatch={
  k:'1c1329',d:'342141',p:'52366b',v:'7558a8',V:'9771df',l:'c9acff',L:'f0dfff',
  w:'fffdf0',s:'e1f4ff',i:'9cc8e6',b:'577eab',a:'345078',m:'1b304e',
  h:'402431',t:'723334',f:'a4502b',o:'df7925',y:'ffba31',Y:'ffe683',j:'fff2bc',
  q:'822044',r:'c12241',R:'f13a49',e:'ff7760',E:'ffb49b',
  z:'143945',g:'126358',G:'279659',n:'68cb47',N:'a4e849',x:'e6ff90',
  c:'22acca',C:'59e7f0',u:'beffff',B:'357bbe',F:'445c85'
};
const maps={
crossed:`
kss..........ssk
ksis........sisk
.ksiB......Bisk.
..ksiB....Bisk..
...ksiB..Bisk...
....ksiBBisk....
.....ksissk.....
..k...kssk...k..
.kyk..BssB..kyk.
..kykBissiBkyk..
...kyiskksiyk...
...kyyk..kyyk...
..kokkykkykkok..
.kok..kk.kk.kok.
kyk..........kyk
kk............kk`,
broken:`
...........kkkkk
...........ksssk
..........ksibak
.........ksibak.
........kssbak..
....r...kabak...
...r...r.kk.....
.k...rr......r..
kyk..kkk..rr....
.kykkssk........
..kyibak........
..koyak.........
.kokkyk.........
kok..kyk........
yk....k.........`,
coin:`
...kkkkk
..kyYYYyk
.kYyyoyyyk
kyYoyYyoyok
kyYoYYyoyok
kyYoyYyoyok
kyYoyYyoyok
kyYoYYYoyok
.kyyoooyok
..koyyyok
...kkkkk`,
fire:`
.............y
.............oy
......o.....ooy
...........oooy...y
...........ooyo
..........ooYyo
.......r..oyYyoo..o
.......o.oyYYyyo..o
......oooyYjYYyo..oo
......ooyYYjYYyoo.oo
.....ooyYYjjjYyooooy
.....oyyYjjjjYYyoyyo
....ooyYYjjwjjYYYYyo
....oyYjjjwwwjjYYyyo
....oyYjjwwwwwjjYyo
.....oyYjjwwwjjYyoo
...kkkoyYjjjjjYyokkk
..kfofkkoyYYYyokkfofk
.kfooyofkkkkkkfoooytfk
.kyyoofoffffoofyyoooftk
..kkfftkhkkhktffkkttkk
....kkhfkktffthhkk
..kkkooftthhttffotkkk
.koyyofkkhhhhkkfyoyofk
.kfotkk........kkftook
..kkk............kkkk`,

slime:`
.............kkkkkkk
..........kkkzzgggzzkkk
........kkzggGnnnnnGGgzk
.......kzgGnnNNNNNNNnnGzk
......kzGnnNNNxxxxNNNnnGzk
.....kgGnnNxxNNNNNNNNNnnGzk
.....kgGnNwwxNNNNNNNNNnnGgk
....kzGnNwwNNNNNNNNNNNnnGgzk
....kgGnNxxNNNNNNNNNNnnnnGzk
...kzGnnNNNNNNNNNNNNnnnnnGgzk
...kgGnnNNNNNNNNNNnnnnnnnGGzk
..kzgGnnNkkknnnnnnnnnkkknnGgk
..kgGnnnnkkkkGnnnnnGkkkknnGgzk
.kzgGnnnnkYYkkGnnnGkkYYknnGGgk
.kgGGnnnnkYwYkGnnnGkYwYknnGGgzk
.kgGGnnnGkkkkkGnnnGkkkkkGnGGggk
kzgGGnnnnGGGGnnnnnnnGGGGGnGGggzk
kzggGGnnnnggggggggggggGnnGGGGgzk
kzggGGGnnngkkkkkkkkkkgGnGGGGggzk
kzgggGGGnnGkwkkrrkkwkgGGGGGgggzk
.kzggggGGGGGkkrrrrkkgGGGGggggzk
.kzzggggGGGGggkkkkggGGGggggzzzk
..kkzzzgggggggggggggggggzzzzkk
....kkkzzzzgggggggggzzzzkkkk
.......kkkkzzzzzzzzzkkkk
...........kkkkkkkkk`,
bat:`
................kk........kk
...............kvk........kvk
.....kk.......kvVk........kVvk.......kk
....kpk.......klVvk..kk..kvVlk.......kpk
...kpvkk......kvVlkkkkkkkkllvk......kkvpk
..kpVVvpkkk...kpVvvVllllVvvVpk...kkkpvVVpk
..kvvppVvvpk..kkpvVlllVlVVvpkk..kpvvVppvvk
.kpvppppvVvpk.kpvVVVVVVVVVVvpk.kpvVvppppvpk
.kvkppdpppvVvkkpvVvvVVVVvvVvpkkvVvpppdppkvk
kvkppddppppvVVvpvVvvvvvvvvVvpvVVvppppddppkvk
kvkpddppkpppvVvvpkppvvvvppkpvvVvpppkppddpkvk
kpkdddpkvkkppvvpkyykkppkkyykpvvppkkvkpdddkpk
kkddddpkppkkpvvpkYwykkkkYwYkpvvpkkppkpddddkk
kkdkkkpkdpdkppppdkkkkddkkkkdppppkd pdkpkkkdkk
kdk..kkkdddkkpppddddkkkkddddpppkkdddkkk..kdk
kk.....kkddkkpdpdkwwkkkkwwkdpdpkkddkk.....kk
k.......kkdk.kddpdk wkrrkwkdpddk.kdkk.......k
.........kk...kddpdk krrkkdpddk...kk
..........k....kkdppddddppdkk....k
.................kkkppppkkk
.................kvppkkppvk
.................kkvk..kvkk
...................k....k`,
potion:`
...........kkkkkkkkkk
..........ktyYyooyoofk
..........kfYyoffofofk
...........kfoffofftk
..........kkhhhhhhhhkk
.........kwsssssssssibk
.........kiwwiiiiiibbbk
..........kkbbbbbbbbkk
...........kwsibbbiak
...........kwsi...ibk
..........kkwsi...ibkk
........kkwis i....ibiikk
......kkwwisi......isibakk
.....kwwisi.........isiiabk
....kwsis....eerrr...iswibak
....ksiss.rRReeeeRRRrRrsiibk
...kwsisRReeeeeRRRReeerRribbk
...kwisReeeeeRRRRRRRRRRRribak
...ksieeEwwwRRRRRRRRRRRrribak
...ksieEwwwERRRRReeRRRRrrrbak
...kiieEwwERRRRRRRRRRRrrrqbak
...kbireEERRRRRRRRRRRrrrqqbak
...kabrrRRRRRRRRRRRrrrrqqqiak
....kbirrRRRRRRRRrrrrrqqqibk
....kaibrRRRrrrrrrrrqqqqibak
.....kbiqrrrrrrrrqqqqqqiibk
......kaibqqqqqqqqqqqbiibk
.......kkaibbbbbbbbbiibkk
.........kkaiiiiiiibbkk
...........kkkkkkkkkk`,
ghost:`
...........kkkkkkkkk
.........kkbiissssiikk
.......kkbissswwwwssiikk
......kbisswwwwwwwwwwsisk
.....kbisswwwwwwwwwwwwssik
.....kisswwwwwwwwwwwwwwsik
....kbsswwwwwwwwwwwwwwwwsik
....kisswwwkkkkkkkkkkkwwsik
....kiswwwkmmmaaaaammmkwssik
....kiswwkmmmmmmmmmmmmmkwsik
....kiswwkmmkkmmmmmkkmmkwsik
....kiswwkmkCCkmmmkCCkmkwsik
...kbsswwkmkuukmmmk uukmkwssik
...kiswwwkmmkkmmmmmkkmmkwwsik
..kbisswwwkmmmmkkkmmmmkwwssibk
.kbiswwwswwkkkkmmmkkkkwwswwsibk
kbisswssissswwwwwwwwwsssisswsibk
kisssikbiiisssssssssssiiibkisssik
kibkk.kaabiiiiiiiiiiiiibbak.kkbik
kk....kbbaabbbiiiiiibbaabbk....kk
......kibbbbaaabbbb aaabbbbk
.....kiiibbbbaaaaaabbbbiik....kk
.....kibbbbbbbbbbbbbbbbibkkkkkik
....kibbaakbiibbbkkbibbbiiiiiik
....kbakk.kbibbbk..kkbaaaaabbk
....kk....kbabkk.....kkkkkkkk
..........kbkk
..........kk`,
skull:`
.........kkkkkkkkkkk
.......kkbbbbssssbbbkk
.....kkbisswwwwwwwwsbbkk
....kbiswwwwwwwwwwwwwibak
...kbisswwwsswwwwwwwwsibak
...kiswwwssiwwwwwwwwsssiak
..kbsswwwwwwwwwwwwwwwwssibk
..kiswwwwwwwwwswwwwwwwwssbk
..kiswwwwwwwssiwwwwwwwwssbk
..kiswwwssssibisssssswwisak
..kbiswwiissssswwssiiswibak
...kbiikkkkksssssikkkkkiik
...kaikkdkkkkiiiikkkdkkkak
...kbkkkkrrkkkiikkkrrkkkkk
...kikkkrYYrkkiikkrYYrkkbk
...kibkkkrrkkkiikkkrrkkibk
...kwiikkkkkiikkikkkkkiisk
...kbssiiiisikkkkisssissak
....kkkbisssskbbkssssibkk
.......kaisssssssssssbk
.......kbiwswkwskwswwbk
.......kaiskwkwskwksibk
.......kabiibibibibibak
........kkabbbbbbbbak k
..........kkkkkkkkkk`,
eye:`
.k.............................k
kpk...........................kpk
kvpk.........................kpvk
kVvpk.........kkk...........kpvVk
kvVvpk......kkVvVkk........kpvVvk
kpvVVpk..kkkVVlllVVkkk...kkvVVvpk
.kpvVVVkkVVVvvvvVvvVVVkkkVVVVvpk
.kppvvVVVvvppppppppppvvVVVvvppk
..kkppvvvppkkkkkkkkkkppvvvppkk
....kkpppkksswwwwwwsskkpppkk
....kpvpkswwwwrrrrwwwwskpvp k
...kpvvkswwwwryyyyrwwwwskvvpk
...kVvpkswwwryYkkYyrwwwwkpvVk
...kVvpkiww ryYkkkkYyrwwwikpvVk
...kvvpkiswryYkkkkYyrwwikpvvk
...kpvvkbiswryYkkYyrwsibkvvpk
....kpvpkbiswryyyyrwsibkpvpk
...kkppppkkbiirrrriibkkppppkk
..kpvvvppppkkkkkkkkkkppppvvvpk
.kvVppkkpppvvvvvvvvvvpppkkppVvk
.kvkk..kkpppppvvvvpppppkk..kkvk
.kk......kpppkkkkkkkkppk......kk
.........kpvk........kvpk
........kvpk..........kpvk
........kk..............kk`,
devil:`
....kk....................kk
...kok....................kok
..koYk....................kYok
..kyok....................koyk
.koYfk....................kfYok
.koyfk.......kkkkkk.......kfyok
.kfyofk...kkkRReeRRkkk...kfoyfk
.ktfoyfkkkreRRRRRRRReRkkkfyoftk
..ktfyyofkRRRRReeRRRRkfoyyftk
..khtfoofRRRRRRRRRRRRRRfooftk
...kkhffrRRrrrRRrrrRRRrrffhkk
.kkkrrrRRrrqqrrrrrrqqrrRRrrrkkk
krrRrrRRrrrrrrqrrqrrrrrrRRrrRrrk
.krqrrrRrkkkrrrrrrrrkkkrRrrrqrk
..kkqqrRrkyykkrrrrkkyykrRrqqkk
....kqrRrkoYyykkkk yyYokrRrqk
....kqrrrqkkYYykk yYYkkqrrrqk
....kqrRrrqqkkrrrrkkqqrrRrqk
....kqrrRRrrrqkkk kqrrrRRrrqk
.....kqrrrkkkkkkkkkkkrrrqk
.....kqqrrkwskkkkkkswkrrqqk
......kqqqrkwkkqqkkwk rqqqk
.......kkqqrkkrrrrkkrqqkk
.........kkqqrrrrrrqqkk
...........kkqqqqqqkk
.............kkkkkk`,
goblin:`
...........kkkkkkkk
.........kkgGnnnnGgkk
.......kkgGnNNNNNNnGgkk
......kzGnnNNNNNNNNnnGzk
.....kzGnNNNNNNNNNNNNnGzk
kk...kgGnNNNNNNNNNNNnnGgk...kk
knkkkzGnNnnnnnNNNnnnnnGGzkkknk
kGnnnnnnGGnnnnnnnnnnGGnnnnnnGk
.kGnGgGGnnnGGnnnnGGnnnGGgGnGk
.kGgzzGngkkkGGnnGGkkkgnGzzgGk
..kgzzgnkyyykkGGkkyyykngzzgk
...kgggnkYYkYkGGkYkYYkngggk
....kkzgkkkkknnnnkkkkkgzkk
......kgGggGnNNNNnGggGgk
......kgnnnGggGGggGnnngk
......kgGnwGgkkkkgGwnGgk
.......kgnwwkkkkkkwwngk
.......kzGkkkkrrkkkkGzk
........kzgGGGGGGGGgzk
.........kkzggggggzkk
...........kkkkkkkk`,
heart:`
..kkkkk...kkkkk
.krrrrrk.krrrrrk
kreEEeRRkRRReRRrk
krEwwERRRRRRRRRrk
krEwERRRRRRRRRRrk
kreERRRRRRRRRRrrk
krRRRRRRRRRRRrrqk
.kRRRRRRRRRRrrqk
..krRRRRRRRrrqk
...krRRRRRrrqk
....krRRRrrqk
.....krrrrqk
......krqqk
.......kqk
........k`,
fist:`
......kkk
...kkkEEekkk
..kEEkEEkEEkkk
..kEEkEEkEEkEek
..kEekEekEekEek
..keekekkeekefk
.kkeeekEEkkkefk
keekkkkEeEEekk
keEEEEEeeeeefk
kfeeeeefffftfk
.ktfffftttttk
..kttffffftk
..kkkkkkkkkk`,
deck:`
...kkkkkkkkkkk
..kssssssssssk
.kwwwwwwwwwwsk
kwFbbbbbbbfkik
ksbmmmmmmmbkik
ksbmmaVammbkik
ksbmaVlVambkik
ksbmVlwlVmbkik
ksbmaVlVambkik
ksbmmaVammbkik
ksbmmmmmmmbkik
ksFbbbbbbbFkik
ksssssssssskik
kkkkkkkkkkkik
kbbbbbbbbbbk
kkkkkkkkkkk`,
sound:`
......w
.....ww...w
....www....w
...wwww..w..w
wwwwwww...w.w
wwwwwww...w.w
wwwwwww...w.w
wwwwwww..w..w
...wwww....w
....www...w
.....ww
......w`,
quiet:`
......w
.....ww
....www
...wwww..w...w
wwwwwww...w.w
wwwwwww....w
wwwwwww...w.w
wwwwwww..w...w
...wwww
....www
.....ww
......w`,
book:`
.wwwww...wwwww.
.wYYYYw.wYYYYw.
.wyyYYwwwwwYYw.
.wYYYYYwYYYYYw.
.wyyYYywyyyYYw.
.wYYYYYwYYYYYw.
.wyyyYYwYYyyyw.
.wYYYYYwYYYYYw.
.wwwwwwwwwwwww.
w......w......w
wwwwwwwwwwwwwww
......www`,
restart:`
......wwwwww....
w...wwwwwwwww...
ww.wwww..wwwww..
wwwwww.....wwww.
wwwww.......www.
wwwwww.......www
wwwwwww......www
.............www
.............www
.............www
............www.
.www........www.
..www......www..
..wwwww..wwwww..
....wwwwwwww....
.....wwwwww.....`,
anvil:`
......y..y.
....y..Y...Y...Y
......Y..y...Y
.........Y.
.kkkkkkkkkkk.kkkkkk
.kiiiiissssskwwwwsk
.kaabbbbbbbbssssik
kkbbbbbbbbbbiiibk
kbbbbbaaaaaaakkk
.kkkbaaaaaabk
....kaaaabbk
.....kabbak
....kabbbbak
...kbiiiibbbk
..kiiiiiiiiibk
..kkkkkkkkkkkk`,
boot:`
........kkkkkkkkk
.......kjYYYYYyok
.......kyyyyyoofk
......kkkkkkkkkk
kkk..kfyyoooffk
.....kfyooffftk
.kkk.kjYyyooftk
....kfooooyyofk
kk..kfofffoooykkk
...kooyyfffffyoookk
...kffooyyfffoyYYyok
...kttffoooooooooofk
...kffkttttttttttttk
...kkk.kkkkkkkkkkkk`,
C:`
.....kkk
....kkkkk
...kkkkkkk
...kkkkkkk
....kkkkk
..kkkkkkkkk
.kkkkkkkkkkk
kkkkkkkkkkkkk
kkkkkkkkkkkkk
kkkkkkkkkkkkk
.kkkkkkkkkkk
..kkk.k.kkk
.....kkk
....kkkkk`,
S:`
......k
.....kkk
....kkkkk
...kkkkkkk
..kkkkkkkkk
.kkkkkkkkkkk
kkkkkkkkkkkkk
kkkkkkkkkkkkk
kkkkkkkkkkkkk
.kkkkkkkkkkk
..kkk.k.kkk
.....kkk
....kkkkk`,
D:`
.....r
....rrr
...rrrrr
...rrrrr
..rrrrrrr
.rrrrrrrrr
rrrrrrrrrrr
.rrrrrrrrr
..rrrrrrr
...rrrrr
...rrrrr
....rrr
.....r`,
H:`
..rrr...rrr
.rrrrr.rrrrr
rrrrrrrrrrrrr
rrrrrrrrrrrrr
rrrrrrrrrrrrr
rrrrrrrrrrrrr
.rrrrrrrrrrr
..rrrrrrrrr
...rrrrrrr
....rrrrr
.....rrr
......r`
};
function sword(){
  // Colour the two faces of a longsword separately, then outline its silhouette.
  const p=Array.from({length:36},()=>Array(36).fill('.'));
  for(let y=0;y<36;y++)for(let x=0;x<36;x++){
    const u=x-y, v=x+y-35;
    let ink;
    if(u>=-13&&u<=31&&Math.abs(v)<=4&&x<=33&&y>=2){
      ink=['b','w','w','u','C','c','B','B','a'][v+4];
      if(u===20||u===19||u===0||u===4||u===3)ink=v<0?'w':v<=2?'s':'c';
      if(v===0 && u<14)ink='u';
      if(v===0 && u<0)ink='C';
      if(u>26&&v>=0)ink=v<2?'w':'C';
    }
    if(u>=-27&&u<=-13&&Math.abs(v)<=2)ink=v===-2?'v':(u+28)%4<2?'t':'f';
    if(u>=-16 && u<=-12 && Math.abs(v)<=13)ink=['t','f','o','y','Y'][u+16];
    if(Math.abs(v)>=11 && Math.abs(v)<=14 && u>=-15 && u<=-9)ink=u<-12?'f':u===-9?'Y':'y';
    if(Math.abs(v)+Math.abs(u+14)<=6)ink=['u','C','C','b','B','f','Y'][Math.abs(v)+Math.abs(u+14)];
    if(Math.abs(u+27)+Math.abs(v)<=4)ink=u<=-29?'o':v<0?'Y':'y';
    if(ink)p[y][x]=ink;
  }
  return p.map((line,y)=>line.map((px,x)=>px!=='.'?px:[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>p[y+a]?.[x+b] && p[y+a][x+b]!=='.')?'k':'.').join('')).join('\n');
}
maps.sword=sword();
const cache={};
function icon(name,cls='',palette={}){
 const key=name+JSON.stringify(palette);
 if(!cache[key]){
  const grid=maps[name].trim().split('\n').map(row=>row.replaceAll(' ',''));
  const width=Math.max(...grid.map(r=>r.length)),height=grid.length;
  const paths={};
  grid.forEach((line,y)=>{
   for(let x=0;x<line.length;){
    const code=line[x];let n=1;
    while(line[x+n]===code)n++;
    const tone=palette[code]||swatch[code];
    if(tone)paths[tone]=(paths[tone]||'')+'M'+x+' '+y+'h'+n+'v1h-'+n+'z';
    x+=n;
   }
  });
  cache[key]='viewBox="0 0 '+width+' '+height+'" shape-rendering="crispEdges" aria-hidden="true">'+Object.keys(paths).map(col=>'<path fill="#'+col+'" d="'+paths[col]+'"/>').join('')+'</svg>';
 }
 return '<svg class="px '+cls+'" '+cache[key];
}
function info(c){
 const n=Vault.val(c);
 if(c[0]==='D')return ['Sword','sword',n>=9?{C:'eda7ff',c:'b577ff',B:'8950ca',u:'fbe7ff'}:n<=4?{C:'cbdeea',c:'9db8d2',B:'6382af'}:{}];
 if(c[0]==='H')return ['Potion','potion',{}];
 if(c[0]==='S'){
   if(n<=5)return ['Ghost','ghost',{}];
   if(n<=9)return ['Bat','bat',{}];
   if(n<=12)return ['Watcher','eye',{}];
   return ['Wraith','devil',{R:'9166e0',r:'654bbb',q:'432b7d',e:'cdb2fa',o:'5486e0',y:'67dcff',Y:'e9fbff',f:'393476'}];
 }
 if(n<=5)return ['Slime','slime',{}];
 if(n<=9)return ['Goblin','goblin',{}];
 if(n<=12)return ['Skull','skull',{}];
 return ['Demon','devil',{}];
}
function emblem(){
 const type={
 E:['11111111','11111111','01100001','01100000','01111110','01111110','01100000','01100001','11111111','11111111'],
 M:['111000111','111101111','011111110','011111110','011010110','011000110','011000110','011000110','111000111','111000111'],
 B:['11111110','11111111','01100011','01100011','01111110','01111111','01100011','01100011','11111111','11111110'],
 R:['11111110','11111111','01100011','01100011','01111111','01111110','01101100','01100110','11100111','11100111'],
 V:['111000111','111000111','011000110','011000110','011000110','011000110','001101100','001111100','000111000','000010000'],
 A:['000111000','001111100','001101100','011000110','011000110','011111110','011111110','011000110','111000111','111000111'],
 U:['111000111','111000111','011000110','011000110','011000110','011000110','011000110','011000110','011111110','001111100'],
 L:['11100000','11100000','01100000','01100000','01100000','01100000','01100001','01100001','11111111','11111111'],
 T:['11111111','11111111','10011001','00011000','00011000','00011000','00011000','00011000','00111100','00111100']};
 let x=0,path='';
 for(const ch of 'EMBERVAULT'){
   const glyph=type[ch];
   glyph.forEach((row,y)=>{for(const m of row.matchAll(/1+/g))path+='M'+(x+m.index)+' '+y+'h'+m[0].length+'v1h-'+m[0].length+'z'});
   x+=glyph[0].length+1;
 }
 const wing='<path fill="#b55325" d="M-4 6h-11V5h-4V4h-5v1h2v1h3v1h4v1h3v1h4V8h2V7h2z"/><path fill="#ffb235" d="M-4 5h-11V4h-4V3h-5v1h2v1h3v1h4v1h3v1h4V7h2V6h2z"/><path fill="#ffe796" d="M-15 5h10v1h-10zM-23 3h4v1h-4z"/><path fill="#e07226" d="M-18 8h4v1h2v1h3v1h-5v-1h-2V9h-2z"/>';
 const star='<path fill="#ffe793" d="M0 0h1v2h1v1h1v1H2v1H1v2H0V5h-1V4h-1V3h1V2h1z"/>';
 return '<svg viewBox="-26 -3 '+(x+50)+' 18" role="img" aria-label="Embervault" shape-rendering="crispEdges"><defs><path id="letters" d="'+path+'"/><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff6b7"/><stop offset=".32" stop-color="#ffe174"/><stop offset=".50" stop-color="#ffca4c"/><stop offset=".51" stop-color="#ffad26"/><stop offset=".85" stop-color="#ff962b"/><stop offset="1" stop-color="#ed7025"/></linearGradient></defs><g>'+wing+'</g><g transform="translate('+(x-1)+' 0) scale(-1 1)">'+wing+'</g><use href="#letters" y="2" stroke="#130e20" stroke-width="2" fill="#130e20"/><use href="#letters" y="1.6" fill="#802833"/><use href="#letters" y=".9" fill="#b9441c"/><use href="#letters" fill="url(#gold)"/><g transform="translate(5 -3) scale(.8)">'+star+'</g><g transform="translate('+(x-5)+' 7) scale(.65)">'+star+'</g></svg>';
}
return {icon,info,emblem};
})();
