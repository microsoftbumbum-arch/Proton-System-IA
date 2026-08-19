import { fetchPublicJson } from '../httpClient.js';
import { withShortCache } from '../cache.js';
import { formatDateTimePtBr, todayInBotTimeZone, addDaysToDateKey, truncate } from '../utils.js';

const REGION_BOUNDS = Object.freeze({
  japan: [24, 46, 122, 146],
  japao: [24, 46, 122, 146],
  brasil: [-34, 6, -74, -34],
  brazil: [-34, 6, -74, -34],
  chile: [-56, -17, -76, -66],
  indonesia: [-11, 6, 95, 141],
  mexico: [14, 33, -119, -86],
  turquia: [35, 43, 25, 45],
  turkey: [35, 43, 25, 45],
  eua: [24, 50, -125, -66],
  'estados unidos': [24, 50, -125, -66],
});

export function findEarthquakeRegion(normalizedQuestion = '') {
  for (const [name, bounds] of Object.entries(REGION_BOUNDS)) {
    if (normalizedQuestion.includes(name)) return { name, bounds };
  }
  return null;
}

export async function queryUsgs({
  question = '',
  normalizedQuestion = '',
  fetchImpl = globalThis.fetch,
  now = Date.now(),
} = {}) {
  const today = todayInBotTimeZone(now);
  let starttime = addDaysToDateKey(today, -7);
  let endtime = '';
  if (normalizedQuestion.includes('hoje')) starttime = today;
  else if (normalizedQuestion.includes('ontem')) {
    starttime = addDaysToDateKey(today, -1);
    endtime = today;
  }
  else if (normalizedQuestion.includes('ultimas 24') || normalizedQuestion.includes('últimas 24')) {
    starttime = new Date(now - 24 * 60 * 60 * 1000).toISOString();
  }

  const region = findEarthquakeRegion(normalizedQuestion);
  const params = new URLSearchParams({
    format: 'geojson',
    starttime,
    minmagnitude: '4',
    orderby: 'magnitude',
    limit: '10',
  });
  if (endtime) params.set('endtime', endtime);
  if (region) {
    const [minlatitude, maxlatitude, minlongitude, maxlongitude] = region.bounds;
    params.set('minlatitude', String(minlatitude));
    params.set('maxlatitude', String(maxlatitude));
    params.set('minlongitude', String(minlongitude));
    params.set('maxlongitude', String(maxlongitude));
  }

  const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?${params.toString()}`;
  const { value: payload, cached } = await withShortCache(
    `usgs:${params.toString()}`,
    60 * 1000,
    () => fetchPublicJson(url, { provider: 'usgs', fetchImpl }),
  );

  return {
    tool: 'usgs',
    cached,
    region,
    starttime,
    question,
    features: Array.isArray(payload?.features) ? payload.features : [],
  };
}

export function formatUsgsResult(result) {
  if (!result.features.length) {
    return `Não encontrei terremotos de magnitude **4,0 ou maior** no período consultado${result.region ? ` para a região de ${result.region.name}` : ''}.`;
  }
  const lines = ['**Terremotos recentes (M4,0+):**'];
  for (const feature of result.features.slice(0, 5)) {
    const mag = Number(feature?.properties?.mag);
    const place = truncate(feature?.properties?.place || 'Local não informado', 120);
    const time = feature?.properties?.time;
    lines.push(`• M${Number.isFinite(mag) ? mag.toFixed(1) : '?'} — ${place} — ${formatDateTimePtBr(time)}`);
  }
  lines.push('Consulta limitada a eventos de magnitude 4,0 ou maior.');
  return lines.join('\n');
}
