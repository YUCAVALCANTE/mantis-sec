# Mantis.sec

**Protect what matters.**

Jogo da [Code Fauna](https://yucavalcante.com/code-fauna/) para aprender **segurança cibernética defensiva**. Uma cidade digital apresenta sinais de comprometimento em serviços essenciais, e Mantis, o louva-a-deus investigador, acompanha você na proteção de ativos, na investigação de alertas e na recuperação de operações. Tudo é simulado: sem alvos reais, sem credenciais reais, sem técnicas de ataque.

**Site:** https://yucavalcante.com/mantis-sec/
**Situação:** jogável. Mundos 01 a 08 no ar (16 missões); os mundos 09 e 10 e o projeto final chegam aos poucos. A ementa completa fica em [/ementa/](https://yucavalcante.com/mantis-sec/ementa/).

*English below.*

## Ementa

| Ato | Mundo | Competência |
|---|---|---|
| 1 · Inventário | 01 Assets | Ativos, ameaças, vulnerabilidades e riscos |
| 2 · Proteção | 02 Identity | Autenticação e autorização |
| | 03 Keys | Criptografia, hashes e senhas |
| | 04 Trust | Menor privilégio e segmentação |
| 3 · Investigação | 05 Signals | Logs, alertas e anomalias |
| | 06 Deception | Phishing e engenharia social |
| | 07 Shields | Segurança de aplicações |
| | 08 Privacy | Minimização, retenção e acesso a dados |
| 4 · Resiliência | 09 Response | Triagem, contenção e recuperação |
| | 10 Resilience | Plano defensivo e continuidade |

A referência oficial é o [GDD do Mantis.sec](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/mantis-sec.md), no repositório central da coleção. Mudanças de escopo ou identidade são registradas em [code-fauna/decisoes](https://github.com/YUCAVALCANTE/code-fauna/tree/main/decisoes).

## Como o jogo funciona

Cada mundo é um distrito da Cidade Digital, e cada missão é um chamado. A lição vem em tela focada, um passo por vez (a ideia, as palavras, um exemplo resolvido e uma conferência). Na missão, você faz uma previsão com grau de certeza e só então mexe no **console de defesa**: classificar ativos e ameaças, ordenar riscos, ajustar uma matriz de permissões, marcar linhas de log, ver a diferença entre cifra e hash e escolher controles proporcionais (exagerar também quebra o trabalho da cidade). No fim, um caso novo sem ajuda e uma regra que entra no **Relatório de defesa**. Há revisão espaçada, diagnóstico "Já sei um pouco", níveis, sequência de dias, insígnias e certificado com código de validação.

Os casos práticos vêm do trabalho de segurança da própria Code Fauna (chave secreta no repositório, varredura de segredos, regras por linha no banco, CSP, XSS, menos formas de login), sempre num projeto fictício e com chaves falsas.

## Estrutura

```
index.html               o jogo (rotas por #)
ementa/index.html        página do curso com a ementa
404.html                 página de erro
js/jogo/                 motor do jogo: app, motor das missões, bancadas, regras puras, mascote, cidade, conta, certificado
js/vendor/supabase.js    biblioteca do Supabase (login opcional), servida do próprio site
css/jogo.css             visual do jogo (neon noir); css/estilo.css é o da ementa
css/fontes.css, fontes/  fontes locais
ferramentas/             gerador das missões (python3 ferramentas/gerar_missoes.py)
conteudo/                mundos.json e missoes/*.json gerados; ementa.js
supabase/esquema.sql     tabela progresso_sec, RLS e certificado
testes/                  jogo.mjs (joga tudo), acessibilidade.mjs (axe), regras.test.mjs
scripts/                 verificar.mjs (links e traduções), gerar-ementa.mjs
```

HTML, CSS e JavaScript puros, sem etapa de build, como os outros jogos da Code Fauna. Publicado pelo GitHub Pages a partir da raiz da branch `main`.

## Rodar localmente

```bash
python3 -m http.server 8765                    # depois abra http://localhost:8765
python3 ferramentas/gerar_missoes.py           # regrava as missões a partir de ferramentas/
node scripts/verificar.mjs                     # links locais e traduções
node testes/regras.test.mjs                    # regras das bancadas
npm i --no-save playwright axe-core
node testes/jogo.mjs http://localhost:8765/    # joga todas as missões
node testes/acessibilidade.mjs http://localhost:8765/
```

## Acessibilidade

- Botões para **reduzir brilho** e **pausar animações**, salvos no navegador. A preferência de movimento reduzido do sistema também é respeitada.
- Nada pisca; os efeitos são lentos e discretos.
- Navegação por teclado com foco visível; alertas com texto e ícone, não só cor.
- Bilíngue: PT e EN equivalentes, com a mesma escolha de idioma do site da coleção.

## Licença

Código sob [AGPL-3.0](LICENSE). Conteúdo educacional, textos, personagens e arte sob [CC BY-NC-SA 4.0](conteudo/LICENSE): uso livre em aulas e projetos sem fins lucrativos, sem uso comercial. Os nomes e as logos seguem a [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md) da Code Fauna ([decisão 0009](https://github.com/YUCAVALCANTE/code-fauna/blob/main/decisoes/0009-licencas-da-colecao.md)).

---

## English

**Mantis.sec** is the Code Fauna game for learning **defensive cybersecurity**. A digital city shows signs of compromise, and Mantis guides you as you protect assets, investigate alerts and restore operations. Everything is simulated: no real targets, no real credentials, no attack techniques.

Worlds 01 to 08 are playable (16 missions); the rest arrives step by step. Each mission has a lesson, a prediction with confidence, a defence console and a new case without help. Plain HTML, CSS and JavaScript, no build step, served by GitHub Pages. Run `python3 -m http.server` to preview and `node scripts/verificar.mjs` to check links, translations and content. Code under AGPL-3.0, content under CC BY-NC-SA 4.0 (no commercial use); names and logos follow the Code Fauna trademark policy.
