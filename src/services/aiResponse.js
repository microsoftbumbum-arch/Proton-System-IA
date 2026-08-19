const DISCORD_SAFE_CHUNK = 1900;

export function sanitizeAiResponse(value) {
  let text = String(value || '')
    .replace(/<@!?\d+>/g, '')
    .replace(/<@&\d+>/g, '')
    .replaceAll('@', '')
    .replace(/\u0000/g, '')
    .trim();

  if (!text) text = 'Não consegui gerar uma resposta útil para essa mensagem.';
  return text;
}

export function splitDiscordText(value, maxLength = DISCORD_SAFE_CHUNK) {
  const text = sanitizeAiResponse(value);
  if (text.length <= maxLength) return [text];

  const chunks = [];
  let remaining = text;
  while (remaining.length > maxLength) {
    const window = remaining.slice(0, maxLength + 1);
    let splitAt = Math.max(window.lastIndexOf('\n'), window.lastIndexOf(' '));
    if (splitAt < Math.floor(maxLength * 0.55)) splitAt = maxLength;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks.filter(Boolean);
}

export async function sendAiResponse(message, value) {
  const chunks = splitDiscordText(value);
  for (let index = 0; index < chunks.length; index += 1) {
    const payload = {
      content: chunks[index],
      allowedMentions: { parse: [], repliedUser: false },
    };
    if (index === 0) {
      payload.reply = { messageReference: message.id, failIfNotExists: false };
    }
    await message.channel.send(payload);
  }
}


export async function sendThinkingPlaceholder(message, text) {
  return message.channel.send({
    content: text,
    reply: { messageReference: message.id, failIfNotExists: false },
    allowedMentions: { parse: [], repliedUser: false },
  });
}

export async function editThinkingWithAiResponse(statusMessage, value) {
  const chunks = splitDiscordText(value);
  await statusMessage.edit({
    content: chunks[0],
    allowedMentions: { parse: [], repliedUser: false },
  });
  for (let index = 1; index < chunks.length; index += 1) {
    await statusMessage.channel.send({
      content: chunks[index],
      allowedMentions: { parse: [], repliedUser: false },
    });
  }
}
