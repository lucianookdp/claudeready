# ClaudeReady

**O Claude Code pronto com um comando só.** As melhores skills da comunidade, escolhidas a dedo, revisadas por segurança e configuradas para funcionar juntas.

[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green.svg)](LICENSE)
[![Plugin do Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-D97757.svg)](https://code.claude.com/docs/en/plugins)
[![English](https://img.shields.io/badge/lang-en-blue.svg)](README.md)

[Read in English](README.md)

```
claude plugin install ready-dev --marketplace lucianookdp/claudeready
```

## Por que o ClaudeReady

Achar skills boas dá trabalho: procurar em catálogos, instalar uma por uma, descobrir que duas brigam entre si e torcer para nenhuma atualização trazer algo perigoso. O ClaudeReady faz isso por você:

- **Um comando, tudo pronto.** Escolha um perfil (`dev`, `everyday` ou `light`) e vem tudo o que ele precisa.
- **Atualizações revisadas.** Cada plugin fica travado numa versão revisada. Uma verificação semanal aplica o que é seguro e manda para revisão humana tudo o que adiciona hooks, scripts, servidores MCP, permissões ou skills novas.
- **Funcionam juntas.** Um guia pequeno resolve conflitos (por exemplo, o "faça brainstorm antes" do superpowers contra o "a menor mudança possível" do ponytail) e escolhe o ajudante certo para o que você pede.
- **Linguagem simples, na sua língua.** Pergunte "tem algo errado?" ou "muda para o perfil leve" e o Claude faz por você, com o seu OK. Serve para quem nunca programou.
- **Crédito para quem fez.** Nenhum código é copiado. Cada plugin é instalado direto do autor, com a licença e o link.

O ClaudeReady instala um núcleo pequeno de plugins da comunidade, escolhidos a dedo, mais um guia e um gerenciador próprios, mantém tudo atualizado e fala com você em linguagem simples (na sua língua).

Ele não copia o código de ninguém. Cada plugin de terceiros é instalado direto do repositório do autor, fixado em um commit revisado, com a licença original intacta. O ClaudeReady só escolhe, fixa e dá o crédito.

## O que você recebe

- **superpowers**, **ponytail**, **humanizer**, **context7**, **frontend-design**: o núcleo, instalado a partir dos autores (créditos abaixo).
- **ready-guide** (este repositório): um guia que escolhe o ajudante certo e resolve conflitos, um gerenciador com check-up ("tem algo errado?", duplicatas, custo, atualização automática, compatibilidade com o que você já tinha, troca de perfil) e uma skill de créditos.
- **ready-rules** (este repositório): um hook minúsculo de início de sessão que mostra as regras de convivência, para que valham em toda conversa.
- **ready-dev**, **ready-everyday**, **ready-light** (este repositório): um pacote pequeno por perfil. O pacote não tem conteúdo próprio; ele só traz o `ready-guide`, o `ready-rules` e os ajudantes daquele perfil.

## Instalação

Escolha o perfil que combina com o jeito que você usa o Claude e rode o comando dele uma vez, em um terminal (o app desktop do Claude não tem o comando `/plugin`):

- **Você programa** (`dev`):

  ```
  claude plugin install ready-dev --marketplace lucianookdp/claudeready
  ```

- **Você não programa** e quer ajuda para planejar, escrever e montar páginas simples (`everyday`):

  ```
  claude plugin install ready-everyday --marketplace lucianookdp/claudeready
  ```

- **Você quer o Claude rápido e barato**, com menos extras (`light`):

  ```
  claude plugin install ready-light --marketplace lucianookdp/claudeready
  ```

Ainda não tem o comando `claude`? Instale o Claude Code antes (`npm install -g @anthropic-ai/claude-code`), rode `claude` e entre na sua conta com `/login`.

A partir de uma cópia local deste repositório: `claude plugin marketplace add <caminho-do-claudeready>` e depois `claude plugin install ready-<perfil>@claudeready`.

Abra o Claude de novo. Falta uma coisa: em catálogos da comunidade como este, a atualização automática vem desligada, então as versões novas revisadas só chegam até você depois de ligá-la. Pergunte ao Claude "tem algo errado?": o check-up percebe e oferece ligar para você.

## Perfis

| Perfil | Ligados | Para quem |
| --- | --- | --- |
| `dev` | ready-guide, superpowers, ponytail, humanizer, context7, frontend-design | quem programa |
| `everyday` | ready-guide, superpowers, humanizer, frontend-design | planejar, escrever, páginas simples |
| `light` | ready-guide, humanizer, frontend-design, context7 | rápido e barato, menos extras |

O seu perfil é simplesmente o pacote que você instalou. Para trocar, peça ao Claude, por exemplo "muda para o perfil light". Ele diz quais ajudantes entram ou saem e, com o seu OK, instala o pacote novo, remove o antigo e tira os ajudantes que o novo perfil não usa. Depois, abra o Claude de novo. O Node.js só é necessário no `dev`.

## Atualizações

Cada plugin de terceiros fica fixado em um commit exato, então você só recebe uma versão nova quando o ClaudeReady atualiza a versão travada. Uma checagem no GitHub compara cada versão travada com o commit mais novo do autor. Uma atualização entra sozinha só quando todo arquivo alterado é um documento Markdown ou de texto (ou uma imagem) fora de `hooks/` e `bin/` (com qualquer combinação de maiúsculas e minúsculas) que foi criado, editado ou apagado (não renomeado nem copiado), e a mudança não acrescenta nem remove configuração `hooks`, `allowed-tools`, `tools`, `disallowedTools`, `permissionMode`, `mcpServers` ou `model`, não acrescenta linha `` !`comando` ``, nem chamada de rede ou de processo (`curl`, `wget`, `fetch(`, `spawn(`, `exec(`, `child_process`), nem link dentro das instruções de skills, agentes, comandos ou estilos de saída, e o diff não mostra nenhum bloco de comando ```` ```! ```` ou ```` ~~~! ````. Todo documento criado ou editado também é lido inteiro no commit novo: não pode conter `` !` ``, ```` ```! ```` nem ```` ~~~! ```` em lugar nenhum, nem um retorno de carro (CR) solto, e o cabeçalho (frontmatter, o bloco de configurações no topo) tem que continuar idêntico, byte a byte. Num arquivo de skill, agente, comando ou estilo de saída sem um cabeçalho reconhecível, as primeiras 40 linhas têm que continuar iguais. Uma skill, agente, comando ou estilo de saída novo sempre passa por revisão humana, e uma skill que roda comandos desse jeito de propósito também. A lista completa de arquivos do plugin também é checada: qualquer link simbólico (symlink) ou submódulo dentro da pasta do plugin, na própria pasta ou acima dela leva a revisão humana, e o mesmo vale para um arquivo cujo caminho só bate com a pasta do plugin se ignorar maiúsculas e minúsculas. Todo o resto (scripts, hooks, manifestos e arquivos de configuração como `plugin.json` ou `.mcp.json`, mudança de licença, histórico do autor reescrito) espera revisão humana.

O que isso garante: nada que rode sozinho ou já venha pré-aprovado (hooks, servidores MCP ou LSP, blocos de comando `!`, configurações `allowed-tools`, `tools` ou `permissionMode`, links simbólicos, skills, agentes ou comandos novos) entra sem alguém revisar. O que não garante: uma edição no texto de uma skill ou de um documento que já existe ainda pode pedir ao Claude para rodar um comando. Aí, quem decide são só as suas próprias configurações de permissão.

Pergunte "o que mudou?" para ler as novidades em linguagem simples (`WHATS_NEW`).

## Compatibilidade

O check-up lista o que você instalou antes do ClaudeReady, aponta conflitos conhecidos (veja `plugins/ready-guide/known-conflicts.md`) e outros plugins que injetam instruções no início da sessão, mostra o custo fixo total e oferece desligar o que conflita. Nada muda sem o seu OK.

## Créditos

Todo autor de terceiros mantém sua licença e seu crédito. Os links apontam para o commit fixado.

<!-- credits:start -->
| Plugin | Autor | Licença | Link | Versão fixada |
| --- | --- | --- | --- | --- |
| superpowers | Jesse Vincent | MIT | [fonte](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7) | `22f0b46` |
| ponytail | Dietrich Gebert | MIT | [fonte](https://github.com/DietrichGebert/ponytail/tree/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10) | `ebd8654` |
| humanizer | blader | MIT | [fonte](https://github.com/blader/humanizer/tree/a32f24407364c74c812b43c15926d638bee1e072) | `a32f244` |
| context7 | Upstash | Apache-2.0 | [fonte](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/external_plugins/context7) | `0fbfda5` |
| frontend-design | Anthropic | Apache-2.0 | [fonte](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/plugins/frontend-design) | `0fbfda5` |
<!-- credits:end -->

O código próprio do ClaudeReady é MIT (veja `LICENSE`).

O ClaudeReady é um projeto comunitário independente. Não é afiliado à Anthropic nem endossado por ela.
