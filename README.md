# Mantis.sec

**Protect what matters.**

Jogo da [Code Fauna](https://yucavalcante.com/code-fauna/) para aprender **segurança cibernética defensiva**. Uma cidade digital apresenta sinais de comprometimento em serviços essenciais, e Mantis, o louva-a-deus investigador, acompanha você na proteção de ativos, na investigação de alertas e na recuperação de operações. Tudo é simulado: sem alvos reais, sem credenciais reais, sem técnicas de ataque.

**Site:** https://yucavalcante.com/mantis-sec/
**Situação:** em construção. Por enquanto o site mostra a ementa; o jogo ainda não está disponível.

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

## Estrutura

```
index.html            página inicial (ementa)
404.html              página de erro
css/estilo.css        tema cyberpunk neon noir (paleta do GDD)
js/site.js            idioma PT/EN, ajustes de brilho e movimento, animações
js/ementa-html.js     monta o HTML da ementa (navegador e gerador)
conteudo/ementa.js    os 10 mundos e o painel de eventos, em PT e EN
conteudo/LICENSE      licença do conteúdo (CC BY-NC-SA 4.0)
img/                  favicon, ícones e capa para redes sociais
scripts/verificar.mjs checagem automática (links, traduções, ementa, dados fictícios)
scripts/gerar-ementa.mjs grava a ementa em PT e os dados estruturados Course no index.html
```

A ementa em português fica escrita direto no `index.html`, para o Google e para quem navega sem JavaScript. Depois de mudar `conteudo/ementa.js`, rode `node scripts/gerar-ementa.mjs`. O SEO segue o padrão da coleção (busca principal: "curso de segurança da informação grátis").

HTML, CSS e JavaScript puros, sem etapa de build, como os outros jogos da Code Fauna. Publicado pelo GitHub Pages a partir da raiz da branch `main`.

## Rodar localmente

```bash
python3 -m http.server 8000   # depois abra http://localhost:8000
node scripts/verificar.mjs    # mesma checagem que roda no GitHub Actions
node scripts/gerar-ementa.mjs # atualiza a ementa e os dados estruturados no index.html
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

The site currently shows the syllabus (10 worlds in 4 acts); the game is not available yet. Plain HTML, CSS and JavaScript, no build step, served by GitHub Pages. Run `python3 -m http.server` to preview and `node scripts/verificar.mjs` to check links, translations and content. Code under AGPL-3.0, content under CC BY-NC-SA 4.0 (no commercial use); names and logos follow the Code Fauna trademark policy.
