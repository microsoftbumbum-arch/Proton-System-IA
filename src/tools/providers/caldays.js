import { fetchPublicJson } from '../httpClient.js';
import { withShortCache } from '../cache.js';
import { addDaysToDateKey, formatDateKeyPtBr, todayInBotTimeZone } from '../utils.js';

export async function queryCaldays({ countryCode = 'br', mode = 'holidays', fetchImpl = globalThis.fetch } = {}) {
  const code = String(countryCode || 'br').toLowerCase();
  const path = mode === 'long-weekends' ? 'long-weekends' : 'holidays';
  const url = `https://caldays.com/api/${path}/${encodeURIComponent(code)}`;
  const { value: payload, cached } = await withShortCache(
    `caldays:${path}:${code}`,
    12 * 60 * 60 * 1000,
    () => fetchPublicJson(url, { provider: 'caldays', fetchImpl }),
  );
  return { tool: 'caldays', mode: path, countryCode: code, cached, payload };
}

export function formatCaldaysResult(result, { question = '', now = Date.now() } = {}) {
  const today = todayInBotTimeZone(now);
  const normalizedQuestion = String(question || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const credit = 'Dados de feriados: https://caldays.com (CC BY 4.0)';

  if (result.mode === 'long-weekends') {
    const items = Array.isArray(result.payload?.longWeekends) ? result.payload.longWeekends : [];
    const upcoming = items.filter((item) => String(item.end || '') >= today).slice(0, 5);
    if (upcoming.length === 0) return `Não encontrei próximos feriadões nessa consulta.\n${credit}`;
    const lines = ['**Próximos feriadões:**'];
    for (const item of upcoming) {
      const holidayNames = (item.holidays || []).map((holiday) => holiday.name).filter(Boolean).join(', ');
      lines.push(`• ${formatDateKeyPtBr(item.start)} até ${formatDateKeyPtBr(item.end)} — ${item.days || '?'} dias${holidayNames ? ` (${holidayNames})` : ''}`);
    }
    lines.push(credit);
    return lines.join('\n');
  }

  const holidays = Array.isArray(result.payload?.holidays) ? result.payload.holidays : [];
  if (normalizedQuestion.includes('amanha')) {
    const tomorrow = addDaysToDateKey(today, 1);
    const matches = holidays.filter((item) => item.date === tomorrow);
    if (!matches.length) return `Não encontrei feriado nacional amanhã (${formatDateKeyPtBr(tomorrow)}) nessa base.\n${credit}`;
    return `Sim. Amanhã (${formatDateKeyPtBr(tomorrow)}) é **${matches.map((item) => item.name).join(', ')}**.\n${credit}`;
  }
  if (normalizedQuestion.includes('hoje')) {
    const matches = holidays.filter((item) => item.date === today);
    if (!matches.length) return `Não encontrei feriado nacional hoje (${formatDateKeyPtBr(today)}) nessa base.\n${credit}`;
    return `Hoje (${formatDateKeyPtBr(today)}) é **${matches.map((item) => item.name).join(', ')}**.\n${credit}`;
  }
  if (normalizedQuestion.includes('proximo') || normalizedQuestion.includes('próximo')) {
    const next = holidays.find((item) => item.date >= today);
    if (!next) return `Não encontrei outro feriado nacional neste ano nessa base.\n${credit}`;
    return `O próximo feriado nacional é **${next.name}**, em **${formatDateKeyPtBr(next.date)}**.\n${credit}`;
  }

  const upcoming = holidays.filter((item) => item.date >= today);
  const items = (upcoming.length ? upcoming : holidays).slice(0, 15);
  if (!items.length) return `Não encontrei feriados nessa consulta.\n${credit}`;
  const lines = [`**Feriados ${result.payload?.year || ''}:**`];
  for (const item of items) lines.push(`• ${formatDateKeyPtBr(item.date)} — ${item.name}`);
  lines.push(credit);
  return lines.join('\n');
}
