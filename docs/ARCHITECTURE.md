# Arquitetura pública

Este documento mostra apenas uma visão de alto nível da Proton System.

## Camadas demonstradas

### Services
Funções reutilizáveis que tratam respostas e regras auxiliares independentes do núcleo comercial.

### Tools
Integrações com fontes públicas e utilitários de rede, cache, normalização e formatação.

### Providers públicos
Exemplos de adaptadores para serviços externos que não dependem de credenciais privadas do projeto.

## Camadas não publicadas

O repositório de produção possui componentes adicionais para autenticação, persistência, pagamentos, planos, limites, contexto de IA, seleção de provedores, filas e administração. Esses módulos não fazem parte desta versão pública.

A separação foi feita de forma intencional para permitir demonstração técnica sem transformar o repositório público em uma cópia executável do serviço em produção.
