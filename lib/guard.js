'use strict';

function credentials({uid, user_access_token, tokenExpiresAt}) {
  return {uid, user_access_token, tokenExpiresAt};
}

function rooms(maps, areas, choices) {
  const active = (maps || []).filter(m => [true, 1, '1'].includes(m.mapIsCurrentMap));
  if (active.length !== 1 || !choices.length) throw Error('Carte active ou pièce manquante');
  const map = String(active[0].mapid);
  const ids = choices.map(({id}) => {
    const key = String(id?.zoneid);
    if (String(id?.mapid) !== map || !/^\d+$/.test(key) ||
        !(areas || []).some(a => String(a.mapid) === map && String(a.zoneid) === key)) {
      throw Error('Pièce obsolète ou carte différente. Sélectionnez à nouveau la pièce.');
    }
    return key;
  });
  return [...new Set(ids)].join(',');
}

function diagnostic(bot, maps, areas) {
  const cls = String(bot?.deviceClass || '');
  return {
    classe: /^[a-z0-9]{6}$/i.test(cls) ? cls : 'inconnue',
    T50ProOmni: ['cuoipb', 'elrxgb'].includes(cls),
    V2: bot?.is950type_V2?.() ?? null,
    parPiece: bot?.hasSpotAreaCleaningMode?.() ?? null,
    parCoordonnees: bot?.hasCustomAreaCleaningMode?.() ?? null,
    cartes: maps?.length || 0,
    pieces: areas?.length || 0
  };
}
module.exports = {credentials, rooms, diagnostic};
