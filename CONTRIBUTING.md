# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. As missões ficam em `ferramentas/missoes_*.py`. Edite lá e rode `python3 ferramentas/gerar_missoes.py` para regravar `conteudo/`. A ementa fica em `conteudo/ementa.js`; depois de mudar, rode `node scripts/gerar-ementa.mjs`.
4. Com o repositório servido localmente (`python3 -m http.server 8765`), rode `node testes/jogo.mjs http://localhost:8765/` e `node testes/acessibilidade.mjs http://localhost:8765/`. O check `conteudo` do CI precisa passar.

Regras de conteúdo:
- Todo texto em português e inglês.
- Só defesa: nada de técnica de ataque, alvo real ou passo a passo de invasão.
- Todo sistema, empresa, domínio e chave dos exemplos é fictício (domínios `.exemplo`, chaves curtas como `pub_demo_…`). O gerador recusa qualquer coisa parecida com chave ou endereço real.
- Linguagem simples, cor nunca como único sinal e alternativa em texto para tudo que é visual.

O currículo segue o GDD do Mantis.sec no hub da Code Fauna: mudanças de currículo começam lá.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
