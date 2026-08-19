import { fetchPublicJson, PublicApiError } from '../httpClient.js';
import { withShortCache } from '../cache.js';
import { truncate } from '../utils.js';

export async function queryDictionary({ word, fetchImpl = globalThis.fetch } = {}) {
  const normalizedWord = String(word || '').trim().toLowerCase().replace(/[^a-z'-]/g, '');
  if (!normalizedWord) throw new PublicApiError('Palavra inválida para o dicionário.', { provider: 'dictionary', code: 'invalid_word' });

  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normalizedWord)}`;
  const { value: payload, cached } = await withShortCache(
    `dictionary:${normalizedWord}`,
    24 * 60 * 60 * 1000,
    () => fetchPublicJson(url, { provider: 'dictionary', fetchImpl }),
  );

  if (!Array.isArray(payload) || !payload[0]) {
    throw new PublicApiError('Nenhuma definição encontrada.', { provider: 'dictionary', code: 'not_found' });
  }

  const entry = payload[0];
  const phonetic = entry.phonetic || (entry.phonetics || []).find((item) => item?.text)?.text || '';
  const meanings = [];
  for (const meaning of entry.meanings || []) {
    for (const definition of meaning.definitions || []) {
      if (!definition?.definition) continue;
      meanings.push({
        partOfSpeech: meaning.partOfSpeech || '',
        definition: definition.definition,
        example: definition.example || '',
      });
      if (meanings.length >= 3) break;
    }
    if (meanings.length >= 3) break;
  }

  if (meanings.length === 0) {
    throw new PublicApiError('A entrada não possui definições utilizáveis.', { provider: 'dictionary', code: 'empty_definition' });
  }

  return {
    tool: 'dictionary',
    cached,
    word: entry.word || normalizedWord,
    phonetic,
    meanings,
  };
}

export function formatDictionaryResult(result) {
  const lines = [`**${result.word}**${result.phonetic ? ` — /${result.phonetic.replace(/^\/+|\/+$/g, '')}/` : ''}`];
  result.meanings.forEach((meaning, index) => {
    const label = meaning.partOfSpeech ? ` (${meaning.partOfSpeech})` : '';
    lines.push(`${index + 1}.${label} ${truncate(meaning.definition, 240)}`);
    if (meaning.example) lines.push(`Exemplo: “${truncate(meaning.example, 180)}”`);
  });
  return lines.join('\n');
}
