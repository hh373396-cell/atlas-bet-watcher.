(function (root) {
  'use strict';
  const normalize = function (name) { return root.AtlasEventMatch.normalize(name); };
  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function prepare(payload, homeName, awayName) {
    const matches = Array.isArray(payload && payload.matches) ? payload.matches : [];
    const homeId = normalize(homeName);
    const awayId = normalize(awayName);
    if (!homeId || !awayId || homeId === awayId) throw Error('Nombres de equipos no válidos.');
    const teams = new Set();
    const fixtures = [];
    for (const match of matches) {
      const home = normalize(match && match.team1);
      const away = normalize(match && match.team2);
      if (!home || !away) continue;
      teams.add(home);
      teams.add(away);
      const score = Array.isArray(match.score) ? match.score : (match.score && match.score.ft);
      const date = validDate(match.date) ? match.date : null;
      const scored = Array.isArray(score) && score.length === 2 &&
        score.every(function (value) { return Number.isInteger(Number(value)) && Number(value) >= 0; });
      fixtures.push({
        fixture: { date: date ? date + 'T12:00:00Z' : '', status: { short: date && scored ? 'FT' : 'NS' } },
        teams: { home: { id: home, name: match.team1 }, away: { id: away, name: match.team2 } },
        goals: { home: scored ? Number(score[0]) : null, away: scored ? Number(score[1]) : null }
      });
    }
    if (!teams.has(homeId) || !teams.has(awayId)) throw Error('La fuente histórica no contiene a ambos equipos.');
    return {
      fixtures: fixtures,
      homeId: homeId,
      awayId: awayId,
      season: payload.name || 'OpenFootball 2025/26',
      completed: fixtures.filter(function (fixture) { return fixture.fixture.status.short === 'FT'; }).length,
      source: 'openfootball/football.json',
      license: 'CC0-1.0'
    };
  }
  function leagueCode(tournament, country) {
    const t = normalize(tournament || '');
    const c = normalize(country || '');
    if (t.includes('laliga') || (t.includes('primeradivision') && c === 'spain') || t.includes('spainprimeradivision') || t.includes('espanaprimeradivision') || t.includes('primeradivisionspain')) return 'es1';
    if ((t.includes('premierleague') && c === 'england') || t.includes('englishpremier') || t.includes('englandpremier') || t.includes('premierleagueengland') || t.includes('englandpremierleague')) return 'en1';
    if ((t.includes('bundesliga') && c === 'germany') || t.includes('germanbundesliga') || t.includes('deutschebundesliga') || t.includes('bundesligagermany') || t.includes('germanybundesliga')) return 'de1';
    if ((t.includes('seriea') && c === 'italy') || t.includes('italianseriea') || t.includes('italyseriea') || t.includes('serieaitaly')) return 'it1';
    if ((t.includes('ligue1') && c === 'france') || t.includes('frenchligue1') || t.includes('franceligue1') || t.includes('ligue1france')) return 'fr1';
    return null;
  }
  function seasonGap(startTime, historyStartYear) {
    const date = new Date(startTime);
    if (!Number.isFinite(date.getTime())) return null;
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const seasonStart = month >= 7 ? year : year - 1;
    return seasonStart - (historyStartYear === undefined ? 2025 : historyStartYear);
  }
  root.AtlasOpenFootball = { prepare: prepare, seasonGap: seasonGap, leagueCode: leagueCode };
})(globalThis);
