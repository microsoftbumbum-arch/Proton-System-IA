# Proton System — Public Showcase

Este repositório contém uma **parte pública** do código da Proton System, criada para demonstrar arquitetura, qualidade de código e algumas integrações utilizadas no projeto sem expor o núcleo privado da aplicação.

> O código completo de produção não está incluído neste repositório.

## Sobre a Proton System

A Proton System é um projeto voltado à automação e inteligência artificial para servidores do Discord. O sistema reúne atendimento com IA, gerenciamento por servidor, ferramentas externas e recursos de personalização.

## O que está público

Este recorte inclui componentes que podem ser estudados sem revelar regras comerciais ou infraestrutura sensível:

- tratamento e divisão segura de respostas para Discord;
- utilitários de data e horário;
- cache simples para ferramentas externas;
- cliente HTTP para APIs públicas;
- integrações demonstrativas com Open-Meteo, Dictionary API, CalDays e USGS;
- utilitários de formatação;
- sistema de emojis e tema;
- testes de funções públicas selecionadas.

## Estrutura

```text
src/
├── emojis.js
├── theme.js
├── services/
│   ├── aiResponse.js
│   └── time.js
└── tools/
    ├── cache.js
    ├── httpClient.js
    ├── utils.js
    └── providers/
        ├── caldays.js
        ├── dictionary.js
        ├── openMeteo.js
        └── usgs.js
```

## O que permanece privado

Por segurança e por fazer parte do núcleo comercial do projeto, não são publicados:

- sistema de pagamentos;
- regras de planos, licenças e acesso;
- banco de dados e esquema de produção;
- configuração e credenciais de produção;
- orquestração completa dos provedores de IA;
- limites, filas e alertas internos da IA;
- prompts internos;
- bases proprietárias de conhecimento;
- código principal de inicialização do bot;
- lógica administrativa e de gerenciamento por servidor.

Mais detalhes estão em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Testes

Requer Node.js 22.12 ou superior.

```bash
npm test
```

## Segurança

Nenhuma credencial de produção deve ser adicionada ao repositório. Arquivos `.env`, tokens, API keys e segredos de banco de dados devem permanecer fora do Git.

Veja [`SECURITY.md`](SECURITY.md).

## Status

Este repositório é apenas uma **vitrine técnica parcial**. O desenvolvimento principal da Proton System acontece de forma privada.
