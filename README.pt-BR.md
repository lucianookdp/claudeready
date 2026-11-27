# ClaudeReady

[Read in English](README.md)

Claude Code pronto para usar. O ClaudeReady instala um núcleo pequeno de plugins da comunidade, escolhidos a dedo, mais um guia e um gerenciador próprios, mantém tudo atualizado e fala com você em linguagem simples (na sua língua).

Ele não copia o código de ninguém. Cada plugin de terceiros é instalado direto do repositório do autor, fixado em um commit revisado, com a licença original intacta. O ClaudeReady só escolhe, fixa e dá o crédito.

## O que você recebe

- **superpowers**, **ponytail**, **humanizer**, **context7**, **frontend-design**: o núcleo, instalado a partir dos autores (créditos abaixo).
- **claudeready-core** (este repositório): um guia que escolhe o ajudante certo e resolve conflitos, um gerenciador com check-up ("tem algo errado?", duplicatas, custo, atualização automática, compatibilidade com o que você já tinha, troca de perfil) e uma skill de créditos.
- **claudeready-dev**, **claudeready-everyday**, **claudeready-light** (este repositório): um pacote pequeno por perfil. O pacote não tem conteúdo próprio; ele só traz o `claudeready-core` e os ajudantes daquele perfil.

## Instalação

Escolha o perfil que combina com o jeito que você usa o Claude. O app desktop do Claude não tem o comando `/plugin`, então a instalação é feita uma vez, em um terminal. Forma local (use esta agora), com o caminho desta pasta. Primeiro adicione o catálogo:

```
claude plugin marketplace add <caminho-do-claudeready>
```

Depois rode um destes:

- **Você programa** (`dev`):

  ```
  claude plugin install claudeready-dev@claudeready
  ```

- **Você não programa** e quer ajuda para planejar, escrever e montar páginas simples (`everyday`):

  ```
  claude plugin install claudeready-everyday@claudeready
  ```

- **Você quer o Claude rápido e barato**, com menos extras (`light`):

  ```
  claude plugin install claudeready-light@claudeready
  ```

Depois da publicação no GitHub (ainda não disponível), a forma será, com dev, everyday ou light no lugar de `<perfil>`:

```
claude plugin install claudeready-<perfil> --marketplace <owner>/claudeready
```

Abra o Claude de novo. Pronto; não há nada para configurar.

## Perfis

| Perfil | Ligados | Para quem |
| --- | --- | --- |
| `dev` | claudeready-core, superpowers, ponytail, humanizer, context7, frontend-design | quem programa |
| `everyday` | claudeready-core, superpowers, humanizer, frontend-design | planejar, escrever, páginas simples |
| `light` | claudeready-core, humanizer, frontend-design, context7 | rápido e barato, menos extras |

O seu perfil é simplesmente o pacote que você instalou. Para trocar, peça ao Claude, por exemplo "muda para o perfil light". Ele diz quais ajudantes entram ou saem e, com o seu OK, instala o pacote novo, remove o antigo e tira os ajudantes que o novo perfil não usa. Depois, abra o Claude de novo. O Node.js só é necessário no `dev`.

## Atualizações

Cada plugin de terceiros fica fixado em um commit exato, então você só recebe uma versão nova quando o ClaudeReady troca o pino. Uma checagem diária compara cada pino com o commit mais novo do autor e marca riscos: hooks, scripts, chamadas de rede, servidores MCP, permissões ou mudança de licença, novos ou alterados. Atualizações seguras entram sozinhas; as arriscadas esperam revisão humana. Pergunte "o que mudou?" para ler as novidades em linguagem simples (`WHATS_NEW`). Ligue a atualização automática do catálogo; o check-up confere.

## Compatibilidade

O check-up lista o que você instalou antes do ClaudeReady, aponta conflitos conhecidos (veja `plugins/claudeready-core/known-conflicts.md`) e outros plugins que injetam instruções no início da sessão, mostra o custo fixo total e oferece desligar o que conflita. Nada muda sem o seu OK.

## Créditos

Todo autor de terceiros mantém sua licença e seu crédito. Os links apontam para o commit fixado.

<!-- credits:start -->
| Plugin | Autor | Licença | Link | Versão fixada |
| --- | --- | --- | --- | --- |
| superpowers | Jesse Vincent | MIT | [source](https://github.com/obra/superpowers) | `22f0b46` |
| ponytail | Dietrich Gebert | MIT | [source](https://github.com/DietrichGebert/ponytail) | `7801d06` |
| humanizer | blader | MIT | [source](https://github.com/blader/humanizer) | `a32f244` |
| context7 | Upstash | Apache-2.0 | [source](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/external_plugins/context7) | `0fbfda5` |
| frontend-design | Anthropic | Apache-2.0 | [source](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/plugins/frontend-design) | `0fbfda5` |
<!-- credits:end -->

O código próprio do ClaudeReady é MIT (veja `LICENSE`).

O ClaudeReady é um projeto comunitário independente. Não é afiliado à Anthropic nem endossado por ela.
