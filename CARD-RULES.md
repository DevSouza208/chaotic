# Etapa 1 — cartas autorais e motor de efeitos (0.0.26)

12 ataques originais em original-attacks.js, com identificadores estáveis. A definição da regra é independente da imagem. O catálogo de protótipo anterior continua disponível; estas cartas podem ser selecionadas na montagem de ataques. Ambos os jogadores devem usar a mesma versão do catálogo para jogar online.

- Condições de uso: elementos, medo/ausência de medo, energia, localização, atributos mínimos, dano recebido, turno.
- Bônus condicionais: elemento, comparação de atributos, localização, medo, energia.
- Efeitos: dano adicional, cura limitada à energia máxima, medo, limpeza, cargas, alteração de atributos e efeitos anteriores.
- O motor calcula condições no estado pré-ataque e valida o turno do jogador antes de executar a carta.
- Recargas e duração de medo avançam também ao descartar na partida por turnos.
- Teste: node original-attacks-smoke.mjs; node fields-smoke.mjs; node ui-smoke.mjs.

O acervo de referência está separado e privado; não é publicado como parte deste catálogo. Próxima etapa: cartas próprias de criaturas, depois equipamentos, magias e localizações, com testes individuais.

## Etapa 2 — criaturas autorais (0.0.27)

Oito criaturas novas em original-creatures.js. Cada unidade possui identidade estável, função, elementos, quatro atributos, energia e uma habilidade passiva descrita na seleção e na inspeção. O motor usa condições pré-ataque para bônus e mantém estado individual por criatura no tabuleiro.

Habilidades: armadura fixa, dano fixo, vantagem de velocidade, regeneração, carga inicial, imunidade ao medo, dano em energia baixa e defesa reforçada. Regeneração também ocorre ao descartar uma carta no modo de turnos, limitada à energia máxima.

Testes: node original-creatures-smoke.mjs, além dos testes da etapa 1. Valores de balanceamento iniciais; ilustrações definitivas e teste multiplayer ao vivo continuam pendentes.

## Etapa 3 — equipamentos autorais (0.0.28)

Nove equipamentos novos em original-equipment.js. O catálogo de equipamentos conserva seus IDs anteriores. Um equipamento por criatura, com informação de atributos efetivos e cargas na inspeção.

Efeitos: energia/atributos, amplificador elemental, resistência elemental isolada, desafio de velocidade, defesa reforçada, carga e magia adicional de uso único, redução abaixo de 35% de energia, regeneração cumulativa e escudo que absorve somente o primeiro ataque que causaria dano. A prévia de dano não consome o escudo; seu estado é individual e persiste entre confrontos.

Testes: node original-equipment-smoke.mjs; testes das etapas anteriores e fluxo de preparação/batalha. Resistência elemental agora reduz somente o componente correspondente, incluindo ataques multielementares. Os valores são experimentais e o teste multiplayer real continua pendente.

## Etapa 4 — magias autorais (0.0.29)

12 novas magias em original-magic.js. A magia é vinculada à criatura, com alvo próprio ou adversário conforme sua definição e custo em cargas. O host valida custo, condição, bloqueio e uso único de magia adicional antes de resolver. O painel de combate informa o motivo quando a magia está indisponível; a inspeção informa custo e efeito.

Efeitos: cura, dano direto (não consome escudo de ataques), medo, limpeza, ganho/perda de atributos, drenagem de carga, impulso temporário e silenciamento de magias. Curas respeitam a energia máxima, imunidade ao medo permanece válida, e silenciamento termina depois de ações válidas, incluindo descarte. O bot verifica as mesmas restrições.

Teste: node original-magic-smoke.mjs; regressões das etapas anteriores. Próxima etapa: efeitos próprios de localizações. Valores e imagens provisórios, sem teste multiplayer ao vivo nesta versão.

## Etapa 5 — localizações autorais (0.0.30)

12 novas localizações em original-locations.js, integradas à biblioteca, roleta, descrição de combate e motor. As condições de atributos e o custo das magias usam modificadores temporários da arena, sem alterar os valores-base. Efeitos de entrada são aplicados uma vez por confronto depois do sorteio, inclusive no jogo online pelo host, e não ao renderizar a interface.

Efeitos: bônus elementais e de atributos, regeneração, dano ambiental não letal, redução de ataques, aumento/redução de custo de magia, carga inicial por confronto, remoção/aplicação de medo, bônus multielemental e defesa reforçada. Valores de balanceamento são provisórios.

Teste: node original-locations-smoke.mjs, regressões anteriores. Total do catálogo padrão: 97 entradas jogáveis, excluindo a opção Nenhum. Ainda sem ilustrações definitivas ou validação multiplayer real.

## Etapa 6 — expansão (0.0.31)

120 novas cartas autorais em expansion31.js: 32 criaturas, 32 ataques, 24 equipamentos, 20 magias e 12 localizações. Quatro especializações elementares, nomes e IDs próprios, atributos e efeitos parametrizados. A montagem rápida varia os ataques entre opções compatíveis e a busca aceita termos de nome/efeito sem exigir acentos. O catálogo anterior permanece disponível.

Teste: node expansion31-smoke.mjs valida IDs e nomes únicos, todas as 120 cartas (incluindo bloqueios, estado, custos e efeitos) e 40 simulações de duelos mistos de até 30 ações. As regressões das etapas anteriores continuam testadas.

Total padrão: 43 criaturas, 63 ataques, 39 equipamentos, 37 magias e 35 localizações = 217 cartas jogáveis. A opção Nenhum não é contada. Os números são provisórios de balanceamento, e as cartas usam símbolos provisórios; o acervo oficial permanece separado. Teste multiplayer real ainda pendente.

## Etapa 7 — estados táticos (0.0.32)

40 cartas autorais em expansion32.js, oito por categoria. Novos estados persistem na criatura entre confrontos, são serializáveis pelo host e têm indicação na tela de combate:
- Barreira: reserva acumulável de até 20, absorve ataques após outras reduções, não absorve dano mágico. Prévia de dano não consome a reserva.
- Corrosão: dano não letal ao concluir cada ação própria, inclusive descarte. Não acumula intensidade; o efeito mais forte substitui o anterior, e reaplicação igual pode renovar a duração.
- Ruptura: aumenta dano de ataques recebidos antes da defesa e da barreira. Expira após a quantidade de ações da criatura afetada.
- Purificação: remove medo, silêncio, corrosão e ruptura, mas não a barreira. Imunidades e condições de uso permitem contra-jogo.

As localizações podem conceder barreira ou aplicar/remover estados na entrada, uma vez por confronto. O bot considera barreiras e estados na escolha de ataques e magias. A biblioteca busca descrições de habilidades, e 'Nenhum' não conta como equipamento.

Teste: node expansion32-smoke.mjs valida as 40 cartas individualmente, interações de barreira, imunidades, duração, serialização e 60 duelos mistos. Regra de sincronização de catálogo atualizada para 32. Total padrão: 51 criaturas, 71 ataques, 47 equipamentos, 45 magias, 43 localizações = 257 cartas jogáveis. Valores experimentais, sem ilustrações finais e sem teste multiplayer real nesta etapa.


## Etapa 8 — lote de 100 cartas autorais (0.0.34)

Integra o lote de 20 cartas de expansion33.js e 80 cartas de expansion34.js, usando os estados e efeitos existentes. São 20 novas entradas por categoria: criaturas com passivas, ataques com requisitos, equipamentos, magias e localizações. Os IDs permanecem estáveis e compatíveis com o carregador de artes autorais. As cartas estão disponíveis na preparação, no combate, na montagem rápida e no computador adversário; a versão do catálogo online foi atualizada para 34.

Total padrão: 71 criaturas, 91 ataques, 67 equipamentos, 65 magias e 63 localizações = 357 cartas jogáveis (exclui Nenhum). Testes expansion33-smoke.mjs e expansion34-smoke.mjs validam as 100 novas entradas; a segunda suíte executa também 80 duelos mistos. São valores provisórios, sem artes oficiais associadas e ainda sem rodada multiplayer real.

## Etapa 9 — economia e contra-ataque (0.0.35)

100 cartas autorais em expansion35.js, 20 de cada categoria. Novos efeitos:
- Drenagem de energia: cura uma fração da energia efetivamente perdida pelo alvo, depois de reduções/barreiras, limitada à energia máxima. Ataques sem perda real não curam, e excesso de dano não gera cura.
- Retaliação: dano de reação não letal ao atacante quando um ataque retira energia e o defensor sobrevive; não ativa em dano mágico ou ataque completamente absorvido. Condições são avaliadas antes do ataque.
- Economia de Mugic: redução de custo por passivas, acumulável com campo, com custo mínimo de uma carga.
- Transferência de cargas: movimento atômico de uma carga do rival vivo para o usuário. Ataques podem exigir e gastar cargas próprias.

O bot considera cura por drenagem e retaliação ao selecionar ataques. A versão do catálogo online foi atualizada para 35. Total: 91 criaturas, 111 ataques, 87 equipamentos, 85 magias, 83 localizações = 457 cartas jogáveis. Teste expansion35-smoke.mjs valida cada nova carta, interações de borda e 100 duelos mistos. Balanceamento provisório e multiplayer real ainda não retestado.

## Etapa 10 — fadiga e recuperação (0.0.36)

80 novas cartas autorais em expansion36.js (16 por categoria), com dois estados temporários adicionais:
- Fadiga reduz o dano causado por ataques, antes de defesa e barreira; não reduz dano mágico. Expira após as ações da criatura afetada e pode ser removida por purificação. Imunidade e condições de ataque próprias.
- Recuperação cura energia ao final de cada ação própria, incluindo a ação que a aplica ao próprio usuário; respeita o máximo de energia. Reaplicações iguais renovam duração, intensidade mais forte substitui a mais fraca. Contra-cartas podem remover a recuperação.
- Ambos os estados funcionam nos confrontos online resolvidos pelo host, são serializáveis e aparecem na interface de batalha. O bot considera os efeitos táticos.

Total padrão: 107 criaturas, 127 ataques, 103 equipamentos, 101 magias e 99 localizações = 537 cartas jogáveis. Teste expansion36-smoke.mjs valida individualmente as 80 cartas, duração, imunidade, limite de cura, purificação, e 100 duelos mistos. Balanceamento experimental e multiplayer real ainda pendente.

## Etapa 11 — selo de cura e compatibilidade de baralho (0.0.37)

160 cartas autorais em expansion37.js, 32 por categoria. O selo de cura impede temporariamente todas as fontes de recuperação de energia (Mugics, efeitos de ataque, drenagem, recuperação e regeneração passiva/de campo). A duração avança em ações válidas, inclusive descarte; purificação remove o selo; criaturas e equipamentos podem ser imunes. O estado é serializado e visível na batalha. A cura foi concentrada em uma função comum, com limite de energia máxima.

A montagem rápida dos ataques avalia compatibilidade por criatura, equipamento, atributos e localização, priorizando pelo menos quatro cartas sem requisitos quando disponíveis. O adversário de treinamento varia entre criaturas autorais e usa a mesma seleção de baralho. O catálogo online foi atualizado para 37.

Total: 139 criaturas, 159 ataques, 135 equipamentos, 133 magias e 131 localizações = 697 cartas jogáveis. Teste expansion37-smoke.mjs valida individualmente as 160 novas cartas, interações do selo, baralhos e 120 duelos mistos. Balanceamento provisório; multiplayer real não retestado.

## Etapa 12 — marco de 865 cartas (0.0.38)

168 cartas autorais em expansion38.js: 36 criaturas, 36 ataques, 32 equipamentos, 32 magias e 32 localizações. A perfuração de barreira permite que uma parte fixa do dano de ataque atravesse a barreira depois das outras reduções, limitada ao dano restante; a porção perfurante não consome a reserva, e sem barreira não há bônus de dano. Carta, equipamento, criatura e campo podem contribuir para a perfuração. A redução de recargas afeta recargas existentes depois do avanço normal de uma ação, sem cancelar a recarga própria de um novo ataque.

Total padrão: 175 criaturas, 195 ataques, 167 equipamentos, 165 magias e 163 localizações = 865 cartas jogáveis (exclui Nenhum). Este catálogo é independente do acervo de referência. expansion38-smoke.mjs valida as 168 novas cartas, composição de perfuração/defesa, recargas, nomes/IDs únicos e 140 duelos mistos. Balanceamento provisório, multiplayer real ainda pendente.
