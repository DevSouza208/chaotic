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
