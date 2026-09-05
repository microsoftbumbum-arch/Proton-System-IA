# Proton System IA

Parte pública do Proton System IA, um projeto de automação e assistência por IA para servidores do Discord.

O bot completo é privado. Este repo deixa visíveis apenas algumas partes que não expõem credenciais, regras comerciais ou configuração interna dos provedores.

## O que está aqui

- divisão de respostas para os limites do Discord;
- utilitários de data e horário;
- cache para ferramentas externas;
- cliente HTTP para APIs públicas;
- exemplos de integrações com Open-Meteo, Dictionary API, CalDays e USGS;
- formatação, emojis e tema;
- testes de algumas funções públicas.

## Estrutura

```text
src/
  emojis.js
  theme.js
  services/
    aiResponse.js
    time.js
  tools/
    cache.js
    httpClient.js
    utils.js
    providers/
```

## O que fica privado

Pagamentos, banco de dados, planos, licenças, prompts internos, configuração completa dos modelos, filas, limites, painéis administrativos e o código principal do bot não fazem parte deste repositório.

Mais detalhes: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Testes

Requer Node.js 22.12 ou superior.

```bash
npm test
```

## Segurança

Não adicione `.env`, tokens, API keys ou credenciais de banco ao Git. Veja [`SECURITY.md`](SECURITY.md).
