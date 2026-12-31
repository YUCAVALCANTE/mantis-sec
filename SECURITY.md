# Segurança

Encontrou uma falha? Não abra uma issue pública. Use **Security → Report a vulnerability** neste repositório no GitHub (aviso privado).

## O que o jogo faz para se proteger

- **Conta a partir da segunda missão.** Dá para jogar sem conta: o progresso fica no navegador (localStorage). Quem entra com Google ou GitHub guarda o progresso na tabela `progresso_sec` do Supabase, protegida por RLS: cada pessoa só lê e grava a própria linha. O esquema está em `supabase/esquema.sql`.
- **Só a chave publicável** do Supabase aparece no código. Ela identifica o projeto e pode ir ao navegador; quem protege os dados são as regras de acesso (RLS). Nenhuma chave secreta, token ou senha fica no repositório, e o teste de segurança comum da coleção barra isso no CI.
- **Content Security Policy** em todas as páginas: nenhum script ou estilo inline, scripts só do próprio site e conexões só com o Supabase do projeto e o contador de visitas.
- **Bibliotecas e fontes locais** (`js/vendor/`, `fontes/`), sem CDN de terceiros.
- **Textos do conteúdo entram na tela como texto** (`textContent`), nunca como HTML.
- **CI só de leitura** (`permissions: contents: read`), sem credenciais persistidas, com Dependabot para as ações.
- Os exemplos do jogo usam um projeto fictício e chaves falsas; nada neles descreve o banco real da coleção.
