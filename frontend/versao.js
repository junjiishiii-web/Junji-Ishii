/* Versão do Modeler Assistant — ÚNICO lugar para atualizar a cada entrega.
   Regra: MAIOR.MENOR — "menor" sobe com melhorias/correções; "maior" com mudança grande de comportamento.
   A primeira entrada da lista é a versão atual (aparece ao lado do botão Manual e no Manual). */
window.MODELER_VERSOES = [
  {
    numero: '2.84',
    data: '18/12/2026',
    itens: [
      'ChatBOT — executor 1.15 (baixe de novo): o clique nos botões do bot (ex.: "Quero renovar") espera a mensagem com os botões chegar, clica só no botão do bot (não mais nos balões do QA nem em botões de ofertas antigas) e confere que a resposta saiu; se não sair, manda o texto do botão.',
      'ChatBOT: estados como "ConsultaContrato" (a API consultando o contrato) não são mais lidos como "o bot pede o número do contrato" — isso parava o CT por falta de massa logo depois do "Sim" e o bot ficava sem resposta.',
      'ChatBOT: respostas ao disparo HSM — o aceite ("Visualizar") é o próprio "SIM" (não manda "Visualizar" de novo); a recusa abre a conversa com "Agora não"; "[NLU] Perguntou se é golpe" manda "Isso é golpe?" e "Digitou qualquer outra coisa" manda um texto qualquer.',
    ],
  },
  {
    numero: '2.83',
    data: '14/12/2026',
    itens: [
      'Título do CT unido a outro passa a dizer a condição que o CT unido validava. Ex.: o CT que entra no MPL_TLV_TemResidencial (303195) e segue até o DTMF 1 em After Hours (303198) marcava os dois SPs, mas o título não citava o After Hours; agora diz "… tem serviço residencial e, na sequência, DTMF 1 - Comprar outros produtos e está em After Hours". Só vale quando o CT unido é uma continuação do CT principal (o SP dele vem depois nos steps) e o título cabe em 255 caracteres; senão o título original é mantido.',
    ],
  },
  {
    numero: '2.82',
    data: '11/12/2026',
    itens: [
      'Estados NOVOS — tratativa de erro otimizada: cada escada vira UM CT só. REJ: chegada (prompt INI) → REJ1 → REJ2 → MAX REJ, com o destino no fim; SIL: INI → SIL1 → SIL2 → MAX SIL. REJ e SIL ficam em CTs SEPARADOS (o MAX encerra/transfere a chamada, então o outro não teria como continuar). Quando o MAX tem duas saídas (ex.: MenuPME dentro / fora do After Hours), há um CT por saída. Antes eram 6 CTs por estado (um por tentativa); na SPEC v7 os CTs de erro dos 4 estados novos caíram de 23 para 9, sem perder nenhum prompt nem SP.',
      'Prompt de saída do MAX que a SPEC cita mas não existe na aba do destino (ex.: *_MaxREJ_TLV_F na aba Tchau) não é mais trocado por outro prompt qualquer do destino: o CT mostra o prompt que a SPEC manda tocar (sem texto) e a Revisão Necessária avisa que ele não está cadastrado.',
    ],
  },
  {
    numero: '2.81',
    data: '11/12/2026',
    itens: [
      'Correção: ScriptPoints com a condição "... ouvindo prompt com sufixo *_PME" ficavam SEM CT (ex.: 303201 — MPL_TLV_TemMovel, DTMF "Comprar outros produtos", CNPJ/mailing sócio, MenuPME; e o 303184). O motor lia a palavra "su-FIXO" como "cliente de linha fixa", o que conflitava com o cliente celular do estado e descartava o CT sem avisar. Agora só a palavra inteira "fixo/fixa" conta como linha fixa.',
      'Rollback no Versionamento ficou completo: quando um bloco posterior traz "Rollback nas alterações" para um estado (ex.: MPL_TLV_MenuClienteNET, MPL_TLV_SomenteProdMovel e MPL_TLV_ProdResEMovel na v6), as alterações ANTERIORES desse mesmo estado também deixam de ser mapeadas (e seus SPs da BI deixam de contar como novos). Alterações posteriores ao rollback continuam valendo.',
    ],
  },
  {
    numero: '2.80',
    data: '11/12/2026',
    itens: [
      'Rollback no Versionamento: se uma alteração aparece como desfeita ("Rollback", "Roll-back", "Reversão", "Revertido", "retorno ao comportamento anterior"), ela NÃO é mais mapeada — como houve rollback, nada foi alterado na URA. Vale para a linha do estado (só aquele estado sai), para o cabeçalho do projeto (o projeto inteiro sai, nenhum CT é gerado) e para os ScriptPoints da Versionamento BI (SPs de estado desfeito deixam de contar como novos).',
      'A aba Revisão Necessária lista o que foi desconsiderado por rollback; se o mesmo estado tem outra linha de alteração sem rollback, ela é mantida e o aviso pede para conferir.',
    ],
  },
  {
    numero: '2.79',
    data: '04/12/2026',
    itens: [
      'Estado NOVO ("Novo estado criado" no versionamento) agora é mapeado 100%: o motor não reconhecia a frase "Novo estado criado" (só "estado novo") e por isso ignorava a tratativa de erro do MenuPME. Agora cada linha da SPEC de um estado novo vira CT — REJ 1ª vez, REJ 2ª vez (MAX REJ, com os ramos After Hours / fora do After Hours), SIL 1ª vez e SIL 2ª vez (MAX SIL) —, com o prompt de cada tentativa (ex.: MenuPME_REJ, MenuPME_SIL) e o SP herdado da origem ("Trazer marcação de origem"), sem "SP PENDENTE".',
      'Esses CTs entram em bloco próprio no fim da lista (a numeração dos CTs anteriores não muda). Prompts do estado novo que ainda não tocam em nenhum CT ganham CT de fraseologia.',
    ],
  },
  {
    numero: '2.78',
    data: '03/12/2026',
    itens: [
      'Regressivos do projeto: (1) CTs de chave do projeto DESLIGADA — o ramo legado da SPEC (explícito, ou o "Else" da condição nova) com o título dizendo a chave (ex.: "Dado chave HabilitaMenuPME DESLIGADA ..."), a chave em Pré-requisito e Massa e os SPs novos que NÃO podem ser marcados; (2) CTs de cliente FORA do mailing de sócio e sem CNPJ — não entra no menu novo e segue o fluxo seguinte. As chaves do projeto são as que condicionam 2 ou mais SPs novos (chave sub-validação, como a de CNPJ alfanumérico, fica de fora).',
      'Regressivos que já existiam e validavam esse ramo legado (ex.: CT-30, CT-40, CT-42) ganharam o título correto: o CT-30 dizia "chave DNISHabilitaWhatsInicio DESATIVADA", mas o caminho dele é a chave HabilitaMenuPME desligada. Os CTs novos entram em bloco próprio no fim da lista (a numeração dos anteriores não muda).',
    ],
  },
  {
    numero: '2.77',
    data: '01/12/2026',
    itens: [
      'Aba Legenda: a tabela "VDNs de Transferência Extraídos do EEP" não fica mais em branco quando o EEP traz a segmentação de transferência ATH — lista cada regra (perfil do cliente → ID, ex.: Empresas PME + cliente Claro móvel → IDDNIS+BASE+08) e o CT do bloco de segmentação que a valida.',
    ],
  },
  {
    numero: '2.76',
    data: '01/12/2026',
    itens: [
      'As abas "Cenários (BDD)" e "Execução dos Testes" eram praticamente iguais e foram unidas: ficou só a "Execução dos Testes". O botão 📋 Copiar (steps do CT para colar no JIRA) passou para o canto direito do cabeçalho da tabela de steps, na coluna "Resultado Esperado / Prompt".',
    ],
  },
  {
    numero: '2.75',
    data: '01/12/2026',
    itens: [
      'Regra de transferência ATH do EEP: a tabela "Segmentação de transferência" (perfil do cliente → ID, ex.: Empresas PME + cliente Claro móvel → IDDNIS+BASE+08) vive no escopo, não na SPEC. A modelagem agora lê essas tabelas do EEP e gera um bloco próprio de CTs PROGRESSIVOS (um por ID de transferência), no fim da lista — os CTs anteriores mantêm a numeração. Cada CT traz a massa do perfil (segmento, produtos fixos, cliente Claro móvel) e o ID esperado.',
    ],
  },
  {
    numero: '2.74',
    data: '01/12/2026',
    itens: [
      'CT de fraseologia (prompt/locução) não é mais "SP PENDENTE": os prompts herdam a marcação de ORIGEM ("Trazer marcação de origem") e o SP já vem do caminho (ex.: estados de Transfer). O CT deixa de ter o sufixo "b" no ID e o aviso ⚠️ SP PENDENTE.',
    ],
  },
  {
    numero: '2.73',
    data: '01/12/2026',
    itens: [
      'Desempenho: a modelagem voltou a ser rápida (a 2.72 travava em "Montando o bloco regressivo" por causa da busca de caminho coerente: 393 s → ~70 s no IVR-246709, localmente).',
      'Nome do CT agora diz o tipo de produto do cliente quando os steps exigem (RTDM): "Dado cliente ANINÃO com apenas produto móvel com a chave ... ativa, Quando ...".',
    ],
  },
  {
    numero: '2.72',
    data: '01/12/2026',
    itens: [
      'Coerência dos CTs: as condições de TODOS os steps precisam valer na mesma ligação. O caminho até o estado e a jornada até o fim agora evitam contradições (ex.: "Não ligou de celular" no step 2 e "Ligou de celular? SIM" no step 8; chave ligada num estado e desligada em outro; ANI Sim x ANI Não). CT que ainda assim se contradiz ganha o aviso "⚠️ CT incoerente" e entra na Revisão Necessária.',
      '"Não ligou de celular" deixa de ser lido como celular (Celular/Fixo agora mostra "fixo"); no nome do CT vira "liga de telefone fixo (não é celular)". ANINÃO/ANISIM do nome só vêm de condição de perfil do ANI — nunca do nome de uma chave (ex.: "Chave ANISIM desativada").',
    ],
  },
  {
    numero: '2.71',
    data: '25/11/2026',
    itens: [
      'Nome do CT: sai "na jornada de homologação" (todos os testes são em HML) e ANINÃO/ANISIM só aparece quando a SPEC exige. O "Dado" descreve o cliente pelo que o CT precisa — de onde liga (celular/fixo) e a primeira chave do caminho: "Dado cliente que liga de celular com a chave DNISHabilitaWhatsInicio ativa, Quando Chave HabilitaMenuPME LIGADA, DNIS na chave DNISHabilitaPME e das 00:00 às 11:59, Então …". As últimas condições do caminho vão no "Quando"; se não couber nos 255 caracteres do XRAY, o prompt sai do nome (continua nos steps).',
    ],
  },
  {
    numero: '2.70',
    data: '25/11/2026',
    itens: [
      'Ordem dos CTs de um estado agora segue a ORDEM DA SPEC (a primeira saída marcada na SPEC vira o CT-01), em vez de ordem alfabética da condição. ANINÃO continua antes de ANISIM.',
    ],
  },
  {
    numero: '2.69',
    data: '25/11/2026',
    itens: [
      'Chave desativada ("DNIS fora da chave X"): COM marcação (SP) nova continua CT PROGRESSIVO do projeto (só vem depois dos CTs de chave ligada); SEM marcação nova é REGRESSIVO — valida o que já existe em produção, garantindo que o projeto novo suba com a chave desligada sem impactar o legado. Corrige a 2.68, que mandava todos para o regressivo.',
    ],
  },
  {
    numero: '2.68',
    data: '25/11/2026',
    itens: [
      'Chave desativada / "DNIS fora da chave X" é REGRESSIVO, mesmo quando marca ScriptPoint novo: o CT vai para o bloco Regressivo (depois dos CTs progressivos do projeto) e o SP novo continua contando na cobertura das Marcações de BI (não aparece como SP de produção).',
    ],
  },
  {
    numero: '2.67',
    data: '25/11/2026',
    itens: [
      'Ramo oposto da condicional nova (chave desativada / fora da chave / fluxo legado com SP já existente) deixa de ser CT do projeto: agora entra no bloco REGRESSIVO, depois dos CTs progressivos. Os CTs do projeto (bloco 1 em diante) ficam só com o que é novo desta versão; ramos de chave desativada que ainda têm SP novo continuam no projeto, mas vêm por último.',
    ],
  },
  {
    numero: '2.66',
    data: '24/11/2026',
    itens: [
      'Automação › URA Legado: as pastas dos logs passam para a CPSNETUR99 (\\\\CPSNETUR99\\lmcti\\Data\\UraLog\\… e \\\\CPSNETUR99\\lmcti\\Data\\IntegracaoLog\\…, arquivos com o Node 1899). Quem tinha salvo uma URA de BH é corrigido sozinho ao abrir a aba.',
    ],
  },
  {
    numero: '2.65',
    data: '24/11/2026',
    itens: [
      'Automação › URA Legado: as URAs de BH (BHZNETUR95, BHZNETUR96, BHZETAECUR98 e BHZNETAECUR99) foram desativadas; fica só a CPSNETUR99 (IP 172.19.1.29, Node 1899, 0019 2137-5400), já escolhida.',
    ],
  },
  {
    numero: '2.64',
    data: '30/10/2026',
    itens: [
      'Exportar com o filtro de SPEC: com um filtro ativo (ex.: CRN), o xlsx, o PDF da execução e o ZIP de evidências saem SÓ com os CTs filtrados. No xlsx, Legenda, Marcações de BI e SPs de regressão acompanham o recorte e a Capa informa "Exportação filtrada: SPEC CRN — 17 de 53 CTs"; o nome dos arquivos ganha o sufixo da SPEC e os botões mostram "(filtro: CRN)".',
    ],
  },
  {
    numero: '2.63',
    data: '30/10/2026',
    itens: [
      'Dados da massa mais objetivos: "Segmento: 10 (ComboMulti)" (sem texto explicativo; quando o cliente é CM não lista outros segmentos), códigos no formato "código (NOME)" para StatusContrato, identificação, pagamento, fatura e VT, e o escopo "produto Residencial + celular" não entra mais em Produto/linha — só o que a navegação do CT realmente exige.',
    ],
  },
  {
    numero: '2.62',
    data: '30/10/2026',
    itens: [
      'Projeto de Ativação de Chip: todo CT traz no "Dados da massa" o escopo do projeto — cliente ComboMulti OBRIGATÓRIO (possui produto Residencial — Internet/TV... — E linha de celular; segmento 10, também 13/14/16). A definição de ComboMulti passa a aparecer em todo CT com CM.',
      'Modelagens salvas no navegador por versões anteriores recebem o bloco "Dados da massa" automaticamente ao abrir (sem mexer em status/evidências); se a numeração dos CTs mudou, a aba Massa de Testes avisa para gerar de novo.',
    ],
  },
  {
    numero: '2.61',
    data: '30/10/2026',
    itens: [
      'Massa de Testes com a base de conhecimento da squad (planilha "Documentação importante"): estado ou chave com "CM" no nome = cliente ComboMulti (segmento 10; também CM: 13, 14 e 16), mesmo com a chave desligada; segmentos por nome (Black 1, Blue 2, Red 3, White 4, PME 6, Black VIP 7, Jovem 9, Grey 17...); StatusContrato (1 conectado; desconectado inadimplência 23/29/32/34; desabilitado 24...), Status de identificação (1 não identificado; 4/5 identificado), forma de pagamento, Status da fatura e Status VT com os códigos.',
    ],
  },
  {
    numero: '2.60',
    data: '30/10/2026',
    itens: [
      'Massa de Testes: além das condições do caminho, cada CT ganha o bloco "📦 Dados da massa para este CT" com o que o cliente/API precisam ter, lido das condições da SPEC: Segmento (ex.: ComboMulti = segmento 10), StatusContrato (1 = conectado), Documento, Produto/linha, Quantidade, Chaves (ativa/desativada), Dado/retorno de API, API/serviço, Base/mailing, Recência/prazo e Horário/data. Também vai para a aba Massa_Testes do Excel.',
    ],
  },
  {
    numero: '2.59',
    data: '30/10/2026',
    itens: [
      'Filtro por SPEC nas abas Cenários (BDD) e Execução dos Testes: com SPECs encadeadas, botões (URAID, CRN, MÓVEL, SEGMENTOS...) mostram só os CTs que passam pela(s) SPEC(s) escolhida(s), com a contagem de cada uma; "Todas" volta ao normal. Saídas para SPEC não anexada aparecem como "(saída)".',
    ],
  },
  {
    numero: '2.58',
    data: '30/10/2026',
    itens: [
      'Modelagem ENCADEADA de várias SPECs: o campo da SPEC aceita 2 ou mais arquivos (ex.: URA Identificadora + CRN). O fluxo começa na URAID e continua na CRN nas saídas marcadas como "MIGRAÇÃO SPEC CRN" (coluna Observações); o CT percorre as duas SPECs de ponta a ponta e o step mostra a migração e a SPEC de cada estado. Saídas para uma SPEC não anexada (Móvel, TLV...) terminam a jornada com o aviso.',
      'Estados alterados em SPECs com o versionamento numa coluna a mais (URA Identificadora) agora são lidos; os títulos de seção do changelog ("ATIVAÇÃO DE CHIP") não viram estado.',
      'O caminho até um estado passa a evitar ramos de erro/tentativas esgotadas (atalhos) e, quando o contexto de entrada do projeto numa SPEC seguinte cita um estado da anterior (ex.: "aceitaram o chute de ativação de chip na URAID"), o CT passa por esse estado.',
    ],
  },
  {
    numero: '2.57',
    data: '27/10/2026',
    itens: [
      'Nome do CT mais claro: "Dado cliente ..., Quando <a condição específica que o CT valida>, Então URA deve ir para o estado X (prompt Y) e marcar o ScriptPoint N" — sem emojis e sem o texto genérico "percorrer o caminho de entrada até o estado".',
      'Pré-requisito mais claro: ANI, Estado, Caminho de condições (as condições anteriores) e Condição a validar, em campos separados.',
    ],
  },
  {
    numero: '2.56',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.14 (baixe de novo): CT em que o bot NÃO deve responder (@{semMensagem}) agora espera o mesmo tempo da resposta do bot (3 min por padrão, antes eram 40 s) e confere de novo no fim; se o bot responder, mesmo atrasado, o CT fica Não OK (é bug).',
      'ChatBOT: a resposta do bot é detectada pelos balões novos (o WhatsApp Web só mantém as últimas mensagens na tela, o que fazia a contagem falhar); a conversa e o print ficam só com as mensagens deste CT.',
    ],
  },
  {
    numero: '2.55',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.13 (baixe de novo): o print da evidência traz a conversa do CT inteira, sem corte (a janela estica na altura só durante o print), com o cabeçalho do bot e sem as mensagens dos CTs anteriores.',
    ],
  },
  {
    numero: '2.54',
    data: '27/10/2026',
    itens: [
      'ChatBOT: nova opção "Buscar o trace no Grafana automaticamente" (aba Automação). Por padrão fica em Não: o executor não pede login no Grafana e a conferência fica pela conversa.',
      'ChatBOT: no 🔎 Conferir evidência dá para colar o link do trace no Grafana (aberto na sua aba já logada) e salvar; ele vira a evidência Grafana_<CT>_link.txt e aparece como "📈 Abrir o trace desta conversa no Grafana". Rodar o CT de novo remove o link antigo.',
    ],
  },
  {
    numero: '2.53',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.12 (baixe de novo): na entrada inválida, se o WhatsApp Web não aceitar o emoji, o executor envia "oi" (também não é um valor válido para o bot).',
    ],
  },
  {
    numero: '2.52',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.11 (baixe de novo): CTs de entrada inválida (ex.: "[No input] Mensagem em formato não suportado") começam com um emoji (😀) em vez de "SIM"; "intenção não identificada" começa com um texto sem sentido. Os demais CTs continuam começando com "SIM".',
      'ChatBOT: quando o esperado do passo é o bot NÃO responder (@{semMensagem}), o executor espera ~40 s e confere que ele ficou calado (OK) em vez de interromper o CT; o próximo CT começa sem esperar despedida. A tela do CT mostra "🔇 o bot NÃO deve responder".',
      'Executor: a janela do executor não quebra mais ao mostrar emojis.',
    ],
  },
  {
    numero: '2.51',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.10 (baixe de novo): a evidência traz o link do trace da conversa no Grafana (Explore, mesmo formato do link usado pelo QA), no .txt e como "📈 Abrir o trace desta conversa no Grafana" no 🔎 Conferir evidência.',
    ],
  },
  {
    numero: '2.50',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.9 (baixe de novo): o print da evidência mostra só a conversa com o bot (cabeçalho, mensagens e botões), sem a lista de conversas nem o resto da janela; mensagens com "Ler mais" já aparecem abertas.',
    ],
  },
  {
    numero: '2.49',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.8 (baixe de novo): depois de cada conversa busca o trace no Grafana do ChatBOT (http://10.169.0.216:30300, Conversation Finder) e confere os SPs esperados do CT (spt/spp), além das respostas do bot. Faltou SP = Não OK. O trace (.json) entra na evidência junto com a conversa e o print.',
      'Esse Grafana exige login: na 1ª vez o executor abre o Grafana na própria janela do Chrome dele para você entrar com seu usuário; a sessão fica salva no perfil do executor (a senha não passa pelo executor nem pelo site). Sem login, a conferência continua só pela conversa.',
    ],
  },
  {
    numero: '2.48',
    data: '27/10/2026',
    itens: [
      'ChatBOT — executor 1.7 (baixe de novo): espera até 3 min pela resposta do bot (antes 45 s; o bot de HML às vezes leva mais de 1 min). O tempo pode ser mudado em 🤖 Automação → ChatBOT → "Tempo máximo esperando a resposta do bot". Se o bot não responder nesse tempo, o CT para em vez de mandar o próximo passo e misturar a conversa.',
      'Mensagens longas do bot cortadas com "Ler mais" são abertas antes de ler a conversa, para a conferência ver o texto inteiro.',
    ],
  },
  {
    numero: '2.47',
    data: '27/10/2026',
    itens: [
      'Executor: o download sai com a versão no nome (ModelerExecutor_v1.6.zip, pasta ModelerExecutor_v1.6), para não confundir com downloads antigos. A seção "Executor automático" mostra a versão disponível para download e a que está rodando na máquina, e avisa quando há uma mais nova.',
    ],
  },
  {
    numero: '2.46',
    data: '27/10/2026',
    itens: [
      'Modelagem de PONTA A PONTA: todo CT agora segue a jornada até a transferência/fim da chamada, passando pelos estados de coleta de dado e menus (ex.: SwitchRecencia → ConfirmaDados → ... → transferência), pelo caminho feliz — ramos de erro/tentativas/silêncio ficam de fora.',
      'CTs cujo caminho já está contido em outro CT (mesmos estados e transições) são unidos em um só: o texto traz "Também valida" e os SPs ficam somados. A quantidade total de CTs diminui e nada deixa de ser validado. CTs de cenário de transferência (um por target) não são unidos.',
    ],
  },
  {
    numero: '2.45',
    data: '27/10/2026',
    itens: [
      'Massa de Testes: 📎 Importar massa de uma planilha (Excel/CSV) em qualquer formato — blocos com título (ex.: "CEP NÃO CABEADO" com CEP/NÚMERO, "CLIENTE MÓVEL REPROVADO" com CPFs), tabela (uma massa por linha, com colunas de perfil/crédito/observação) ou valores soltos. A ferramenta reconhece CPF, CNPJ, CEP, nº, contrato, nome, e-mail, nascimento e celular, e escolhe a massa de cada CT comparando a descrição da massa com a condição do CT (grupo/cabeamento, cliente Claro Móvel, crédito), usando linhas diferentes para CTs diferentes.',
      'Antes de gravar, uma prévia mostra a massa de cada CT, de onde ela veio e os CTs sem massa que combine (em amarelo). Ao aplicar, ela vira a massa própria do CT.',
    ],
  },
  {
    numero: '2.44',
    data: '23/10/2026',
    itens: [
      'ChatBOT — executor 1.6 (baixe de novo): uma conversa por CT. Antes de mandar o "SIM" o executor espera o bot ENCERRAR a conversa anterior (mensagem de despedida) e, no fim de cada CT, espera o encerramento antes do próximo — o "SIM" não cai mais no meio da conversa anterior.',
      'Cada passo segue o CT modelado: clica no botão do caminho (ex.: "Quero renovar" / "Não tenho interesse"), fica em silêncio quando o passo é de silêncio, manda a massa quando o bot pede um dado e, se a massa estiver vazia, para o CT com o aviso em vez de mandar outra coisa.',
      '🔎 Conferir evidência no ChatBOT mostra o print e a conversa da última execução do CT.',
      'Executar de novo o mesmo CT substitui a evidência automática anterior (ChatBOT_/Log_URA_/Rogue_) e a nota [Auto] do comentário; anexos e comentários feitos à mão ficam.',
    ],
  },
  {
    numero: '2.43',
    data: '23/10/2026',
    itens: [
      'Correção: "▶ Iniciar execução do plano" não abria com o ChatBOT selecionado (a janela procurava a URA/esteira, que não existe no ChatBOT). Agora mostra o bot do WhatsApp e oferece a execução automática; a guiada (ligação) fica só para URA.',
    ],
  },
  {
    numero: '2.42',
    data: '23/10/2026',
    itens: [
      'Executor 1.5: o iniciar_executor.bat não depende mais do requirements.txt (instala pywinauto e playwright pelo nome) e, se for aberto de dentro do .zip, avisa para extrair a pasta primeiro. Título e mensagens deixaram de citar só o Avaya: o mesmo executor atende URA e ChatBOT.',
    ],
  },
  {
    numero: '2.41',
    data: '23/10/2026',
    itens: [
      'ChatBOT (WhatsApp) — execução automática: escolha ChatBOT na aba 🤖 Automação e use ▶ Executar → 💬 Conversar e executar, ou o plano inteiro. O executor 1.4 abre uma janela própria do Chrome com o WhatsApp Web (na 1ª vez leia o QR code), conversa com o bot de HML 551136310228: começa com "SIM", clica nos botões / manda o texto que a SPEC aceita em cada transição e, quando o bot pede um dado, manda a massa. A conversa (.txt) e um print (.png) viram a evidência; o site confere se cada resposta esperada do bot apareceu e sugere OK / Não OK.',
      'Modelagem: a coluna "Dígito / Valor" das SPECs Rogue (o que o cliente manda/clica em cada transição) passa a ser lida e acompanha cada passo do CT.',
      'Massa de Testes: novos campos CNPJ, Nome completo, E-mail, Nascimento e Celular. Regra: se o CT tem massa própria vale só ela; se está vazia vale a massa padrão.',
    ],
  },
  {
    numero: '2.40',
    data: '21/10/2026',
    itens: [
      'Executor 1.3 (baixe de novo): "⏹ Parar a execução" para na hora — interrompe as esperas, desliga a chamada e o CT continua pendente (antes o executor só olhava o pedido entre um passo e outro).',
      'Log da URA Legado: se a pasta de rede não abrir pelo nome (\BHZNETAECUR98\lmcti), o executor tenta pelo IP da URA, e a mensagem diz o que falhou (pasta compartilhada, UraLog ou pasta do dia).',
    ],
  },
  {
    numero: '2.39',
    data: '21/10/2026',
    itens: [
      'Executor 1.2 (baixe de novo): corrige "só o 1º CT liga e os seguintes não acham o one-X" — todos os CTs agora rodam na mesma linha de execução do Windows que controla o one-X.',
      'Janela da execução: o ✕ Fechar do topo (e o Esc) sempre fecha; na execução automática também para o executor e a janela não reabre. Saíram os botões "Fechar" de baixo. No plano guiado o botão de baixo virou "⏸ Pausar".',
      'Resumo da execução automática: "Continuar pelos pendentes" continua no automático, e "🔁 Repetir os bloqueados" roda de novo os CTs que deram erro.',
    ],
  },
  {
    numero: '2.38',
    data: '21/10/2026',
    itens: [
      'Executor 1.1 (baixe de novo na aba 🤖 Automação): corrige "O Avaya one-X Communicator não está aberto" com o one-X aberto — o executor perdia a janela durante a chamada quando ela estava atrás de outra ou parcialmente fora do monitor. Agora acha o one-X pelo programa (onexcui.exe), não depende de a janela estar em primeiro plano e tenta de novo se a janela "piscar".',
      'O site avisa quando o executor rodando na máquina é de uma versão antiga.',
    ],
  },
  {
    numero: '2.37',
    data: '20/10/2026',
    itens: [
      'Projetos de transferência: cada CT agora segue um caminho da SPEC que respeita o cenário do EEP — crédito aprovado/reprovado, cliente/não cliente Claro Móvel e CEP cabeado/não cabeado (cablingtype) — tanto na transição final para a transferência quanto nos ramos do meio do caminho (antes o caminho pegava o ramo "mais fácil", ex.: "Crédito APROVADO" num cenário de crédito reprovado). Some o aviso ⚠️ Divergente do cenário nesses CTs.',
      'Entre caminhos equivalentes, prefere transferir sem passar por erro (max erro/silêncio/rejeição), salvo nos cenários de timeout. Se a SPEC não tiver o ramo do cenário, o CT continua no caminho padrão com o aviso "condições do cenário não localizadas na SPEC".',
    ],
  },
  {
    numero: '2.36',
    data: '20/10/2026',
    itens: [
      'Execução de um CT: o botão 📞 Ligar e executar já inicia a execução automática só daquele CT pelo executor (liga pelo Avaya, digita os passos, desliga e confere a evidência). Sem o executor rodando, a tela explica como iniciá-lo; o "copiar número" continua disponível para ligar à mão.',
    ],
  },
  {
    numero: '2.35',
    data: '20/10/2026',
    itens: [
      'Massa de Testes: o detalhamento da "Condição da massa" também aparece em modelagens salvas antes da 2.34 (montado a partir do cenário do EEP e dos passos do CT), sem precisar gerar de novo. Condições divergentes do cenário ficam em vermelho.',
    ],
  },
  {
    numero: '2.34',
    data: '20/10/2026',
    itens: [
      'Massa de Testes: a coluna "Condição da massa" diz como o cliente/chaves precisam estar em cada CT — perfil do ANI, restrições (linha, AfterHours, MPL…), a linha do cenário do EEP (grupo, critério ex.: cablingtype = 0, cliente Claro Móvel, crédito, target esperado) e as condições da SPEC no caminho que dependem do cliente (DNIS, chaves ativadas/desativadas, regras de segmento, RTDM…). Também no xlsx (Massa_Testes).',
      'Quando o caminho da SPEC contradiz o cenário do EEP (ex.: cenário "Crédito Reprovado" passando por "Crédito APROVADO"), a condição aparece marcada como ⚠️ Divergente do cenário.',
      'Correção no motor: as regras que preferem o ramo "Else"/padrão e reconhecem chave "não"/desligada não funcionavam (caractere inválido na expressão); voltam a valer.',
    ],
  },
  {
    numero: '2.33',
    data: '20/10/2026',
    itens: [
      'Automação (etapa 4) — execução automática pelo Avaya one-X: baixe o executor na aba 🤖 Automação (seção "Executor automático"), rode o iniciar_executor.bat e use ▶ Iniciar execução do plano → 🤖 Automático. Para cada CT o executor disca, digita o código da esteira (ROGUE), acompanha o log da URA em tempo real e digita as teclas de cada passo quando a URA toca o prompt (URA Legado), desliga e devolve o log da chamada; o site confere os SPs e grava status e evidência sozinho, e passa para o próximo CT.',
      'Massa de Testes: cada CT ganhou campos de CPF/CNPJ, Contrato, CEP e Nº da casa (salvos), e uma massa padrão para todos; a automação digita esses dados quando o passo pede.',
      'Segurança do executor: só aceita comandos do Modeler Assistant e só disca para os números das URAs de homologação cadastradas.',
    ],
  },
  {
    numero: '2.32',
    data: '20/10/2026',
    itens: [
      'Automação: removidos os campos Ambiente, Origem da ligação e Número de origem (ANI) da configuração. O ANI fica só na conferência ("ANI que ligou"), lembrado depois da primeira vez.',
    ],
  },
  {
    numero: '2.31',
    data: '20/10/2026',
    itens: [
      'Execução guiada: o botão 📞 Ligar virou 📋 Copiar número — o Avaya one-X não abre links de telefone (o Windows oferecia Chrome/Edge/Skype). Copie e, no one-X, clique em "Insira um nome ou número", Ctrl+V e Enter.',
    ],
  },
  {
    numero: '2.30',
    data: '20/10/2026',
    itens: [
      'Correção: "Erro ao cruzar as documentações no servidor: Resposta de progresso inválida". Quando o servidor gratuito reinicia no meio da modelagem (troca de versão, dormir/acordar), a tela agora espera ele voltar e, se a modelagem se perdeu, reenvia a SPEC/EEP e recomeça sozinha.',
      'Tela inicial: o quadro de upload ficou mais largo — o seletor "Transferência Pura (IDs do EEP)" não vaza mais e o nome do EEP aparece inteiro.',
    ],
  },
  {
    numero: '2.29',
    data: '20/10/2026',
    itens: [
      'Automação: ▶ Iniciar execução do plano (aba Automação e Execução dos Testes) e ▶ Executar em cada CT. Um CT por vez: número a discar, código da esteira (ROGUE), teclas e prompts de cada passo; ao clicar em "Terminei a ligação" a conferência abre já buscando a evidência e, ao aplicar, segue para o próximo CT. Pular, voltar, pausar e resumo final (OK / Não OK / pendentes).',
      'Número a discar travado e no formato do Avaya (00 + DDD): 0031 2108-6950, 0019 2137-5400, ROGUE 0021 3616-1194 216915 (o código 216915 faz parte da discagem; é o contato "Rogue Esteiras" do Avaya). O botão 📋 Copiar número copia o número para colar no Avaya one-X.',
    ],
  },
  {
    numero: '2.28',
    data: '20/10/2026',
    itens: [
      'Projeto COM navegação alterada na SPEC e tabela de cenários/targets de transferência no EEP: além dos CTs de navegação do projeto, cada cenário/target ganha o seu CT de transferência ATH (todos os targets são validados). Antes só saíam os CTs de navegação (ex.: 9 CTs, sem cobrir os 22 targets).',
    ],
  },
  {
    numero: '2.27',
    data: '20/10/2026',
    itens: [
      'Projeto de transferência detectado automaticamente: se o EEP traz a tabela de cenários com IDs/targets e o projeto não aparece no versionamento da SPEC, a modelagem vira de TRANSFERÊNCIA (1 CT por cenário, todos os targets) mesmo com o seletor em "Alteração de SPEC". Antes saíam só alguns CTs, pelo modo por IVR.',
      'Plano B de leitura: se a estrutura da tabela do EEP não for reconhecida, os IDs/targets são lidos da lista de números após o cabeçalho "Target".',
    ],
  },
  {
    numero: '2.26',
    data: '20/10/2026',
    itens: [
      'Transferência Pura (projeto sem alteração de navegação): lê a tabela de cenários com TARGET/VDN/ID de transferência do EEP (PDF, docx ou xlsx) e gera 1 CT por cenário, percorrendo a SPEC (que serve só de base de navegação) pelo caminho mais fácil até a transferência ATH e validando o ID esperado. Resumo no padrão do Jira ("Dado Ind.Atend.101 do Grupo 1…, Quando … na transferencia para ATH, Então é direcionado para taxonomia 2730835") e último step "Encerrar a chamada e validar o target". O IVR do projeto não precisa estar no versionamento da SPEC.',
    ],
  },
  {
    numero: '2.25',
    data: '20/10/2026',
    itens: [
      'ROGUE sem download: favorito ➜ Enviar ao Modeler (arraste o botão da conferência para a barra de favoritos). Com o trace aberto no Grafana, um clique lê o trace e copia; no Modeler, 📋 Colar trace do Grafana carrega e confere. Se a aba do Grafana foi aberta pelo link do Modeler, o trace chega sozinho. O download manual (Inspect → Data → Download) continua disponível.',
    ],
  },
  {
    numero: '2.24',
    data: '20/10/2026',
    itens: [
      'Automação (etapa 3, sem instalar nada) — URA Legado: botão 📁 Buscar minha chamada. Na primeira vez o Chrome/Edge pede a pasta \\\\URA\\lmcti\\Data (fica lembrada); depois a ferramenta abre UraLog\\AAAA\\MM\\DD sozinha, procura o ANI em todos os canais do dia, carrega o Log URA e o Log Integração do mesmo canal e mostra a chamada mais recente já conferida. Precisa estar na VPN. O carregamento manual continua disponível.',
      'ROGUE: link direto para o Conversation Finder das últimas 3 horas.',
    ],
  },
  {
    numero: '2.23',
    data: '20/10/2026',
    itens: [
      'Execução dos Testes: cada CT ganhou o botão 🔎 Conferir evidência (ao lado de Anexar evidência). Ele abre a conferência já no CT — carregue o log da URA Legado ou o trace do ROGUE, veja os SPs/prompts conferidos e confirme: status, comentário e evidências caem no próprio CT, sem trocar de aba. A tecnologia e a URA/esteira vêm da aba 🤖 Automação.',
    ],
  },
  {
    numero: '2.22',
    data: '20/10/2026',
    itens: [
      'Automação (etapa 2) — conferência do ROGUE: carregue o trace da conversa exportado do Grafana (Conversation Finder → ConversationId → Inspect → Data → Download). A ferramenta lê estados, SPs de transição e de prompt, prompts tocados, saídas escolhidas e transferência (inclusive CRN → TLV no mesmo trace), confere com o esperado do CT e sugere OK / Não OK. "Aplicar no CT" anexa o resumo da jornada e o JSON do trace como evidência.',
    ],
  },
  {
    numero: '2.21',
    data: '20/10/2026',
    itens: [
      'Automação (etapa 2) — conferência da URA Legado: depois de ligar, carregue os 2 logs da chamada — Log URA (UraLog\...\URADebug_AAAA-MM-DD_node_canal.txt) e Log Integração (IntegracaoLog\...\IntegracaoDebug_AAAA-MM-DD_node_canal.txt), cada um no seu campo; a ferramenta avisa se não forem do mesmo dia/node/canal. A ferramenta separa as chamadas do arquivo, acha a sua pelo ANI, confere os SPs e prompts esperados do CT e sugere OK / Não OK. "Aplicar no CT" grava o status e anexa o trecho da chamada como evidência (tokens mascarados).',
      'Ao escolher a URA Legado, o caminho dos logs (\\\\URA\\lmcti\\Data\\UraLog\\AAAA\\MM\\DD\\URADebug_AAAA-MM-DD_node_canal.txt) é preenchido; no ROGUE, o Grafana (Conversation Finder / Jaeger).',
    ],
  },
  {
    numero: '2.20',
    data: '20/10/2026',
    itens: [
      'Automação: em URA Legado, escolha a URA que recebe as chamadas (BHZNETUR95, BHZNETUR96, BHZETAECUR98, BHZNETAECUR99 ou CPSNETUR99, com IP e Node); em URA ROGUE, escolha a esteira do CRN (Principal ou Esteira 1-A a 9-I, com o código HML). O número a discar é preenchido sozinho e a URA/esteira vai para o roteiro.',
    ],
  },
  {
    numero: '2.19',
    data: '20/10/2026',
    itens: [
      'Nova aba 🤖 Automação (etapa 1): escolha a tecnologia (URA Legado, URA ROGUE ou ChatBOT WhatsApp), preencha os dados de execução (número/VDN, origem Avaya ou celular, ANI, diretório dos logs da URA ou URL do Grafana, outras informações) e gere o roteiro de automação (.json) com os steps, DTMFs, prompts e SPs esperados dos CTs escolhidos.',
    ],
  },
  {
    numero: '2.18',
    data: '20/10/2026',
    itens: [
      'Prompts: SPECs em que a tabela de prompts tem as colunas "Fala" e "Texto" (a "Fala" vazia ou só com "...") agora têm o prompt lido da coluna com conteúdo real. Antes esses estados ficavam sem prompt, e os steps mostravam só o SP (ex.: RecusaContato com spt=29 e nenhum nome/conteúdo de prompt). Todo step de estado com prompt passa a mostrar o nome (ID) e o conteúdo.',
    ],
  },
  {
    numero: '2.17',
    data: '19/10/2026',
    itens: [
      'Mapear 100% da SPEC: deixe o campo IVR vazio (sem EEP) ou escreva "Mapear 100%" para modelar TODOS os estados e TODAS as saídas da SPEC, sem filtrar por IVR/versão (inclui todos os prompts ainda não ouvidos em algum CT). Não gera bloco regressivo (tudo é testado).',
      'Telas e exportações preparadas para milhares de CTs: os cenários são carregados em lotes ao rolar a página e o xlsx aceita até 20 mil CTs.',
    ],
  },
  {
    numero: '2.16',
    data: '16/10/2026',
    itens: [
      'EEP opcional: incidentes/correções sem escopo podem ser modelados só com a SPEC + código IVR (obrigatório nesse caso). Objetivo, regras e escopo saem do versionamento da SPEC, com aviso nas lacunas e em Revisão Necessária.',
    ],
  },
  {
    numero: '2.15',
    data: '15/10/2026',
    itens: [
      'Correção: nomes de chave e frases como "BasesConsultaMotorTecnico"/"visita técnica" não são mais lidos como a opção de menu "técnico" — isso bloqueava o caminho até estados como MenuPrincipalSemCompras e deixava SPs (ex.: 2470) sem CT.',
      'Prompts com SP novo (ex.: spp=2476 do INI_MP): o step mostra o SP da transição E o SP do prompt, e o SP novo tocado por qualquer step conta como coberto pelo CT.',
    ],
  },
  {
    numero: '2.14',
    data: '15/10/2026',
    itens: [
      'Jornada até o desfecho: todo CT de transição que muda de estado passa a seguir a SPEC até a transferência/fim (ex.: DTMF 9 → SwitchAutoDiagnostico (spt=2465) → TransferMaisProtocolo, com o prompt "Certo_A"), escolhendo o ramo que chega mais rápido ao desfecho; antes o CT parava no SP de passagem.',
      'Condicionais novas: o ramo OPOSTO (irmão no mesmo grupo, ex.: "chave ATIVADA E não tem visita" x "chave DESATIVADA OU já tem visita") passa a ser validado junto, com o SP legado (fica na seção de SPs existentes, não nas marcações novas). Só para decisões de poucos ramos, no máximo 2 por grupo.',
      'Prompt completo: quando o prompt do estado é só um trecho de uma montagem por concat (ex.: MenuPrincipal_CM "INI"), o step mostra o texto completo do exemplo da SPEC ("EXEMPLO 1: DE INI SEM CLARO GAMING"), com as opções do menu; REJ/SIL/RPT idem.',
    ],
  },
  {
    numero: '2.13',
    data: '15/10/2026',
    itens: [
      'Estados por onde o CT só PASSA (ex.: MenuPrincipal): usa o caminho mais fácil — poucas condicionais, ramo padrão ("Else" / "Código base" / "Demais segmentos"), chaves desativadas e sem segmentos/pilotos (ex.: NetGaming). O ponto de validação continua sendo o estado alterado.',
      'Os steps passam a usar exatamente as transições escolhidas pelo caminho (antes um CT ANI Não podia mostrar um salto "ANI SIM > … Cliente NET Gaming" que não combina com a jornada).',
      'ANI Não segue pela identificação (CPF/CNPJ/Contrato) e toca o prompt correspondente (ex.: DTMF_INI_AniNao); ANI Sim segue a própria jornada (sem identificação) e toca o prompt ANI Sim.',
    ],
  },
  {
    numero: '2.12',
    data: '15/10/2026',
    itens: [
      'Caminho de entrada: os CTs passam a seguir a entrada NATIVA da URA (ex.: CRN "Entrada normal > Entrou pelo DNIS 0800 → Saudacao → …") em vez de um hand-off vindo de outra URA (ex.: "Atendimento Televendas > Veio do estado MenuRentabilizacao"), que antes aparecia só por ser o caminho mais curto.',
      'Regressão: um CT por hand-off de outra URA confirma que o estado alterado também funciona quando a chamada vem de outra URA.',
    ],
  },
  {
    numero: '2.11',
    data: '13/10/2026',
    itens: [
      'Planejamento: o objetivo agora vem da seção "OBJETIVO DO PROJETO" do EEP (também em modelos antigos com títulos numerados e em maiúsculas), sem misturar outras seções; escopo, justificativa e "fora do escopo" do EEP também são lidos.',
    ],
  },
  {
    numero: '2.10',
    data: '13/10/2026',
    itens: [
      'Marcações de BI: duas seções claramente separadas — ① marcações NOVAS do projeto e ② marcações EXISTENTES (produção) conferidas na regressão, com contadores, descrição do SP e títulos próprios no xlsx.',
    ],
  },
  {
    numero: '2.9',
    data: '13/10/2026',
    itens: [
      'Marcações de BI: os SPs já existentes em produção conferidos pelos CTs regressivos aparecem numa seção própria, separada das marcações novas do projeto (também no xlsx).',
    ],
  },
  {
    numero: '2.8',
    data: '13/10/2026',
    itens: [
      'Marcações de BI: projeto sem marcações na VersionamentoBI (só alteração de prompts) passa a mostrar a aba vazia — SPs antigos que aparecem nos CTs não são mais listados como marcações do projeto.',
      'CTs regressivos continuam conferindo SPs já existentes em produção, mas eles não entram na lista de marcações do projeto (ver 2.9).',
    ],
  },
  {
    numero: '2.7',
    data: '13/10/2026',
    itens: [
      'Regressão baseada em risco: além dos 2 CTs fixos, passa a cobrir (com limites) as saídas legadas dos estados alterados, entradas alternativas, cliente ANI Sim e chaves desativadas citadas nas condições.',
      'CTs regressivos deixam de ser marcados como "SP pendente" (o objetivo deles é provar que nada mudou).',
    ],
  },
  {
    numero: '2.6',
    data: '13/10/2026',
    itens: [
      'Estados com montagem por concat (ex.: MenuDinamicoTecnico): quando o versionamento cita concat/tempo de silêncio, cada variação de montagem descrita nos "Exemplo ..." vira CT (por perfil de produtos e por chave), com as escadas REJ, RPT e SIL agrupadas.',
      'Linhas do versionamento sem cor não saem mais do escopo (só as cores passam a identificar células alteradas).',
    ],
  },
  {
    numero: '2.5',
    data: '13/10/2026',
    itens: [
      'Prompts em amarelo nas abas de estado voltam a ser mapeados quando a cor das linhas do versionamento (ex.: amarelo) é diferente da cor do cabeçalho do bloco: a cor das linhas passa a contar como cor do projeto.',
    ],
  },
  {
    numero: '2.4',
    data: '13/10/2026',
    itens: [
      'Projetos sem ScriptPoint novo (só alteração/inclusão de prompts, ex.: IVR-173251): testa o que o versionamento cita (prompts, chaves e DTMFs) em vez de todas as ramificações do estado — a modelagem caiu de 182 para cerca de 60 CTs na SPEC de teste.',
      'Prompts citados no versionamento ("*_AgendamentoDeVT") entram na validação de fraseologia mesmo sem cor na célula.',
      'Quando só algumas linhas do bloco do projeto estão pintadas (ex.: amarelo), o escopo passa a ser só as pintadas; os estados em branco são listados em Revisão Necessária.',
    ],
  },
  {
    numero: '2.3',
    data: '13/10/2026',
    itens: [
      'Correção: SPECs em que as linhas do bloco têm "Merge em" + data (ex.: NET) voltaram a ser lidas — a versão 2.1 ia parar o bloco nessas linhas e gerava 0 CTs.',
      'CT que marca um SP sem trocar de estado (ex.: digitar * no PegaCPF) agora traz o step com a AÇÃO que gera a marcação — antes mostrava o SP sem dizer como provocá-lo.',
    ],
  },
  {
    numero: '2.2',
    data: '13/10/2026',
    itens: [
      'Prompts novos (células na cor da versão) passam a ser validados: 1 CT por INI, por escada REJ e por escada SIL de cada variante (ex.: Casa/Empresa), com o texto de cada tentativa.',
      'Reconhece cabeçalhos de prompts e transições de outras SPECs ("Nome da gravação", "Texto a gravar", "Resultados", "Marcação de BI").',
    ],
  },
  {
    numero: '2.1',
    data: '13/10/2026',
    itens: [
      'SPEC ClaroEmpresas: reconhece as abas VersionControl/VersionControlBI (antes o projeto saía com 0 CTs).',
      'Blocos de versionamento colados (sem linha em branco) deixam de misturar o título do bloco com os estados.',
      'Coluna de ScriptPoint sem cabeçalho nas transições passa a ser lida (SPs que antes ficavam sem CT).',
    ],
  },
  {
    numero: '2.0',
    data: '06/10/2026',
    itens: [
      'REJ/SIL/INV/INC: um CT por escada de tentativas, com o prompt de cada tentativa e a jornada seguida até o fim (transferência, encerramento, mudança de estado).',
      'Todos os blocos do mesmo IVR são lidos; o IVR é descoberto pelo nome do projeto no EEP; sem plano B silencioso quando o IVR não existe na SPEC (aviso explicando o motivo).',
      'Novas abas: Marcações de BI (com o estado da marcação), Execução dos Testes (status, bug, evidências, barra de evolução, PDF e ZIP) e Planejamento detalhado.',
      'Trabalho salvo automaticamente no navegador (F5 e dia seguinte); só "Nova Modelagem" apaga.',
      'Exportar xlsx e PDF independentes da sessão do servidor.',
      'Manual do usuário dentro da ferramenta e número de versão.',
    ],
  },
  {
    numero: '1.2',
    data: '30/09/2026',
    itens: [
      'Ajustes do motor: ScriptPoints dos prompts (REJ/SIL/INI), colunas numeradas de condição, Gherkin limitado a 255 caracteres, massa de testes com requisitos reais.',
    ],
  },
  {
    numero: '1.1',
    data: '25/08/2026',
    itens: [
      'Upload mais seguro: detecção de arquivo truncado/corrompido, conversão de SPEC .xlsb, confirmação real do envio.',
      'Removida a importação por link do Google Sheets.',
    ],
  },
  {
    numero: '1.0',
    data: '24/08/2026',
    itens: ['Versão inicial na web: SPEC + EEP geram a modelagem BDD/Gherkin, abas de resultado e exportação em xlsx.'],
  },
];
window.MODELER_VERSAO = window.MODELER_VERSOES[0];
