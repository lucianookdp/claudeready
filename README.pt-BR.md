# ClaudeReady

[Read in English](README.md)

Claude Code pronto para usar. O ClaudeReady instala um núcleo pequeno de plugins da comunidade, escolhidos a dedo, mais o plugin próprio `claudeready`, mantém tudo atualizado e fala com você em linguagem simples (na sua língua).

Ele não copia o código de ninguém. Cada plugin de terceiros é instalado direto do repositório do autor, fixado em um commit revisado, com a licença original intacta. O ClaudeReady só escolhe, fixa e dá o crédito.

## O que você recebe

- **superpowers**, **ponytail**, **humanizer**, **context7**, **frontend-design**: o núcleo, instalado a partir dos autores (créditos abaixo).
- **claudeready** (este repositório): um guia que escolhe o ajudante certo e resolve conflitos, um gerenciador com check-up ("tem algo errado?", duplicatas, custo, atualização automática, compatibilidade com o que você já tinha), perfis e uma skill de créditos.

## Instalação

O app desktop do Claude não tem o comando `/plugin`, então a instalação é feita uma vez, em um terminal. Forma local (use esta agora), com o caminho desta pasta:

```
claude plugin marketplace add <caminho-do-claudeready>
claude plugin install claudeready@claudeready
```

Depois da publicação no GitHub (ainda não disponível), a forma será:

```
claude plugin install claudeready --marketplace <owner>/claudeready
```

Abra o Claude de novo. Na primeira sessão ele pergunta, uma vez, como você usa o Claude e aplica um perfil. Instalar o `claudeready` traz o núcleo inteiro; o perfil só liga ou desliga ajudantes.

## Perfis

| Perfil | Ligados | Para quem |
| --- | --- | --- |
| `dev` | claudeready, superpowers, ponytail, humanizer, context7, frontend-design | quem programa |
| `everyday` | claudeready, superpowers, humanizer, frontend-design | planejar, escrever, páginas simples |
| `light` | claudeready, humanizer, frontend-design, context7 | rápido e barato, menos extras |

Troque quando quiser, pedindo por exemplo "muda para o perfil light". A escolha fica em `~/.claude/claudeready/profile` (ou dentro de `CLAUDE_CONFIG_DIR`). O Node.js só é necessário no `dev`.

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
