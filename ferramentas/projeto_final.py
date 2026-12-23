"""Mantis.sec · Projeto final “Plano de defesa da Trilha Lúmen” (GDD: plano defensivo e relatório de resposta para a
cidade simulada, com inventário, riscos, controles, cronologia de evidências, contenção, verificação de recuperação,
riscos residuais e limites da conclusão). Rubrica de 100 pontos; aprovação com 80 e sem erro crítico.

Importado por ferramentas/gerar_missoes.py, que grava conteudo/projeto.json.
Erros críticos (reprovam mesmo com nota alta), tirados dos riscos de design do GDD: bloquear tudo por um sinal isolado,
apagar evidência antes de registrar e atribuir culpa sem prova. Tudo é fictício.
"""
from textos import P, op

ID = "projeto-final"
MINIMO = 80

CRITERIOS = [
    {"id": "inventario", "pontos": 20, "nome": P("Inventário e riscos", "Inventory and risks"), "desc": P("Ativos certos, riscos priorizados por chance e impacto.", "The right assets, risks prioritised by likelihood and impact.")},
    {"id": "controles", "pontos": 20, "nome": P("Controles", "Controls"), "desc": P("Controles proporcionais que barram o risco sem quebrar o trabalho.", "Proportional controls that stop the risk without breaking work.")},
    {"id": "evidencias", "pontos": 20, "nome": P("Cronologia de evidências", "Evidence timeline"), "desc": P("Fatos em ordem, separados de hipóteses, com evidência preservada.", "Facts in order, separated from hypotheses, with evidence preserved.")},
    {"id": "resposta", "pontos": 25, "nome": P("Contenção e recuperação", "Containment and recovery"), "desc": P("Ação limitada ao afetado e recuperação verificada.", "Action limited to what was affected and verified recovery.")},
    {"id": "comunicacao", "pontos": 15, "nome": P("Riscos residuais e comunicação", "Residual risks and communication"), "desc": P("Limites da conclusão, risco que fica e relatório sem culpa.", "Limits of the conclusion, remaining risk and a blame-free report.")},
]


def critico(pt, en, fb_pt, fb_en):
    o = op(pt, en, False, fb_pt, fb_en)
    o["critico"] = True
    return o


PERGUNTAS = [
    # ---------------- Inventário e riscos (20)
    {"id": "ativo", "criterio": "inventario", "pontos": 10,
     "pergunta": P("No dossiê, qual é o ativo mais valioso a proteger?", "In the dossier, which is the most valuable asset to protect?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("O cadastro dos 2.000 alunos com notas e dados dos responsáveis", "The records of 2,000 students with grades and guardians' details", True, "Isso: dados pessoais de muita gente, com impacto alto se vazarem.", "Right: personal data of many people, with high impact if leaked."),
         op("O mural de avisos públicos", "The public notice board", False, "Ele guarda só recados públicos: impacto baixo.", "It only holds public notices: low impact."),
         op("O computador da sala dos professores", "The staff room computer", False, "É um caminho até os ativos, não o ativo mais valioso.", "It's a path to the assets, not the most valuable asset.")]}},
    {"id": "risco", "criterio": "inventario", "pontos": 10,
     "pergunta": P("Riscos do dossiê: (a) portal com senha só, chance 3, impacto 3; (b) mural sem atualização, chance 2, impacto 1; (c) backup sem teste, chance 2, impacto 3. Qual é a nota de risco de (c)?",
                   "Dossier risks: (a) password-only portal, likelihood 3, impact 3; (b) outdated board, likelihood 2, impact 1; (c) untested backup, likelihood 2, impact 3. What's the risk score of (c)?"),
     "resposta": {"tipo": "numero", "valor": 6, "tol": 0,
                  "erros": [{"valor": 5, "fb": P("Multiplique, não some: 2 × 3.", "Multiply, don't add: 2 × 3.")},
                            {"valor": 9, "fb": P("9 é o risco de (a). Para (c): 2 × 3.", "9 is the risk for (a). For (c): 2 × 3.")}]},
     "fb": P("2 × 3 = 6. A fila fica (a) 9, (c) 6, (b) 2.", "2 × 3 = 6. The queue is (a) 9, (c) 6, (b) 2.")},
    # ---------------- Controles (20)
    {"id": "controle-portal", "criterio": "controles", "pontos": 10,
     "pergunta": P("Qual controle reduz o risco (a), portal só com senha, sem atrapalhar as aulas?", "Which control reduces risk (a), the password-only portal, without disrupting classes?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("Segundo fator para professores e coordenação, com prazo de adaptação e ajuda na secretaria", "A second factor for teachers and coordinators, with an adaptation period and help at the office", True, "Isso: corta o uso de senha roubada e mantém o portal aberto.", "Right: it stops stolen passwords being used and keeps the portal open."),
         op("Tirar o portal da internet", "Take the portal off the internet", False, "Barra o risco, mas quebra o trabalho de 2.000 pessoas.", "It stops the risk, but breaks the work of 2,000 people."),
         op("Esconder o endereço do portal e mandar o link novo só para quem trabalha na escola há mais tempo", "Hide the portal's address and send the new link only to those who have been at the school longest", False, "Esconder não protege: o endereço circula e pode ser achado.", "Hiding doesn't protect: the address gets around and can be found.")]}},
    {"id": "controle-dados", "criterio": "controles", "pontos": 10,
     "pergunta": P("O dossiê diz que o perfil “professor” consegue ler as notas de **todas** as turmas. O que propor?", "The dossier says the “teacher” role can read grades for **all** classes. What do you propose?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("Regra por linha: cada professor lê só as turmas dele; testar como professor de uma turma", "A row rule: each teacher reads only their own classes; test as a teacher of one class", True, "Isso: menor privilégio, conferido no banco e testado.", "Right: least privilege, checked in the database and tested."),
         op("Pedir para os professores não olharem as outras turmas e recolher uma assinatura de cada um", "Ask teachers not to look at other classes and collect a signed statement from each", False, "Pedido não é controle.", "A request isn't a control."),
         op("Tirar o acesso dos professores às notas", "Remove teachers' access to grades", False, "Quebra o trabalho: eles precisam lançar e ver as notas das próprias turmas.", "It breaks work: they need to enter and see their own classes' grades.")]}},
    # ---------------- Cronologia de evidências (20)
    {"id": "cronologia", "criterio": "evidencias", "pontos": 10,
     "pergunta": P("Qual linha do tempo do incidente está bem escrita?", "Which incident timeline is well written?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("“09:02 falhas de senha em 4 contas, origem C · 09:05 entrada na conta coord.lia, origem C · 09:20 alerta · 09:31 Lia confirma que não foi ela · 09:33 sessão encerrada. Hipótese: senha reutilizada. Pendente: o que a sessão acessou.”", "“09:02 password failures on 4 accounts, origin C · 09:05 sign-in to coord.lia, origin C · 09:20 alert · 09:31 Lia confirms it wasn't her · 09:33 session ended. Hypothesis: reused password. Pending: what the session accessed.”", True, "Isso: fatos em ordem, hipótese marcada e pendência.", "Right: facts in order, hypothesis flagged and an open item."),
         op("“De manhã, um hacker invadiu a coordenação e roubou dados.”", "“In the morning, a hacker broke into the coordination office and stole data.”", False, "Sem horário, sem origem e com conclusões que o registro não mostra.", "No times, no origin, and conclusions the log doesn't show."),
         op("“09:33 sessão encerrada.”", "“09:33 session ended.”", False, "Só o fim: faltam os sinais, a confirmação e o que ainda é dúvida.", "Only the end: the signs, the confirmation and what's still uncertain are missing.")]}},
    {"id": "preservar", "criterio": "evidencias", "pontos": 10,
     "pergunta": P("A conta de serviço usada no ataque deixou arquivos no servidor da wiki. O que fazer com os registros antes de reinstalar?", "The service account used in the attack left files on the wiki server. What do you do with the logs before reinstalling?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("Copiar os registros e anotar o estado do servidor, guardando tudo fora dele, e só então reinstalar", "Copy the logs and note the server's state, keeping everything off it, and only then reinstall", True, "Isso: a história do ataque fica guardada para entender e provar.", "Right: the story of the attack is kept to understand and prove it."),
         critico("Apagar tudo e reinstalar o quanto antes", "Wipe everything and reinstall as soon as possible", "Apagar antes de registrar destrói a evidência: ninguém saberá por onde entraram.", "Wiping before recording destroys the evidence: nobody will know how they got in."),
         op("Deixar o servidor como está, sem reinstalar, para não mexer nas provas", "Leave the server as is, without reinstalling, so as not to touch the evidence", False, "Preservar não é deixar o problema rodando: copie e depois recupere.", "Preserving isn't leaving the problem running: copy it, then recover.")]}},
    # ---------------- Contenção e recuperação (25)
    {"id": "conter", "criterio": "resposta", "pontos": 10,
     "pergunta": P("Confirmado: só a conta coord.lia foi usada pela origem C. Qual contenção?", "Confirmed: only the coord.lia account was used by origin C. Which containment?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("Encerrar as sessões da coord.lia, trocar a senha, ligar o segundo fator dela e bloquear a origem C", "End coord.lia's sessions, change the password, turn on her second factor and block origin C", True, "Isso: limitada ao que foi afetado.", "Right: limited to what was affected."),
         critico("Bloquear o login de toda a escola até o fim da semana", "Block sign-in for the whole school until the end of the week", "Desproporcional: 2.000 pessoas param por um sinal limitado a uma conta.", "Disproportionate: 2,000 people stop because of a signal limited to one account."),
         op("Só mandar um e-mail para a Lia trocar a senha quando puder", "Just email Lia to change her password when she can", False, "Fraco demais: a sessão do atacante segue aberta enquanto isso.", "Too weak: the attacker's session stays open meanwhile.")]}},
    {"id": "recuperar", "criterio": "resposta", "pontos": 15,
     "pergunta": P("A wiki foi restaurada do backup. Como declarar a recuperação concluída?", "The wiki was restored from backup. How do you declare recovery complete?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("Plugin vulnerável atualizado antes, arquivos conferidos por professores, acessos da conta de serviço revisados e monitoramento por uma semana", "Vulnerable plugin updated first, files checked by teachers, the service account's access reviewed and monitoring for a week", True, "Isso: causa removida, dados conferidos, acessos revisados e observação.", "Right: cause removed, data checked, access reviewed and watching."),
         op("A página abriu, então acabou", "The page loaded, so it's over", False, "Abrir não prova que os dados estão certos nem que a porta foi fechada.", "Loading doesn't prove the data is right or that the door was closed."),
         op("Restaurar de novo todo dia por precaução", "Restore again every day as a precaution", False, "Sem tirar a causa, restaurar repetidamente só repete o problema.", "Without removing the cause, restoring repeatedly just repeats the problem.")]}},
    # ---------------- Riscos residuais e comunicação (15)
    {"id": "residual", "criterio": "comunicacao", "pontos": 8,
     "pergunta": P("Qual seção de riscos residuais vai para a direção?", "Which residual risks section goes to leadership?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         op("“Ficam: golpe muito convincente ainda pode enganar alguém; o backup diário perde até 24 h. Aceitar ou investir em backup mais frequente? Revisão em seis meses.”", "“Remaining: a very convincing scam can still fool someone; the daily backup loses up to 24 h. Accept, or invest in more frequent backups? Review in six months.”", True, "Isso: risco nomeado, decisão para quem decide e data de revisão.", "Right: named risk, a decision for the decision-makers and a review date."),
         op("“Com o plano, a escola fica 100% protegida.”", "“With the plan, the school is 100% protected.”", False, "Promessa impossível, que baixa a guarda de todo mundo.", "An impossible promise that lowers everyone's guard."),
         op("“Os detalhes técnicos estão com a equipe de TI.”", "“The technical details are with the IT team.”", False, "A direção precisa saber o que fica de risco para decidir.", "Leadership needs to know what risk remains in order to decide.")]}},
    {"id": "culpa", "criterio": "comunicacao", "pontos": 7,
     "pergunta": P("Na reunião, alguém pergunta: “Então a culpa foi da Lia?”. O que o relatório responde?", "In the meeting, someone asks: “So it was Lia's fault?”. What does the report answer?"),
     "resposta": {"tipo": "escolha", "opcoes": [
         critico("Sim: a conta era dela, a responsabilidade também", "Yes: it was her account, so it's her responsibility", "Não há prova de como a senha saiu. Culpar sem prova é injusto e faz as pessoas esconderem o próximo incidente.", "There's no proof of how the password got out. Blaming without proof is unfair and makes people hide the next incident."),
         op("Não há prova de como a senha foi obtida; a lição é de processo (segundo fator, senhas únicas), e a Lia ajudou ao confirmar rápido", "There's no proof of how the password was obtained; the lesson is about process (second factor, unique passwords), and Lia helped by confirming quickly", True, "Isso: relatório sem culpa, focado no que mudar.", "Right: a blame-free report, focused on what to change."),
         op("Melhor não falar sobre isso no relatório", "Better not to mention it in the report", False, "O relatório deve responder com fatos, não fugir da pergunta.", "The report should answer with facts, not dodge the question.")]}},
]

assert sum(c["pontos"] for c in CRITERIOS) == 100
for c in CRITERIOS:
    assert sum(q["pontos"] for q in PERGUNTAS if q["criterio"] == c["id"]) == c["pontos"], c["id"]

PROJETO = {
    "id": ID, "minimo": MINIMO,
    "titulo": P("Plano de defesa da Trilha Lúmen", "The Trilha Lúmen defence plan"),
    "abertura": P("Você percorreu os 10 distritos. Agora a direção da Trilha Lúmen quer um plano de defesa e o relatório do incidente desta semana, num documento só. O Volt entrega o dossiê e a rubrica com que o seu trabalho será avaliado.",
                  "You've patrolled all 10 districts. Now Trilha Lúmen's leadership wants a defence plan and this week's incident report, in a single document. Volt hands over the dossier and the rubric your work will be marked against."),
    "dossie": [
        P("**Escola (fictícia)**: 2.000 alunos, 60 professores, 4 pessoas na coordenação. Serviços: portal de boletins (cadastro e notas), wiki dos professores, mural público. Backup diário às 2h, nunca testado.", "**School (fictional)**: 2,000 students, 60 teachers, 4 coordinators. Services: report-card portal (records and grades), teachers' wiki, public board. Daily backup at 2 a.m., never tested."),
        P("**Riscos levantados**: (a) portal só com senha (chance 3, impacto 3); (b) mural sem atualização (chance 2, impacto 1); (c) backup sem teste (chance 2, impacto 3). O perfil “professor” lê as notas de todas as turmas.", "**Risks found**: (a) password-only portal (likelihood 3, impact 3); (b) outdated board (likelihood 2, impact 1); (c) untested backup (likelihood 2, impact 3). The “teacher” role reads grades for every class."),
        P("**Incidente de terça**: 09:02 falhas de senha em 4 contas da origem C; 09:05 a origem C entra na conta coord.lia; 09:20 alerta; 09:31 a Lia confirma, pelo telefone da agenda, que não foi ela.", "**Tuesday's incident**: 09:02 password failures on 4 accounts from origin C; 09:05 origin C signs into coord.lia; 09:20 alert; 09:31 Lia confirms, on the directory phone, that it wasn't her."),
        P("**Incidente de quarta**: a wiki amanhece com arquivos embaralhados. Entrada por um plugin desatualizado, usando uma conta de serviço. A conta deixou arquivos no servidor.", "**Wednesday's incident**: the wiki wakes up with scrambled files. Entry via an outdated plugin, using a service account. The account left files on the server."),
    ],
    "criterios": CRITERIOS,
    "perguntas": PERGUNTAS,
    "criticos": P("Erros críticos reprovam mesmo com nota alta: bloquear todo mundo por um sinal limitado, apagar evidência antes de registrar e atribuir culpa sem prova.",
                  "Critical errors fail the work even with a high score: blocking everyone over a limited signal, wiping evidence before recording it and blaming someone without proof."),
}
