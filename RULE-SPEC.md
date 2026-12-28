# Motor de regras declarativas — alpha 0.0.111

O catálogo importado continua sendo os dados fornecidos localmente por cada jogador. Nenhuma descrição é interpretada automaticamente como código: regras para cartas próprias devem ser definidas explicitamente e revistas individualmente.

Cada carta pode conter `ruleSpec` (no objeto da carta ou em `dados`). Versão 1. Exemplos genéricos de cartas fictícias:

```json
{
  "version": 1,
  "effects": [
    {"type": "damage", "target": "enemy", "value": 5,
     "condition": {"type": "check", "stat": "courage", "value": 40}},
    {"type": "charge", "target": "self", "value": 1}
  ]
}
```

Acima: ataque com dano adicional condicional e uma carga ao jogador. Em feitiços próprios, efeitos de cura e dano direto usam o mesmo formato, com alvos explícitos. Ataques só podem usar dano adicional contra o adversário; cura, cargas e estados podem especificar o alvo.

- Criatura: `passives`.
- Ataque: `conditions` (pares de requisito e valor), `effects`, `cooldown`.
- Magia: `conditions`, `effects` obrigatórios.
- Equipamento: `stats`, `energy`, `charges`, `damage`, `reduction`, `firstHitReduction`, `resistance`, `elementBonus`, `passives`.
- Localização: `stats`, `bonus`, `rules` de entrada/combate.

O validador em rule-spec.js é a lista autorizada de condições, efeitos, tipos de dados e parâmetros; campos desconhecidos invalidam o objeto inteiro, evitando a execução parcial silenciosa.

Estados de auditoria: regra estruturada (ainda requer verificação semântica e testes individuais), efeito pendente, formato não suportado e sem descrição no arquivo. Ataques sem regra estruturada mantêm somente os dados básicos no modo de protótipo; magias pendentes não gastam cargas nem produzem efeitos presumidos.

Atributos iniciais, custos e contadores são importados dos dados. O motor permite custo zero quando o catálogo o declara.

Teste: `node rule-spec-smoke.mjs` (fixture fictícia, sem conteúdo externo).

## Condições compostas

Cartas autorais podem definir `playWhen` para limitar o uso de ataques e magias. Efeitos, passivas e regras de arena também aceitam as mesmas condições em `condition`. Os tipos `all`, `any` e `not` combinam condições; `compare` compara uma métrica numérica do usuário ou adversário com um valor. Operadores: lt, lte, eq, neq, gte, gt. Métricas: hp, hpRatio (0 a 1), charges, barrier, lastDamage, courage, power, wisdom, speed. Os atributos consideram a arena atual. A validação recusa árvores inválidas ou excessivamente profundas.

Exemplo fictício: ataque habilitado com energia abaixo de 40% ou quando o rival tem mais de duas cargas:

```json
{"version":1,"playWhen":{"type":"any","conditions":[{"type":"compare","target":"self","metric":"hpRatio","operator":"lt","value":0.4},{"type":"compare","target":"enemy","metric":"charges","operator":"gt","value":2}]}}
```

Teste: `node compound-rules-smoke.mjs`. Regra estruturalmente válida não implica que a descrição de uma carta tenha sido revisada individualmente.

## Modificadores temporários de atributos

O efeito `temporaryStat` permite aumentar ou reduzir um atributo de uma carta autoral por um número de ações do alvo. Exemplo fictício:

```json
{"version":1,"effects":[{"type":"temporaryStat","target":"enemy","stat":"speed","value":-12,"duration":2}]}
```

Os modificadores acumulam e expiram individualmente. A ação que aplica o efeito não conta para a duração. A condição de uso e a prévia de dano consideram o valor efetivo; a base não é sobrescrita. A limpeza `purge` remove modificadores negativos, e `dispelStatBuffs` remove os positivos. A interface mostra valor e duração. Atributos efetivos nunca ficam abaixo de zero. Teste: `node temporary-stats-smoke.mjs`.

## IDs de cartas

O catálogo aceita IDs de 1 a 865 como inteiros ou strings. O motor usa chaves de texto canônicas para compatibilidade com objetos JSON e baralhos. IDs anteriores alfanuméricos continuam válidos. O importador não renumera cartas antigas automaticamente. Seleção de criaturas e equipes online usam o ID real em vez da posição no catálogo.

## Alterações temporárias de elementos

Efeitos autorais `grantElement` e `suppressElement` adicionam ou suprimem um elemento durante ações do alvo. Exemplo fictício:

```json
{"version":1,"effects":[{"type":"grantElement","target":"self","element":"agua","duration":2}]}
```

O efeito mais recente ativo ganha prioridade para o mesmo elemento. Quando expira, o elemento anterior volta a valer. O conjunto efetivo é usado em requisitos, bônus de dano e atributos da arena. A limpeza remove supressões, mantendo adições. O conjunto-base não muda. Duração em ações concluídas pelo alvo, sem contar a ação que aplica o efeito ao próprio usuário. Não é uma transcrição individual de cartas de referência.
