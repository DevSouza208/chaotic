# Imagens de cartas do Perim Online
O frontend busca automaticamente um manifesto de artes originais/autorizadas no prefixo separado `game-art/` do bucket `chaotic cards` do projeto Supabase existente. Não lê o manifesto do acervo de referência.

- Caminho: `game-art/manifest.json`
- Formato: JSON com `version: 1` e `ids`, uma lista dos identificadores de cartas autorais do catálogo.
- Arquivo de cada arte: `game-art/<id>.webp`, por exemplo `game-art/p27-nacre.webp` (arte original do Bastião Nacre).
- A página faz uma leitura do manifesto ao carregar e usa carregamento lazy das imagens. Ausência do manifesto, arquivo com erro ou identificador não autorizado pelo formato mantém o símbolo.
- Não há chave privada no código. As imagens que forem colocadas nesse prefixo só devem conter artes cujo uso seja autorizado.
- As regras de combate e a sincronização multiplayer são independentes das imagens.
