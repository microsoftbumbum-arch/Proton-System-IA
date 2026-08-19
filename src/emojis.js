export const emojiIds = Object.freeze({
  gear: '1533624949317832859',
  money: '1533624932427239454',
  warning: '1533624915113152633',
  eyes: '1533624599928115210',
  shield: '1533624529379918004',
  help: '1533624512187334759',
});

export const emojiNames = Object.freeze({
  gear: 'Engrenagem',
  money: 'Dinheiro',
  warning: 'Aviso',
  eyes: 'olhosrevirados',
  shield: 'Escudo',
  help: 'Duvida',
});

/**
 * Formato de texto usado em embeds e mensagens.
 * Exemplo: <:Engrenagem:1533624949317832859>
 */
export const emojis = Object.freeze(
  Object.fromEntries(
    Object.keys(emojiIds).map((key) => [key, `<:${emojiNames[key]}:${emojiIds[key]}>`]),
  ),
);

/**
 * Formato de componente aceito pelo discord.js em botões e opções de select.
 * Não existe fallback para emoji Unicode: toda a interface usa os IDs oficiais
 * fornecidos para a Proton System.
 */
export const componentEmojis = Object.freeze(
  Object.fromEntries(
    Object.keys(emojiIds).map((key) => [
      key,
      Object.freeze({
        id: emojiIds[key],
        name: emojiNames[key],
        animated: false,
      }),
    ]),
  ),
);

export function componentEmoji(key) {
  const emoji = componentEmojis[key];
  if (!emoji) {
    throw new Error(`Emoji personalizado desconhecido: ${key}`);
  }
  return emoji;
}
