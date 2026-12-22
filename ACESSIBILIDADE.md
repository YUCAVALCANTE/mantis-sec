# Acessibilidade do Mantis.sec

## Auditoria do jogo, 22/12/2026

`testes/acessibilidade.mjs` agora audita o **jogo** além da ementa, no computador, no celular emulado e em 320 px: início (primeira visita e com progresso), os quatro passos da lição em tela focada, a previsão com grau de certeza, a bancada de cada uma das 8 missões com retorno, o diagnóstico, o relatório de defesa, a revisão, o certificado, os ajustes, o início em inglês, a ementa (PT e EN) e a 404. Também confere foco visível no teclado e que nada se mexe com "reduzir movimento". Roda no job `conteudo` do CI.

**Resultado:** 0 problemas em todas as telas, nos três tamanhos. `testes/jogo.mjs` também roda o axe em cada missão.

Cuidados do jogo: toda bancada funciona por teclado (caixas de seleção, botões subir/descer na ordenação, sem arrastar), cada retorno vem em texto e não só em cor, e o Mantis e a cidade param com "reduzir movimento" ou com o ajuste do próprio jogo.

Este arquivo registra o que já foi conferido, o que foi corrigido e o que ainda falta. Ele **não é uma declaração de conformidade** com a WCAG: é o registro de uma auditoria automática e de conferências à mão, no mesmo padrão do Silk.web.

## Auditoria automática de 13/12/2026

**Como foi feita:** axe-core 4.14 no Chromium (Playwright), com as regras WCAG 2.0, 2.1 e 2.2 A/AA e as boas práticas do axe. Rodou em três tamanhos: computador (1280 × 900), celular emulado (iPhone 13) e tela estreita de 320 px. Além do axe, o teste confere a rolagem horizontal (reflow, WCAG 1.4.10) e os alvos de toque menores que 24 px (WCAG 2.5.8; links no meio do texto são exceção). O script está em `testes/acessibilidade.mjs` e roda no GitHub a cada envio e a cada pull request (job "acessibilidade"). O teste roda sem rede externa (sem Supabase e sem CDN), como quem joga sem conta.

**Telas auditadas:** a página do curso (ementa) em português e em inglês, nos temas claro e escuro, e a página 404. O jogo ainda não é jogável; quando for, as telas dele entram no teste.

### O que foi encontrado e corrigido

Antes: 4 apontamentos (o mesmo problema em 320 px, PT e EN, temas claro e escuro).

| Problema | Critério | Correção |
|---|---|---|
| Em 320 px, quando a fonte do título não carrega (bloqueio, rede lenta) e entra uma fonte reserva mais larga, o título "Mantis.sec" forçava a página a rolar 11 px para o lado | 1.4.10 | A coluna do topo pode encolher, o título quebra se precisar e fica um pouco menor em telas de até 380 px. O desenho do mascote não mudou. |

**Resultado:** 0 problemas em todas as telas, nos três tamanhos.

### Conferido à mão

- Teclado: o foco aparece em todos os links e botões.
- Movimento e brilho: os botões "Pausar animações" e "Reduzir brilho" funcionam, e a cena respeita "reduzir movimento" do sistema.
- Contraste: o verde neon é usado em texto grande ou sobre fundo escuro, com contraste AA.

## O que ainda falta

1. Mundos 05 a 10 e projeto final: entram no teste conforme chegam.
2. Leitor de tela de verdade (NVDA, VoiceOver, TalkBack).
3. Celular real: o teste usa emulação.

## Como rodar

```
python -m http.server 8000
npm i --no-save playwright axe-core
node testes/acessibilidade.mjs http://localhost:8000/
```
