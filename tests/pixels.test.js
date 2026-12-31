'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {maps,swatch,icon}=require('../docs/pixels.js');

// The renderer ignores spaces and uses the longest row as the viewBox width.
function silhouette(name){
  const rows=maps[name].trim().split('\n').map(row=>row.replaceAll(' ',''));
  const width=Math.max(...rows.map(row=>row.length));
  return rows.map(row=>row.padEnd(width,'.').replace(/[^.]/g,'#'));
}

test('Every sprite uses defined colours and renders visible pixels',()=>{
  for(const [name,map] of Object.entries(maps)){
    for(const code of new Set(map.replace(/[.\s]/g,''))){
      assert.ok(swatch[code],name+' has an unknown colour '+code);
    }
    assert.match(icon(name),/<path fill="#[0-9a-f]{6}"/i,name);
  }
});

test('Both sides of each weapon follow the diagonal of its handle',()=>{
  for(const name of ['sword','axe','dagger','hammer','staff']){
    const rows=silhouette(name),last=rows.length-1;
    assert.equal(rows[0].length,rows.length,name);
    rows.forEach((row,y)=>{
      for(let x=0;x<row.length;x++){
        assert.equal(row[x],rows[last-x][last-y],name+' at '+x+','+y);
      }
    });
  }
});

test('Front-facing monsters, equipment and portraits have centred outlines',()=>{
  // Leave the Knight's plume and the tip of the Rogue's hood free to one side.
  const start={knight:7,rogue:3};
  for(const name of ['ghost','wraith','eye','slime','bat','goblin','skull','devil','potion',
    'stag','warden','wyrm','ember','crossed','charm','crest','mask','bell','fang','paladin','sorcerer','cleric','assassin','artificer','lock','knight','rogue','alchemist','necromancer']){
    silhouette(name).forEach((row,y)=>{
      if(y>=(start[name]||0))assert.equal(row,[...row].reverse().join(''),name+' row '+y);
    });
  }
});

test('The ghost ends in four equal folds at the same height',()=>{
  const folds=silhouette('ghost').at(-1).match(/#+/g);
  assert.equal(folds.length,4);
  assert.equal(new Set(folds).size,1);
});
