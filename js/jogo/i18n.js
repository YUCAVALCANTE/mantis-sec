// Mantis.sec: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l) { lang = l === 'en' ? 'en' : 'pt'; document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; }
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Curso de cibersegurança grátis, jogando, do zero · Mantis.sec', voltarMapa: 'Voltar ao início', ajustes: 'Ajustes', fechar: 'Fechar',
    antesTitulo: 'Antes de começar',
    antesLead: 'A Cidade Digital acende de noite e alguns alertas não param de piscar. Você chega como analista aprendiz de defesa para entender o que importa proteger, investigar sinais e responder sem pânico. Não precisa saber programar: tudo é simulado e nenhum ataque real é ensinado.',
    antesComo: 'Como funciona uma missão', antes1: 'Mantis, Iris ou Volt trazem um alerta da cidade.', antes2: 'Antes de ver o resultado, você faz uma previsão e diz o quanto tem certeza.', antes3: 'Depois mexe na bancada: marca linhas de log, ajusta permissões, escolhe controles.', antes4: 'Compara o que aconteceu com o que você previu. A surpresa é onde o raciocínio se ajusta.', antes5: 'A regra da missão vai para o seu relatório de defesa, com as palavras certas.',
    antesDicas: 'Bom saber', antesD1: 'Errar não custa nada: cada resposta vem explicada e você tenta de novo.', antesD2: 'As pistas vêm em degraus: primeiro uma pergunta, depois onde olhar e, por fim, um exemplo resolvido.', antesD3: 'Tudo aqui é simulado: empresas, pessoas, endereços e chaves são inventados para ensinar. Nada é um sistema real.', antesD4: 'Tudo funciona com teclado: Tab para andar, Enter ou espaço para escolher.',
    comecarZero: 'Começar a investigação', jaJoguei: 'Ver o mapa', rever: 'Rever a abertura',
    continuarDeOnde: 'Continuar de onde parou', etapaDe: 'etapa {a} de {b}', mundo: 'Mundo {n}', emBreve: 'Em breve',
    nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', nivel1: 'Reconhecer', nivel2: 'Aplicar', nivel3: 'Transferir',
    xp: '{n} XP',
    licaoTitulo: 'Antes de começar', licaoIdeia: 'A ideia', termosTitulo: 'Palavras desta missão', noDiaADia: 'No dia a dia', naReserva: 'Na cidade',
    exemploResolvido: 'Exemplo resolvido', confira: 'Confira se ficou claro', comecarMissao: 'Começar a missão', pularLicao: 'Já sei isso, pular a lição',
    caderno: 'Caderno', cadernoTx: 'As palavras desta missão, para consultar quando quiser.',
    previsaoTitulo: 'Antes de ver: sua previsão', certeza: 'Quanta certeza você tem?', certeza1: 'É um chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    registrarPrevisao: 'Registrar a previsão', previsaoPede: 'Escolha uma resposta e diga quanta certeza tem. Errar a previsão não tira ponto nenhum.',
    previsaoGuardada: 'Previsão registrada. Agora a bancada está liberada.',
    previsaoCerta: 'Sua previsão estava certa.', previsaoErrada: 'Sua previsão não bateu.', previsaoSurpresa: 'Você tinha certeza e não bateu. Ótimo: essa é a surpresa que mais ensina. Guarde o porquê.',
    bancada: 'Bancada', simulacao: 'Simulação', conferir: 'Conferir', responder: 'Responder', suaResposta: 'Sua resposta',
    pista: 'Preciso de uma pista ({a} de {b})', pistaN: 'Pista {n}', exemploComentado: 'Exemplo resolvido',
    seguir: 'Seguir', ok: 'Certo!', quase: 'Quase', nao: 'Ainda não', metaFeita: 'Meta da bancada cumprida.',
    numeroInvalido: 'Escreva um número, como 12 ou 12,5.', regraTitulo: 'Para o relatório de defesa',
    transfTitulo: 'Agora num caso novo', transfTx: 'Uma pergunta parecida, em outro lugar. É aqui que dá para ver se a ideia ficou: tente sem abrir o exemplo resolvido.',
    resultadoTitulo: 'Missão concluída', nivelTitulo: 'Nível: {n}', nivelExp1: 'Você concluiu usando algum exemplo resolvido. Tente de novo mais tarde, sem ele, para subir de nível.', nivelExp2: 'Você resolveu as etapas por conta própria. Resolva o caso novo sem exemplo para chegar a Transferir.', nivelExp3: 'Você resolveu tudo e ainda aplicou a ideia num caso novo.',
    previsoesAcertos: 'Previsões certas: {a} de {b}', proximaMissao: 'Próxima missão', jogarDeNovo: 'Jogar de novo', retomando: 'Você parou aqui da última vez. Continuando de onde saiu.',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', apagarProgresso: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.',
    quemMantis: 'Mantis, investigador', quemIris: 'Iris, identidade e privacidade', quemVolt: 'Volt, operações',
    etapa: 'Etapa {a} de {b}', transferencia: 'Caso novo', diario: 'Relatório de defesa',
    rodape: 'Mantis.sec faz parte da Code Fauna. Gratuito e open source.', erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.',
  },
  en: {
    titulo: 'Free cybersecurity course, as a game, from scratch · Mantis.sec', voltarMapa: 'Back home', ajustes: 'Settings', fechar: 'Close',
    antesTitulo: 'Before you start',
    antesLead: 'The Digital City lights up at night and some alerts won\'t stop blinking. You arrive as an apprentice defence analyst to learn what matters to protect, investigate signals and respond without panic. No coding needed: everything is simulated and no real attack is taught.',
    antesComo: 'How a mission works', antes1: 'Mantis, Iris or Volt bring an alert from the city.', antes2: 'Before seeing any result, you make a prediction and say how sure you are.', antes3: 'Then you work at the bench: flag log lines, tune permissions, choose controls.', antes4: 'You compare what happened with what you predicted. Surprise is where reasoning gets adjusted.', antes5: 'The mission\'s rule goes into your defence log, in the right words.',
    antesDicas: 'Good to know', antesD1: 'Mistakes cost nothing: every answer is explained and you try again.', antesD2: 'Hints come in steps: first a question, then where to look, and finally a worked example.', antesD3: 'Everything here is simulated: companies, people, addresses and keys are made up for teaching. Nothing is a real system.', antesD4: 'Everything works with a keyboard: Tab to move, Enter or Space to choose.',
    comecarZero: 'Start the investigation', jaJoguei: 'See the map', rever: 'Replay the intro',
    continuarDeOnde: 'Continue where you left off', etapaDe: 'step {a} of {b}', mundo: 'World {n}', emBreve: 'Coming soon',
    nova: 'New', emAndamento: 'In progress', concluida: 'Completed', nivel1: 'Recognise', nivel2: 'Apply', nivel3: 'Transfer',
    xp: '{n} XP',
    licaoTitulo: 'Before you start', licaoIdeia: 'The idea', termosTitulo: 'Words in this mission', noDiaADia: 'In everyday life', naReserva: 'In the city',
    exemploResolvido: 'Worked example', confira: 'Check you got it', comecarMissao: 'Start the mission', pularLicao: 'I know this, skip the lesson',
    caderno: 'Notebook', cadernoTx: 'The words in this mission, to look up whenever you like.',
    previsaoTitulo: 'Before you look: your prediction', certeza: 'How sure are you?', certeza1: 'It\'s a guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    registrarPrevisao: 'Record the prediction', previsaoPede: 'Pick an answer and say how sure you are. A wrong prediction costs nothing.',
    previsaoGuardada: 'Prediction recorded. The bench is now open.',
    previsaoCerta: 'Your prediction was right.', previsaoErrada: 'Your prediction didn\'t match.', previsaoSurpresa: 'You were sure and it didn\'t match. Great: this is the kind of surprise that teaches most. Hold on to the why.',
    bancada: 'Bench', simulacao: 'Simulation', conferir: 'Check', responder: 'Answer', suaResposta: 'Your answer',
    pista: 'I need a hint ({a} of {b})', pistaN: 'Hint {n}', exemploComentado: 'Worked example',
    seguir: 'Continue', ok: 'Right!', quase: 'Almost', nao: 'Not yet', metaFeita: 'Bench goal reached.',
    numeroInvalido: 'Type a number, such as 12 or 12.5.', regraTitulo: 'For the defence log',
    transfTitulo: 'Now in a new case', transfTx: 'A similar question, somewhere else. This is where you can tell whether the idea stuck: try without opening the worked example.',
    resultadoTitulo: 'Mission complete', nivelTitulo: 'Level: {n}', nivelExp1: 'You finished using a worked example. Try again later without it to level up.', nivelExp2: 'You solved the steps on your own. Solve the new case without the example to reach Transfer.', nivelExp3: 'You solved everything and applied the idea to a new case.',
    previsoesAcertos: 'Correct predictions: {a} of {b}', proximaMissao: 'Next mission', jogarDeNovo: 'Play again', retomando: 'You stopped here last time. Picking up where you left off.',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', apagarProgresso: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.',
    quemMantis: 'Mantis, investigator', quemIris: 'Iris, identity and privacy', quemVolt: 'Volt, operations',
    etapa: 'Step {a} of {b}', transferencia: 'New case', diario: 'Defence log',
    rodape: 'Mantis.sec is part of Code Fauna. Free and open source.', erroCarregar: 'Could not open the game. Try reloading the page.',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
