# Alterações nos CTs do IVR-246709 (revisão de coerência + regras novas)

Comparação: modelagem anterior (V 2.71) x atual (V 2.75). Só aparecem os CTs que mudaram e os CTs novos — atualize no JIRA o que está indicado.

**Resumo**

- 15 CT(s) existentes alterados (detalhe abaixo).
- Renomeados (ID mudou): CT-28b → CT-28; CT-29b → CT-29. Motivo: CT de fraseologia não é mais SP PENDENTE (sai o sufixo "b").
- 10 CT(s) novos: CT-52 a CT-61 — segmentação de transferência ATH (regra do EEP, bloco progressivo próprio).

## CTs existentes alterados

### CT-11 — estado SwitchIndicadorRentabilizacao (Bloco 4)

**Título antes:** Dado cliente ANISIM com a chave HabilitaMenuPME ativa, Quando Indicador 87 e chave HabilitaMenuPME LIGADA, não é ANISIM móvel e chave HabilitaCNPJAlfanumerico…, Então URA deve ir para o estado BemVindo_TLVPosVendasClaroHDTV e marcar o ScriptPoint 303180.

**Título agora:** Dado cliente com a chave HabilitaMenuPME ativa, Quando Indicador 87 e chave HabilitaMenuPME LIGADA, não é ANISIM móvel e chave HabilitaCNPJAlfanumerico ligada, Então URA deve ir para o estado BemVindo_TLVPosVendasClaroHDTV e marcar o ScriptPoint 303180.

### CT-12 — estado SwitchIndicadorRentabilizacao (Bloco 4)

**Título antes:** Dado cliente ANISIM com a chave HabilitaMenuPME ativa, Quando Indicador 87 e chave HabilitaMenuPME LIGADA, não é ANISIM móvel e else, Então URA deve ir para o estado BemVindo_TLVPosVendasClaroHDTV e marcar o ScriptPoint 303181.

**Título agora:** Dado cliente com a chave HabilitaMenuPME ativa, Quando Indicador 87 e chave HabilitaMenuPME LIGADA, não é ANISIM móvel e else, Então URA deve ir para o estado BemVindo_TLVPosVendasClaroHDTV e marcar o ScriptPoint 303181.

### CT-15 — estado MPL_TLV_SomenteProdMovel (Bloco 6)
**Incoerência na versão anterior:** liga de celular: não (step 2) × sim (step 8)

**Título antes:** Dado cliente ANISIM que não liga de celular com a chave HabilitaMenuPME ativa, Quando DTMF 2 - Comprar outros produtos, indicador 87 e chave HabilitaMenuPME ligada e CNPJ ou mailing…, Então URA deve ir para o estado MenuPME e marcar o ScriptPoint 303184.

**Título agora:** Dado cliente ANINÃO com apenas produto móvel com a chave HabilitaMenuPME ativa, Quando DTMF 2 - Comprar outros produtos, indicador 87 e chave HabilitaMenuPME ligada e CNPJ ou mailing…, Então URA deve ir para o estado MenuPME e marcar o ScriptPoint 303184.

**Steps que mudaram (antes → agora):**
- Step 2: antes [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Não ligou de celular)  →  agora [MPL_TLV_Rechamada] Navegar (ANI NÃO > É Rechamada (24 horas))
- Step 3: antes [PegaCPF_TLV_SMS] Selecionar opção (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? NÃO > Entrou pelo DNIS 3448 e digitou opção oculta #153 ou #157? NÃO > Chave ANISIM DESATIVADA > Chave identificacao por marca ATIVADA)  →  agora [PegaCPF_TLV_SMS] Selecionar opção (DTMF 2 - Outro Assunto > Usuário veio do Menu Transformação > ANI NÃO > Chave identificacao por marca ATIVADA)

### CT-16 — estado MPL_TLV_SomenteProdMovel (Bloco 6)
**Incoerência na versão anterior:** liga de celular: não (step 2) × sim (step 8)

**Título antes:** Dado cliente ANISIM que não liga de celular com a chave HabilitaMenuPME ativa, Quando DTMF 2 - Comprar outros produtos, indicador 87 e chave HabilitaMenuPME ligada e else, Então URA deve ir para o estado ByPassCasaOuEmpresa e marcar o ScriptPoint 303185.

**Título agora:** Dado cliente ANINÃO com apenas produto móvel com a chave HabilitaMenuPME ativa, Quando DTMF 2 - Comprar outros produtos, indicador 87 e chave HabilitaMenuPME ligada e else, Então URA deve ir para o estado ByPassCasaOuEmpresa e marcar o ScriptPoint 303185.

**Steps que mudaram (antes → agora):**
- Step 2: antes [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Não ligou de celular)  →  agora [MPL_TLV_Rechamada] Navegar (ANI NÃO > É Rechamada (24 horas))
- Step 3: antes [PegaCPF_TLV_SMS] Selecionar opção (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? NÃO > Entrou pelo DNIS 3448 e digitou opção oculta #153 ou #157? NÃO > Chave ANISIM DESATIVADA > Chave identificacao por marca ATIVADA)  →  agora [PegaCPF_TLV_SMS] Selecionar opção (DTMF 2 - Outro Assunto > Usuário veio do Menu Transformação > ANI NÃO > Chave identificacao por marca ATIVADA)

### CT-17 — estado MPL_TLV_ProdResEMovel (Bloco 7)
**Incoerência na versão anterior:** liga de celular: não (step 2) × sim (step 7)

**Título antes:** Dado cliente ANISIM que não liga de celular com a chave HabilitaMenuPME ativa, Quando DTMF 3 - Nova assinatura, indicador 87 e chave HabilitaMenuPME ligada e está em Aft…, Então URA deve ir para o estado SwitchAfterHoursPush e marcar o ScriptPoint 303186.

**Título agora:** Dado cliente ANINÃO com produto residencial e móvel com a chave HabilitaMenuPME ativa, Quando DTMF 3 - Nova assinatura, indicador 87 e chave HabilitaMenuPME ligada e est…, Então URA deve ir para o estado SwitchAfterHoursPush e marcar o ScriptPoint 303186.

**Steps que mudaram (antes → agora):**
- Step 2: antes [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Não ligou de celular)  →  agora [MPL_TLV_Rechamada] Navegar (ANI NÃO > É Rechamada (24 horas))
- Step 3: antes [PegaCPF_TLV_SMS] Selecionar opção (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? NÃO > Entrou pelo DNIS 3448 e digitou opção oculta #153 ou #157? NÃO > Chave ANISIM DESATIVADA > Chave identificacao por marca ATIVADA)  →  agora [PegaCPF_TLV_SMS] Selecionar opção (DTMF 2 - Outro Assunto > Usuário veio do Menu Transformação > ANI NÃO > Chave identificacao por marca ATIVADA)

### CT-18 — estado MPL_TLV_ProdResEMovel (Bloco 7)

**Título antes:** Dado cliente ANISIM que não liga de celular com a chave HabilitaMenuPME ativa, Quando DTMF 3 - Nova assinatura, indicador 87 e chave HabilitaMenuPME ligada e NÃO esta em After Hours, Então URA deve ir para o estado Transfer e marcar o ScriptPoint 303187.

**Título agora:** Dado cliente ANINÃO com produto residencial e móvel com a chave HabilitaMenuPME ativa, Quando DTMF 3 - Nova assinatura, indicador 87 e chave HabilitaMenuPME ligada e NÃO esta em Aft…, Então URA deve ir para o estado Transfer e marcar o ScriptPoint 303187.

**Steps que mudaram (antes → agora):**
- Step 2: antes [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Não ligou de celular)  →  agora [MPL_TLV_Rechamada] Navegar (ANI NÃO > É Rechamada (24 horas))
- Step 3: antes [PegaCPF_TLV_SMS] Selecionar opção (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? NÃO > Entrou pelo DNIS 3448 e digitou opção oculta #153 ou #157? NÃO > Chave ANISIM DESATIVADA > Chave identificacao por marca ATIVADA)  →  agora [PegaCPF_TLV_SMS] Selecionar opção (DTMF 2 - Outro Assunto > Usuário veio do Menu Transformação > ANI NÃO > Chave identificacao por marca ATIVADA)

### CT-28 (antes: CT-28b) — estado BemVindo_TLVPosVendasClaroHDTV (Bloco 11)
**Incoerência na versão anterior:** chave DNISHabilitaTLVClaroMovel: ativa (step 3) × desativada (step 5)

**ID:** CT-28b → CT-28 (deixa de ser SP PENDENTE)

**Steps que mudaram (antes → agora):**
- Step 5: antes [SwitchAfterHoursPush] Navegar (CPF ou CNPJ  - válido > Chave DNISHabilitaTLVClaroMovel   DESATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo - DESATIVADA > Else > Está em After Hours)  →  agora [MenuTecnicoConsultivo] Navegar (CPF ou CNPJ  - válido > Chave DNISHabilitaTLVClaroMovel ATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo - ATIVADA > Cliente Base)
- Step 6: antes [Tchau] Navegar (Chave DNIS PushNotificationAfterHours ATIVADA > Ligou de celular? SIM > Erro de Serviço? NÃO > Conta WhatsApp cadastrada? SIM > Recebeu "push" nas ultimas 24hrs? SIM)  →  agora [Transfer] Selecionar opção (DTMF 1 - Plano de TV / Internet Banda Larga)

### CT-29 (antes: CT-29b) — estado TransferMaisProtocolo (Bloco 11)

**ID:** CT-29b → CT-29 (deixa de ser SP PENDENTE)

**Resultado esperado mudou** (steps iguais): sai o aviso "SP PENDENTE"; o SP vem do caminho.

### CT-34 — estado Início (Regressivo)
**Incoerência na versão anterior:** liga de celular: não (step 2) × sim (step 3)

**Pré-requisito antes:** ANI Não | Celular/Fixo: celular | Alteração: Regressão — saída legada Início → OptinTLV preservada

**Pré-requisito agora:** ANI Não | Celular/Fixo: fixo | Alteração: Regressão — saída legada Início → OptinTLV preservada

**Steps que mudaram (antes → agora):**
- Step 3: antes [EstadoCompraWhatsapp2] Navegar (Veio do estado MPL_TLV_BemVindos > Chave ANISIM - (DNISAtivaANISIMTLV) DESATIVADA > Clientes PF/PME? SIM > Chave PushNotification ATIVA > Ligou de celular > Serviço OK > Conta WhatsApp CADASTRADA > Recebeu "push" nas ultimas 24hrs? SIM)  →  agora [TransferMaisProtocolo] Navegar (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? SIM)
- Step 4: antes [Tchau] Selecionar opção (DTMF 1 - Sim (Aceitou Whatsapp))  →  agora [-] Encerrar a chamada
- Step 5: antes [-] Encerrar a chamada  →  agora (removido)

### CT-36 — estado MPL_TLV_BemVindos (Regressivo)
**Incoerência na versão anterior:** liga de celular: não (step 3) × sim (step 4)

**Pré-requisito antes:** ANI Não | Celular/Fixo: celular | Alteração: Regressão — saída legada MPL_TLV_BemVindos → OptinTLV preservada

**Pré-requisito agora:** ANI Não | Celular/Fixo: fixo | Alteração: Regressão — saída legada MPL_TLV_BemVindos → OptinTLV preservada

**Steps que mudaram (antes → agora):**
- Step 4: antes [EstadoCompraWhatsapp2] Navegar (Veio do estado MPL_TLV_BemVindos > Chave ANISIM - (DNISAtivaANISIMTLV) DESATIVADA > Clientes PF/PME? SIM > Chave PushNotification ATIVA > Ligou de celular > Serviço OK > Conta WhatsApp CADASTRADA > Recebeu "push" nas ultimas 24hrs? SIM)  →  agora [TransferMaisProtocolo] Navegar (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? SIM)
- Step 5: antes [Tchau] Selecionar opção (DTMF 1 - Sim (Aceitou Whatsapp))  →  agora [-] Encerrar a chamada
- Step 6: antes [-] Encerrar a chamada  →  agora (removido)

### CT-41 — estado MPL_TLV_SomenteProdMovel (Regressivo)

**Steps que mudaram (antes → agora):**
- Step 2: antes [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Não ligou de celular)  →  agora [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Ligou de celular > Chave DNISInformaOptInTLV = Ativada)

### CT-42 — estado MPL_TLV_SomenteProdMovel (Regressivo)

**Steps que mudaram (antes → agora):**
- Step 2: antes [OptinTLV] Navegar (ATENDIMENTO TLV PÓS-VENDAS CLARO HDTV > DNIS na chave DNISHabilitaPushNotificationAPIGEE_InformativoURA > Não ligou de celular)  →  agora [MPL_TLV_Rechamada] Navegar (ANI NÃO > É Rechamada (24 horas))
- Step 3: antes [PegaCPF_TLV_SMS] Selecionar opção (Veio do estado BemVindoTLV > Direcionamento Apartado para CSU - FRAUDE? NÃO > Entrou pelo DNIS 3448 e digitou opção oculta #153 ou #157? NÃO > Chave ANISIM DESATIVADA > Chave identificacao por marca ATIVADA)  →  agora [PegaCPF_TLV_SMS] Selecionar opção (DTMF 2 - Outro Assunto > Usuário veio do Menu Transformação > ANI NÃO > Chave identificacao por marca ATIVADA)

### CT-46 — estado SwitchIndicadorRentabilizacao (Regressivo)
**Incoerência na versão anterior:** chave DNISHabilitaTLVClaroMovel: ativa (step 4) × desativada (step 5); liga de celular: não (step 2) × sim (step 6)

**Steps que mudaram (antes → agora):**
- Step 5: antes [SwitchAfterHoursPush] Navegar (CPF ou CNPJ  - válido > Chave DNISHabilitaTLVClaroMovel   DESATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo - DESATIVADA > Else > Está em After Hours)  →  agora [MenuTecnicoConsultivo] Navegar (CPF ou CNPJ  - válido > Chave DNISHabilitaTLVClaroMovel ATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo - ATIVADA > Cliente Base)
- Step 6: antes [Tchau] Navegar (Chave DNIS PushNotificationAfterHours ATIVADA > Ligou de celular? SIM > Erro de Serviço? NÃO > Conta WhatsApp cadastrada? SIM > Recebeu "push" nas ultimas 24hrs? SIM)  →  agora [Transfer] Selecionar opção (DTMF 1 - Plano de TV / Internet Banda Larga)

### CT-50 — estado SwitchIndicadorRentabilizacao (Regressivo)
**Incoerência na versão anterior:** chave DNISHabilitaTLVClaroMovel: ativa (step 3) × desativada (step 4)

**Steps que mudaram (antes → agora):**
- Step 4: antes [SwitchAfterHoursPush] Navegar (CPF ou CNPJ  - válido > Chave DNISHabilitaTLVClaroMovel   DESATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo - DESATIVADA > Else > Está em After Hours)  →  agora [MenuTecnicoConsultivo] Navegar (CPF ou CNPJ  - válido > Chave DNISHabilitaTLVClaroMovel ATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo - ATIVADA > Cliente Base)
- Step 5: antes [Tchau] Navegar (Chave DNIS PushNotificationAfterHours ATIVADA > Ligou de celular? SIM > Erro de Serviço? NÃO > Conta WhatsApp cadastrada? SIM > Recebeu "push" nas ultimas 24hrs? SIM)  →  agora [Transfer] Selecionar opção (DTMF 1 - Plano de TV / Internet Banda Larga)

### CT-51 — estado BemVindo_TLVPosVendasClaroHDTV (Regressivo)
**Incoerência na versão anterior:** chave DNISHabilitaTLVClaroMovel: ativa (step 3) × desativada (step 4); chave DNISHabilitaMenuRentabilizacao: desativada (step 3) × ativa (step 4)

**Steps que mudaram (antes → agora):**
- Step 3: antes [BemVindo_TLVPosVendasClaroHDTV] Navegar (Chave DNISHabilitaTLVClaroMovel  ATIVADA > Chave DNISHabilitaMenuRentabilizacao DESATIVADA > Chave DNISHabilitaTecnicoConsultivo ATIVADA > Else)  →  agora [BemVindo_TLVPosVendasClaroHDTV] Navegar (Chave DNISHabilitaTLVClaroMovel  DESATIVADA > Chave DNISHabilitaMenuRentabilizacao ATIVADA > ANINÃO > Else)

## CTs novos — segmentação de transferência ATH (EEP, seção 7)

Bloco próprio de CTs progressivos, um por ID de transferência. A regra está no EEP (não na SPEC): o caminho vai até o estado Transfer e o que define o ID é a massa do perfil.

### CT-52 — Bloco 13

**Título:** Dado cliente Empresas (PME) que é cliente Claro móvel, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+08

**Pré-requisito:** ANI Não | Celular/Fixo: celular | Alteração: Cenário 1 — Público: Clientes que não são da base residencial; Perfil: Empresas (PME); Cliente Claro móvel: Sim

**Caminho:** Início → ID_TLV → LatencyID → MPL_TLV_JaClienteANISIM → MPL_TLV_AddProduto → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Celular/Fixo: celular
- Público: Clientes que não são da base residencial
- Perfil: Empresas (PME)
- Cliente Claro móvel: Sim
- Transferência esperado: IDDNIS+BASE+08
- Condição em ID_TLV: Entrou no DNIS 7733, 3473 ou 0403
- Condição em MPL_TLV_JaClienteANISIM: Valid ID Vem do DNIS (8847 e 1160) SmartHome
- Condição em MPL_TLV_JaClienteANISIM: É um CPF/CNPJ Válido
- Condição em MPL_TLV_AddProduto: DTMF 2 - Adicionar novos produtos
- Condição em MPL_TLV_AddProduto: Cliente possui SOMENTE 01 contrato
- Condição em Transfer: DTMF 3 - Add Plano de Celular Claro
- Massa · Documento: É um CPF/CNPJ Válido
- Massa · Quantidade: Cliente possui SOMENTE 01 contrato

**Resultado esperado:** Transferência IDDNIS+BASE+08 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / spt=80000383 / spt=80000452 / spt=832122

### CT-53 — Bloco 13

**Título:** Dado cliente Empresas (PME) que não é cliente Claro móvel, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+09

**Pré-requisito:** ANI Não | Alteração: Cenário 2 — Público: Clientes que não são da base residencial; Perfil: Empresas (PME); Cliente Claro móvel: Não

**Caminho:** Início → ID_TLV → LatencyID → RepOuTchau → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Público: Clientes que não são da base residencial
- Perfil: Empresas (PME)
- Cliente Claro móvel: Não
- Transferência esperado: IDDNIS+BASE+09
- Condição em ID_TLV: Entrou no DNIS 7733, 3473 ou 0403
- Condição em Transfer: Não há protocolo para o cliente
- Massa · Dado / retorno de API: Devedor = Não

**Resultado esperado:** Transferência IDDNIS+BASE+09 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / Sem novo SP registrado (fluxo preservado)

### CT-54 — Bloco 13

**Título:** Dado cliente Casa que é cliente Claro móvel, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+21

**Pré-requisito:** ANI Não | Celular/Fixo: celular | AfterHours: nao_ah | Alteração: Cenário 3 — Público: Clientes que não são da base residencial; Perfil: Casa; Cliente Claro móvel: Sim

**Caminho:** Início → SwitchIndicadorRentabilizacao → BemVindo_TLVPosVendasClaroHDTV → MenuRentabilizacao → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Celular/Fixo: celular
- AfterHours: nao_ah
- Público: Clientes que não são da base residencial
- Perfil: Casa
- Cliente Claro móvel: Sim
- Transferência esperado: IDDNIS+BASE+21
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTLVClaroMovel  DESATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaMenuRentabilizacao ATIVADA
- Condição em MenuRentabilizacao: CPF ou CNPJ  - válido
- Condição em MenuRentabilizacao: Chave DNISHabilitaTLVClaroMovel   DESATIVADA
- Condição em MenuRentabilizacao: Cliente BASE
- Condição em Transfer: DTMF 1 - Plano de TV / Internet Banda Larga
- Condição em Transfer: Residencial e Móvel
- Massa · Documento: CNPJ - válido
- Massa · Produto / linha: Móvel
- Massa · Chaves (parâmetros): DNISHabilitaTLVClaroMovel = DESATIVADA ; DNISHabilitaMenuRentabilizacao = ATIVA
- Massa · Base / mailing: Cliente BASE

**Resultado esperado:** Transferência IDDNIS+BASE+21 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / spt=302126 / spt=100953 / spt=106511

### CT-55 — Bloco 13

**Título:** Dado cliente Casa que não é cliente Claro móvel, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+69

**Pré-requisito:** ANI Não | AfterHours: nao_ah | Alteração: Cenário 4 — Público: Clientes que não são da base residencial; Perfil: Casa; Cliente Claro móvel: Não

**Caminho:** Início → SwitchIndicadorRentabilizacao → BemVindo_TLVPosVendasClaroHDTV → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- AfterHours: nao_ah
- Público: Clientes que não são da base residencial
- Perfil: Casa
- Cliente Claro móvel: Não
- Transferência esperado: IDDNIS+BASE+69
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTLVClaroMovel  ATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaMenuRentabilizacao DESATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTecnicoConsultivo ATIVADA
- Condição em Transfer: CPF - Inválido
- Massa · Documento: CPF - Inválido
- Massa · Chaves (parâmetros): DNISHabilitaTLVClaroMovel = ATIVA ; DNISHabilitaMenuRentabilizacao = DESATIVADA ; DNISHabilitaTecnicoConsultivo = ATIVA

**Resultado esperado:** Transferência IDDNIS+BASE+69 / LOG / CDR / ScriptPoint / spt=302126 / spt=80068

### CT-56 — Bloco 13

**Título:** Dado cliente da base residencial Purple (segmentos 10 e 13) com os 3 produtos fixos (TV, Internet e Fone fixo) com intenção de compra, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+13

**Pré-requisito:** ANI Não | AfterHours: nao_ah | Alteração: Cenário 5 — Público: Clientes da base residencial com intenção de compra; Perfil do cliente: Purple (segmentos 10 e 13) com os 3 produtos fixos (TV, Internet e Fone fixo); Segmento: 10 e 13 (Purple); Produtos fixos: TV, Internet e Fone fixo (3 produtos)

**Caminho:** Início → SwitchIndicadorRentabilizacao → BemVindo_TLVPosVendasClaroHDTV → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- AfterHours: nao_ah
- Público: Clientes da base residencial com intenção de compra
- Perfil do cliente: Purple (segmentos 10 e 13) com os 3 produtos fixos (TV, Internet e Fone fixo)
- Segmento: 10 e 13 (Purple)
- Produtos fixos: TV, Internet e Fone fixo (3 produtos)
- Transferência esperado: IDDNIS+BASE+13
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTLVClaroMovel  ATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaMenuRentabilizacao DESATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTecnicoConsultivo ATIVADA
- Condição em Transfer: CPF - Inválido
- Massa · Documento: CPF - Inválido
- Massa · Chaves (parâmetros): DNISHabilitaTLVClaroMovel = ATIVA ; DNISHabilitaMenuRentabilizacao = DESATIVADA ; DNISHabilitaTecnicoConsultivo = ATIVA

**Resultado esperado:** Transferência IDDNIS+BASE+13 / LOG / CDR / ScriptPoint / spt=302126 / spt=80068

### CT-57 — Bloco 13

**Título:** Dado cliente da base residencial Purple (segmentos 10 e 13) com menos de 3 produtos fixos com intenção de compra, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+14

**Pré-requisito:** ANI Não | AfterHours: nao_ah | Alteração: Cenário 6 — Público: Clientes da base residencial com intenção de compra; Perfil do cliente: Purple (segmentos 10 e 13) com menos de 3 produtos fixos; Segmento: 10 e 13 (Purple); Produtos fixos: menos de 3 produtos fixos (TV, Internet e Fone fixo)

**Caminho:** Início → SwitchIndicadorRentabilizacao → BemVindo_TLVPosVendasClaroHDTV → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- AfterHours: nao_ah
- Público: Clientes da base residencial com intenção de compra
- Perfil do cliente: Purple (segmentos 10 e 13) com menos de 3 produtos fixos
- Segmento: 10 e 13 (Purple)
- Produtos fixos: menos de 3 produtos fixos (TV, Internet e Fone fixo)
- Transferência esperado: IDDNIS+BASE+14
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTLVClaroMovel  ATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaMenuRentabilizacao DESATIVADA
- Condição em BemVindo_TLVPosVendasClaroHDTV: Chave DNISHabilitaTecnicoConsultivo ATIVADA
- Condição em Transfer: CPF - Inválido
- Massa · Documento: CPF - Inválido
- Massa · Chaves (parâmetros): DNISHabilitaTLVClaroMovel = ATIVA ; DNISHabilitaMenuRentabilizacao = DESATIVADA ; DNISHabilitaTecnicoConsultivo = ATIVA

**Resultado esperado:** Transferência IDDNIS+BASE+14 / LOG / CDR / ScriptPoint / spt=302126 / spt=80068

### CT-58 — Bloco 13

**Título:** Dado cliente da base residencial PME (segmentos 6, 14, 15 e 16) com intenção de compra, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+15

**Pré-requisito:** ANI Não | Alteração: Cenário 7 — Público: Clientes da base residencial com intenção de compra; Perfil do cliente: PME (segmentos 6, 14, 15 e 16); Segmento: 6, 14, 15 e 16 (PME)

**Caminho:** Início → ID_TLV → LatencyID → RepOuTchau → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Público: Clientes da base residencial com intenção de compra
- Perfil do cliente: PME (segmentos 6, 14, 15 e 16)
- Segmento: 6, 14, 15 e 16 (PME)
- Transferência esperado: IDDNIS+BASE+15
- Condição em ID_TLV: Entrou no DNIS 7733, 3473 ou 0403
- Condição em Transfer: Não há protocolo para o cliente
- Massa · Dado / retorno de API: Devedor = Não

**Resultado esperado:** Transferência IDDNIS+BASE+15 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / Sem novo SP registrado (fluxo preservado)

### CT-59 — Bloco 13

**Título:** Dado cliente da base residencial Cliente sem TV, fora dos segmentos acima com intenção de compra, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+17

**Pré-requisito:** ANI Não | Alteração: Cenário 8 — Público: Clientes da base residencial com intenção de compra; Perfil do cliente: Cliente sem TV, fora dos segmentos acima; Segmento: fora dos segmentos Purple (10 e 13) e PME (6, 14, 15 e 16); Produtos fixos: sem TV

**Caminho:** Início → ID_TLV → LatencyID → RepOuTchau → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Público: Clientes da base residencial com intenção de compra
- Perfil do cliente: Cliente sem TV, fora dos segmentos acima
- Segmento: fora dos segmentos Purple (10 e 13) e PME (6, 14, 15 e 16)
- Produtos fixos: sem TV
- Transferência esperado: IDDNIS+BASE+17
- Condição em ID_TLV: Entrou no DNIS 7733, 3473 ou 0403
- Condição em Transfer: Não há protocolo para o cliente
- Massa · Dado / retorno de API: Devedor = Não

**Resultado esperado:** Transferência IDDNIS+BASE+17 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / Sem novo SP registrado (fluxo preservado)

### CT-60 — Bloco 13

**Título:** Dado cliente da base residencial Cliente sem Internet, fora dos segmentos acima com intenção de compra, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+18

**Pré-requisito:** ANI Não | Alteração: Cenário 9 — Público: Clientes da base residencial com intenção de compra; Perfil do cliente: Cliente sem Internet, fora dos segmentos acima; Segmento: fora dos segmentos Purple (10 e 13) e PME (6, 14, 15 e 16); Produtos fixos: sem Internet

**Caminho:** Início → ID_TLV → LatencyID → RepOuTchau → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Público: Clientes da base residencial com intenção de compra
- Perfil do cliente: Cliente sem Internet, fora dos segmentos acima
- Segmento: fora dos segmentos Purple (10 e 13) e PME (6, 14, 15 e 16)
- Produtos fixos: sem Internet
- Transferência esperado: IDDNIS+BASE+18
- Condição em ID_TLV: Entrou no DNIS 7733, 3473 ou 0403
- Condição em Transfer: Não há protocolo para o cliente
- Massa · Dado / retorno de API: Devedor = Não

**Resultado esperado:** Transferência IDDNIS+BASE+18 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / Sem novo SP registrado (fluxo preservado)

### CT-61 — Bloco 13

**Título:** Dado cliente da base residencial Cliente com Internet + TV, fora dos segmentos acima com intenção de compra, Quando a chamada é transferida para ATH, Então é direcionado para o ID IDDNIS+BASE+19

**Pré-requisito:** ANI Não | Alteração: Cenário 10 — Público: Clientes da base residencial com intenção de compra; Perfil do cliente: Cliente com Internet + TV, fora dos segmentos acima; Segmento: fora dos segmentos Purple (10 e 13) e PME (6, 14, 15 e 16); Produtos fixos: Internet + TV

**Caminho:** Início → ID_TLV → LatencyID → RepOuTchau → Transfer

**Massa:**
- Perfil do ANI: ANI Não — ligar de um número que NÃO identifica o cliente
- Público: Clientes da base residencial com intenção de compra
- Perfil do cliente: Cliente com Internet + TV, fora dos segmentos acima
- Segmento: fora dos segmentos Purple (10 e 13) e PME (6, 14, 15 e 16)
- Produtos fixos: Internet + TV
- Transferência esperado: IDDNIS+BASE+19
- Condição em ID_TLV: Entrou no DNIS 7733, 3473 ou 0403
- Condição em Transfer: Não há protocolo para o cliente
- Massa · Dado / retorno de API: Devedor = Não

**Resultado esperado:** Transferência IDDNIS+BASE+19 [segmentação de transferência vem do EEP e a SPEC não a detalha: caminho padrão até a transferência ATH; preparar a massa do perfil] / LOG / CDR / ScriptPoint / Sem novo SP registrado (fluxo preservado)
