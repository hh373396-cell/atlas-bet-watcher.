import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/event-match.js';
const find=globalThis.AtlasEventMatch.find;
const selected={participant1Name:'FC Barcelona',participant2Name:'Real Madrid',startTime:'2026-12-22T20:00:00Z'};
const fixture=(home='Barcelona',away='Real Madrid',date='2026-12-22T20:15:00Z')=>({teams:{home:{name:home},away:{name:away}},fixture:{date}});
test('matches normalized exact participants and close kickoff',()=>assert.ok(find(selected,[fixture()])));
test('allows reversed provider participant ordering',()=>assert.ok(find(selected,[fixture('Real Madrid','Barcelona')])));
test('does not use fuzzy substring matching',()=>assert.equal(find(selected,[fixture('Barcelona B','Real Madrid')]),null));
test('rejects kickoff more than six hours away',()=>assert.equal(find(selected,[fixture('Barcelona','Real Madrid','2026-12-23T05:00:01Z')]),null));
test('rejects missing or invalid event time',()=>assert.equal(find({...selected,startTime:''},[fixture()]),null));
test('normalizes accents and common club prefixes',()=>{const x={...selected,participant1Name:'Atlético Club',participant2Name:'València CF'},f=fixture('Atletico','Valencia');assert.ok(find(x,[f]))});

test('normalizes known 2025/26 Spanish league source aliases without fuzzy matching',()=>{const n=globalThis.AtlasEventMatch.normalize;for(const [source,feed] of [['CA Osasuna','Osasuna'],['RC Celta de Vigo','Celta Vigo'],['RCD Espanyol de Barcelona','Espanyol'],['Real Betis Balompié','Real Betis'],['Real Sociedad de Fútbol','Real Sociedad'],['Levante UD','Levante'],['Rayo Vallecano de Madrid','Rayo Vallecano'],['Club Atlético de Madrid','Atletico Madrid'],['Deportivo Alavés','Alaves'],['Villarreal CF','Villarreal']])assert.equal(n(source),n(feed),source+' should normalize to '+feed)});
test('does not collapse distinct club identities',()=>{const n=globalThis.AtlasEventMatch.normalize;assert.notEqual(n('Real Madrid'),n('Atlético Madrid'));assert.notEqual(n('Barcelona'),n('Barcelona B'));assert.notEqual(n('Real Betis'),n('Real Sociedad'))});

test('normalizes OpenFootball common source variants without deleting Athletic',()=>{const n=globalThis.AtlasEventMatch.normalize;assert.equal(n('Rayo Vallecano de Madrid'),'rayovallecano');assert.equal(n('RCD Espanyol de Barcelona'),'espanyol');assert.equal(n('Athletic Club'),'athletic');assert.equal(n('Real Betis Balompie'),'realbetis');assert.equal(n('Real Sociedad de Futbol'),'realsociedad')});

test('rejects reversed participant order to prevent swapping home and away probabilities',()=>{const selected={participant1Name:'Liverpool FC',participant2Name:'Manchester United',startTime:'2026-12-22T20:00:00Z'};const reversed=[{teams:{home:{name:'Manchester United'},away:{name:'Liverpool'}},fixture:{date:'2026-12-22T20:00:00Z'}}];assert.equal(find(selected,reversed),null)});

test('removes club abbreviations only when they are standalone prefixes',()=>{const n=globalThis.AtlasEventMatch.normalize;assert.equal(n('CA Osasuna'),n('Osasuna'));assert.equal(n('Cádiz'),'cadiz');assert.equal(n('Cardiff City'),'cardiffcity');assert.equal(n('CD Tenerife'),n('Tenerife'))});
