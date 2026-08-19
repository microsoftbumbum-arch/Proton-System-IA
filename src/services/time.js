const formatterCache = new Map();

function getFormatter(timeZone) {
  if (!formatterCache.has(timeZone)) {
    formatterCache.set(
      timeZone,
      new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }),
    );
  }
  return formatterCache.get(timeZone);
}

export function getZonedParts(timestamp = Date.now(), timeZone = 'America/Sao_Paulo') {
  const parts = Object.fromEntries(
    getFormatter(timeZone)
      .formatToParts(new Date(timestamp))
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );

  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  };
}

export function getZonedDateKey(timestamp = Date.now(), timeZone = 'America/Sao_Paulo') {
  const parts = getZonedParts(timestamp, timeZone);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function getZonedHourKey(timestamp = Date.now(), timeZone = 'America/Sao_Paulo') {
  const parts = getZonedParts(timestamp, timeZone);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}`;
}

function findNextKeyChange(timestamp, timeZone, keyFactory, maximumMinutes) {
  const currentKey = keyFactory(timestamp, timeZone);
  let candidate = Math.floor(timestamp / 60000) * 60000 + 60000;

  for (let index = 0; index < maximumMinutes; index += 1) {
    if (keyFactory(candidate, timeZone) !== currentKey) return candidate;
    candidate += 60000;
  }

  throw new Error(`Não foi possível calcular a próxima renovação no fuso ${timeZone}.`);
}

export function getNextZonedHour(timestamp = Date.now(), timeZone = 'America/Sao_Paulo') {
  return findNextKeyChange(timestamp, timeZone, getZonedHourKey, 180);
}

export function getNextZonedMidnight(timestamp = Date.now(), timeZone = 'America/Sao_Paulo') {
  return findNextKeyChange(timestamp, timeZone, getZonedDateKey, 27 * 60);
}
