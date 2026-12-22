import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/event-match.js';
import '../../v2/openfootball-adapter.js';
const a=globalThis.AtlasOpenFootball;
const payload={name:'Spain Primera División 2025/26',matches:[
 {date:'2025-08-15',team1:'Girona FC',team2:'Rayo Vallecano de Madrid',score:{ft:[1,3],ht:[0,1]}},
 {date:'2025-08-16',team1:'Athletic Club',team2:'FC Barcelona',score:[2,1]},
 {date:'2025-08-17',team1:'Real Madrid CF',team2:'Atlético de Madrid',score:{ht:[0,0]}},
 {date:'not-a-date',team1:'Girona FC',team2:'Rayo Vallecano de Madrid',score:{ft:[1,0]}}
]};
test('adapts OpenFootball score objects and score arrays into model fixtures',()=>{const r=a.prepare(payload,'Girona','Rayo Vallecano');assert.equal(r.homeId,'girona');assert.equal(r.awayId,'rayovallecano');assert.equal(r.completed,2);assert.equal(r.fixtures[0].goals.home,1);assert.equal(r.fixtures[1].goals.away,1);assert.equal(r.fixtures[2].fixture.status.short,'NS');assert.equal(r.fixtures[3].fixture.status.short,'NS')});
test('preserves Athletic as a team name during normalization',()=>{const r=a.prepare(payload,'Athletic Club','Barcelona');assert.equal(r.homeId,'athletic');assert.equal(r.awayId,'barcelona')});
test('blocks if selected teams are not both in the historical competition',()=>assert.throws(()=>a.prepare(payload,'Girona','Valencia'),/no contiene a ambos equipos/));
test('computes one-season historical freshness for 2026/27 only',()=>{assert.equal(a.seasonGap('2026-12-22T20:00:00Z'),1);assert.equal(a.seasonGap('2027-08-01T12:00:00Z'),2);assert.equal(a.seasonGap('2025-12-22T20:00:00Z'),0)});

test('maps only explicit supported domestic leagues and rejects cups/ambiguous names',()=>{assert.equal(a.leagueCode('LaLiga',''), 'es1');assert.equal(a.leagueCode('Primera División','Spain'),'es1');assert.equal(a.leagueCode('Premier League','England'),'en1');assert.equal(a.leagueCode('Bundesliga','Germany'),'de1');assert.equal(a.leagueCode('Serie A','Italy'),'it1');assert.equal(a.leagueCode('Ligue 1','France'),'fr1');assert.equal(a.leagueCode('Premier League',''),null);assert.equal(a.leagueCode('UEFA Champions League','Europe'),null)});

test('recognizes provider competition labels when country is embedded in the tournament',()=>{assert.equal(a.leagueCode('Premier League England',''),'en1');assert.equal(a.leagueCode('Bundesliga Germany',''),'de1');assert.equal(a.leagueCode('Serie A Italy',''),'it1');assert.equal(a.leagueCode('Ligue 1 France',''),'fr1');assert.equal(a.leagueCode('Primera Division Spain',''),'es1')});
