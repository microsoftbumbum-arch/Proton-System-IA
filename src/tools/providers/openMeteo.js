import { fetchPublicJson, PublicApiError } from '../httpClient.js';
import { withShortCache } from '../cache.js';
import { formatDateKeyPtBr } from '../utils.js';

const CITIES = Object.freeze({
  'belo horizonte': { name: 'Belo Horizonte', latitude: -19.92, longitude: -43.94 },
  bh: { name: 'Belo Horizonte', latitude: -19.92, longitude: -43.94 },
  'sao paulo': { name: 'São Paulo', latitude: -23.55, longitude: -46.63 },
  sp: { name: 'São Paulo', latitude: -23.55, longitude: -46.63 },
  'rio de janeiro': { name: 'Rio de Janeiro', latitude: -22.91, longitude: -43.17 },
  rio: { name: 'Rio de Janeiro', latitude: -22.91, longitude: -43.17 },
  brasilia: { name: 'Brasília', latitude: -15.79, longitude: -47.88 },
  salvador: { name: 'Salvador', latitude: -12.97, longitude: -38.50 },
  recife: { name: 'Recife', latitude: -8.05, longitude: -34.88 },
  fortaleza: { name: 'Fortaleza', latitude: -3.73, longitude: -38.52 },
  curitiba: { name: 'Curitiba', latitude: -25.43, longitude: -49.27 },
  'porto alegre': { name: 'Porto Alegre', latitude: -30.03, longitude: -51.23 },
  manaus: { name: 'Manaus', latitude: -3.12, longitude: -60.02 },
  goiania: { name: 'Goiânia', latitude: -16.68, longitude: -49.25 },
  belem: { name: 'Belém', latitude: -1.46, longitude: -48.49 },
  tokyo: { name: 'Tóquio', latitude: 35.68, longitude: 139.69 },
  toquio: { name: 'Tóquio', latitude: 35.68, longitude: 139.69 },
  lisboa: { name: 'Lisboa', latitude: 38.72, longitude: -9.14 },
  londres: { name: 'Londres', latitude: 51.51, longitude: -0.13 },
  'new york': { name: 'New York', latitude: 40.71, longitude: -74.01 },
});

const WEATHER_LABELS = Object.freeze({
  0: 'céu limpo', 1: 'predominantemente limpo', 2: 'parcialmente nublado', 3: 'nublado',
  45: 'neblina', 48: 'neblina com geada', 51: 'garoa leve', 53: 'garoa moderada', 55: 'garoa forte',
  61: 'chuva leve', 63: 'chuva moderada', 65: 'chuva forte', 71: 'neve leve', 73: 'neve moderada', 75: 'neve forte',
  80: 'pancadas de chuva leves', 81: 'pancadas de chuva moderadas', 82: 'pancadas de chuva fortes',
  95: 'trovoadas', 96: 'trovoadas com granizo', 99: 'trovoadas fortes com granizo',
});

export function resolveWeatherLocation({ question = '', normalizedQuestion = '' } = {}) {
  const coordinateMatch = String(question).match(/(-?\d{1,2}(?:\.\d+)?)\s*[,;]\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (coordinateMatch) {
    const latitude = Number(coordinateMatch[1]);
    const longitude = Number(coordinateMatch[2]);
    if (latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180) {
      return { name: `${latitude}, ${longitude}`, latitude, longitude };
    }
  }
  for (const [alias, location] of Object.entries(CITIES)) {
    if (normalizedQuestion.includes(alias)) return location;
  }
  return null;
}

export async function queryOpenMeteo({ location, fetchImpl = globalThis.fetch } = {}) {
  if (!location) {
    throw new PublicApiError('Informe uma cidade compatível ou latitude/longitude.', {
      provider: 'open-meteo',
      code: 'location_required',
    });
  }
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '3',
    timezone: 'auto',
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const { value: payload, cached } = await withShortCache(
    `openmeteo:${location.latitude}:${location.longitude}`,
    5 * 60 * 1000,
    () => fetchPublicJson(url, { provider: 'open-meteo', fetchImpl }),
  );
  return { tool: 'open-meteo', cached, location, payload };
}

export function formatOpenMeteoResult(result) {
  const current = result.payload?.current || {};
  const daily = result.payload?.daily || {};
  const code = Number(current.weather_code);
  const condition = WEATHER_LABELS[code] || 'condição não classificada';
  const lines = [
    `**Clima em ${result.location.name}:** ${current.temperature_2m ?? '?'}°C, sensação de ${current.apparent_temperature ?? '?'}°C, ${condition}.`,
  ];
  if (Number(current.precipitation) > 0) lines.push(`Precipitação atual: ${current.precipitation} mm.`);
  if (current.wind_speed_10m !== undefined) lines.push(`Vento: ${current.wind_speed_10m} km/h.`);
  const dates = Array.isArray(daily.time) ? daily.time : [];
  if (dates.length > 1) {
    const index = 1;
    lines.push(`Amanhã (${formatDateKeyPtBr(dates[index])}): mínima de ${daily.temperature_2m_min?.[index] ?? '?'}°C, máxima de ${daily.temperature_2m_max?.[index] ?? '?'}°C e chance máxima de chuva de ${daily.precipitation_probability_max?.[index] ?? '?'}%.`);
  }
  lines.push('Dados meteorológicos: https://open-meteo.com (CC BY 4.0)');
  return lines.join('\n');
}
