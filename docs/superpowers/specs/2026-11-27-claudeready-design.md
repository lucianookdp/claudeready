# ClaudeReady — design

Data: 2026-11-27 · Status: aprovado pelo autor em 2026-11-27 (perfis movidos para a v1 na aprovação)

## 1. Intenção e porquê

Hoje, deixar o Claude bom para o dia a dia exige procurar skills em catálogos espalhados, instalar uma por uma, descobrir que duas brigam entre si e torcer para que nenhuma atualização traga algo perigoso. Quem programa perde tempo com isso; quem não programa simplesmente desiste.

**ClaudeReady** é um pacote que deixa o Claude pronto para usar com uma instalação: um conjunto pequeno de skills escolhidas a dedo, de vários autores, mais uma skill própria (o **guia**) que escolhe a skill certa para cada pedido, concilia as que brigam e fala a língua da pessoa. O valor não é a lista, é a curadoria por cima dela.

O autor quer agir como facilitador: cada skill continua sendo do seu autor, com licença e link à vista.

**Princípio que decide tudo: instalar, manter e gerenciar skills tem que ser fácil de verdade.** O ClaudeReady é um facilitador de vida nessa parte: a pessoa nunca precisa procurar, comparar, configurar, atualizar ou consertar skills sozinha. Toda funcionalidade é julgada por uma pergunta: isso tira trabalho de quem instala e mantém? Na prática:
- **Instalar:** um comando, e tudo vem junto, já configurado.
- **Manter:** as atualizações chegam sozinhas, já conferidas, e a pessoa é avisada do que mudou em uma linha.
- **Gerenciar:** a pessoa pede em palavras simples ("o que eu tenho instalado?", "atualiza agora", "desliga o ponytail", "tem algo errado?") e o Claude faz por ela, com o ok dela.
- **Consertar:** quando algo dá errado, o pack resolve com a pessoa, não só aponta o problema.
- Nada disso exige saber o que é skill, plugin, hook ou token.

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos (v1)**
- Uma instalação traz o núcleo inteiro.
- Serve para quem programa e para quem não programa, sem dois pacotes separados.
- Skills ficam atualizadas, mas só com versões revisadas (ver §6).
- Créditos completos de cada autor (nome, licença, link, versão).
- Custo fixo baixo: núcleo inteiro em torno de 3,6 mil tokens por sessão; o guia no máximo ~300.

**Não-objetivos (v1)**
- Prateleira de extras sugeridas pelo guia (v2).
- Publicação no diretório oficial da Anthropic (vem depois, quando estiver polido).
- Funcionar no chat do claude.ai (não tem plugins de Claude Code nem terminal).

**Anti-objetivos (seria fracasso mesmo funcionando)**
- Virar "mais um agregado": muitas skills, sobrepostas, sem ninguém conciliando.
- Copiar código de outros autores para dentro do repositório.
- Entregar uma atualização de terceiros que ninguém olhou.
- Exigir que quem não programa entenda termos técnicos para usar.

## 3. Restrições

- Plataforma: Claude Code (terminal e app desktop). O app desktop não tem `/plugin`; plugins instalados pelo terminal aparecem no app (verificado com o ponytail em 2026-11-27).
- Windows: hooks rodam com Git Bash; não dá para contar com Python. Node vem junto quando o Claude Code foi instalado via npm, mas não é garantido para todos.
- O ponytail precisa de Node para os hooks dele.
- O recurso de dependências entre plugins é recente e tem bugs relatados (auto-update que não reinstala, hooks presos em versão antiga — issues #61854 e #52218 em anthropics/claude-code).
- Licenças: tudo no núcleo é MIT ou Apache-2.0; o pacote só aponta para os repositórios originais.

## 4. Abordagens consideradas

| | Como | Troca | Decisão |
|---|---|---|---|
| **A** | Catálogo próprio (marketplace) listando cada skill apontando para o repositório do autor, com versão fixada; plugin `claudeready` declara as outras como dependências | Um comando instala tudo; créditos automáticos; ainda exige colar um comando uma vez | **Escolhida para agora** |
| B | Só o catálogo, a pessoa instala uma por uma | Simples, mas é o que já existe | Descartada |
| C | Publicar no diretório oficial da Anthropic | Um clique de verdade no app; passa por revisão e não se sabe se aceita dependências de terceiros | **Meta para depois**; a A é construída já no formato que a C pede |
| — | Script instalador (copiar e colar) | Ensina leigo a rodar script da internet | Descartada |

## 5. O que foi decidido

**Nome:** ClaudeReady (repositório `claudeready`). Escolha do autor.

**Núcleo v1** (custo medido em 2026-11-27, tokens ≈ caracteres ÷ 4):

| Skill | Repositório | Licença | Fixo/sessão | Papel |
|---|---|---|---|---|
| guia (`claudeready`) | este | MIT (minha escolha) | ≤ 300 | escolhe a skill certa, concilia conflitos, fala a língua da pessoa |
| superpowers | obra/superpowers | MIT | ~1.500 | planejar antes de construir (código ou não) |
| ponytail | DietrichGebert/ponytail | MIT | ~1.700 | menor mudança que resolve; respostas claras |
| humanizer | blader/humanizer | MIT | ~100 | texto que não soa como IA |
| context7 | anthropics/claude-plugins-official, `external_plugins/context7` | Apache-2.0 | ~250 + ferramentas | documentação atualizada de bibliotecas |
| frontend-design | anthropics/claude-plugins-official, `plugins/frontend-design` | Apache-2.0 (confirmar LICENSE.txt do plugin) | ~70 | telas com visual profissional |

Ficaram de fora: caveman (briga com ponytail, confunde leigos), gstack (concorre com superpowers), claude-mem (Claude Code já tem memória), mattpocock/skills (sobrepõe superpowers; candidato a extra v2), ui-ux-pro-max (exige Python), anthropics/skills de documentos (já vêm no Claude; licença não permite redistribuir).

**Funcionalidades v1:** atualização revisada (§6), novidades em linguagem humana (§6), check-up e gerenciamento (§7.2), créditos (§7.3), língua da pessoa (§7.1), perfis (§7.4, trazido para a v1 pelo autor).

**v2:** prateleira de extras.

## 6. Atualização revisada e novidades

Mecanismo: cada entrada do `marketplace.json` fixa o `sha` do commit do autor (formatos `url` e `git-subdir`, os mesmos que o catálogo oficial da Anthropic usa). A pessoa só recebe uma versão nova quando o ClaudeReady troca esse `sha`.

Um workflow do GitHub Actions (`.github/workflows/upstream.yml`; só manual até um teste no GitHub, depois diário):
1. Para cada plugin de terceiros, compara o `sha` fixado com o commit mais novo do autor. Histórico reescrito (`diverged`/`behind`) ou comparação truncada (mais de 250 commits ou 300 arquivos) vira erro, nunca um palpite.
2. Se mudou, aplica uma lista do que é permitido: só entra sozinho o que é documento `.md`/`.txt` com diff (ou imagem), fora de `hooks/` e `bin/`, sem nova configuração `hooks`, `allowed-tools`, `mcpServers` ou `model`, sem linha `` !`cmd` ``, sem link nas instruções de skills, agentes ou comandos e sem chamada de rede ou de processo. Todo o resto é risco.
3. Atualização segura: o workflow faz commit direto na branch principal (sem pull request) com o `sha` novo, os créditos e a linha de novidade em `WHATS_NEW.md`; depois o texto da novidade é polido por um modelo sem nenhuma ferramenta, e só os dois arquivos `WHATS_NEW` podem mudar.
4. Atualização com risco: abre (ou atualiza) um pull request na branch fixa `upstream/<nome>`, com a lista de riscos, e o mantenedor revisa.

Do lado da pessoa, a atualização automática do catálogo precisa estar ligada (`autoUpdate`, desligada por padrão em catálogos da comunidade); o check-up confere e oferece ligar.

Decisão do autor (Q2): atualizações sem nenhum risco entram sozinhas (commit direto); as que têm risco esperam o mantenedor.

## 7. O plugin `claudeready`

### 7.1 Guia (skill `claudeready`)

- **Descrição curta** (o que fica sempre carregado), dizendo quando entra: pedidos vagos ("me ajuda com…", "o que você consegue fazer?"), dúvida sobre qual ferramenta usar, conflito entre skills.
- **Regras de convivência**, injetadas no início da sessão por um hook `SessionStart` que só faz `cat` de um arquivo de texto (sem Node, sem Python). Primeira versão:
  - Tarefa pequena e clara: faça direto, com as regras do ponytail; não abra brainstorm.
  - Projeto ou funcionalidade nova com decisões em aberto: brainstorm do superpowers primeiro; depois de aprovado, o código segue o ponytail.
  - Testes: dentro de um plano do superpowers vale o TDD dele; fora dele, o "um teste pequeno" do ponytail.
  - Texto para pessoas lerem (e-mail, post, README): humanizer.
  - Tela, página ou componente visual: frontend-design.
  - Código que usa biblioteca externa: consultar context7 antes de escrever.
  - Responder sempre na língua da pessoa, e em palavras simples quando ela não for técnica.
- **Apresentação:** "o que você consegue fazer?" gera uma explicação curta com exemplos, adaptada a quem pergunta (dev ou não).
- Orçamento: descrição + regras ≤ 300 tokens fixos.

### 7.2 Check-up (skill `checkup`)

Rodado com `/claudeready:checkup` ou com um pedido como "tem algo errado com o Claude?". O Claude executa `claude plugin list` e `claude plugin details`, responde na língua da pessoa em palavras simples e, para cada problema, oferece corrigir na hora (com o ok dela):
- o que está instalado, em qual versão, e se falta alguma skill do núcleo;
- se o Node existe (o ponytail precisa) e como instalar se não existir;
- se a atualização automática está ligada;
- quanto cada skill custa por sessão;
- conflitos conhecidos ativos.
- **compatibilidade com o que a pessoa já tinha** (pedido do autor): lista os plugins e skills instalados fora do pack (incluindo `~/.claude/skills`), aponta conflitos conhecidos com o núcleo a partir de uma lista mantida no projeto (`known-conflicts.md`: caveman × ponytail, gstack × superpowers, claude-mem × memória nativa), marca como "possível conflito" outros plugins que injetam instruções no início da sessão (hook `SessionStart`), mostra o custo fixo total (pack + o que já existia) e oferece desligar o que conflita.

A mesma skill atende pedidos de gerenciamento do pack, sempre fazendo pela pessoa (com o ok dela) em vez de ensinar o comando: mostrar o que está instalado, atualizar agora, ligar ou desligar uma skill do núcleo, reinstalar uma que quebrou, remover uma duplicata. Gerenciar skills de fora do pack fica para a v2 (prateleira).

### 7.3 Créditos (skill `credits` + seção do README)

Tabela gerada a partir do `marketplace.json`: autor, licença, link, versão fixada. A mesma tabela fica no README.

### 7.4 Perfis

**Revisado em 2026-11-27 após o teste de instalação (Task 6):** o Claude Code não deixa desligar uma dependência, e forçar isso faz o plugin que depende dela parar de carregar. Por isso os perfis não ligam/desligam skills: **cada perfil é um pacote instalável**.

- `claudeready-core`: guia, gerenciador, créditos, regras de convivência, hook. Sem dependências.
- `claudeready-dev`, `claudeready-everyday`, `claudeready-light`: pacotes vazios cujo único papel é declarar como dependências o `claudeready-core` e as skills do seu perfil.
- A pessoa escolhe o perfil na instalação (o README mostra um comando por perfil, em palavras simples). Trocar de perfil ("muda para o leve") = o gerenciador, com o ok da pessoa, instala o pacote novo, desinstala o atual e roda `claude plugin prune` para remover as skills que sobraram; vale depois de reiniciar o Claude.
- O perfil atual é o pacote `claudeready-*` instalado; não existe mais arquivo de perfil nem pergunta de primeira vez.

| Perfil | Ligadas | Fixo/sessão aprox. | Para quem |
|---|---|---|---|
| **Dev** | todas as 6 | ~3.600 | quem programa |
| **Everyday** | guia, superpowers, humanizer, frontend-design | ~2.000 | quem não programa: planeja projetos, escreve, monta páginas |
| **Light** | guia, humanizer, frontend-design, context7 | ~700 | quem quer o Claude mais rápido e barato |

Minhas escolhas: o conteúdo de cada perfil e os nomes (em inglês, mostrados em pt-BR para quem fala português). Consequência: o Node só é necessário no perfil Dev, porque o ponytail fica desligado nos outros; o check-up só cobra Node de quem está no Dev.

## 8. Layout do repositório

```
claudeready/
  .claude-plugin/marketplace.json   # 5 plugins de terceiros com sha fixado + os 4 nossos
  plugins/claudeready-core/         # sem dependencies, sem version (versão = sha do commit)
    skills/claudeready/SKILL.md     # guia
    skills/manage/SKILL.md          # gerenciador e check-up
    skills/credits/SKILL.md
    hooks/                          # SessionStart -> rules.md
    rules.md
    known-conflicts.md
    WHATS_NEW.md / WHATS_NEW.pt-BR.md
  plugins/claudeready-dev/          # só .claude-plugin/plugin.json: dependencies do perfil dev
  plugins/claudeready-everyday/     # idem, perfil everyday
  plugins/claudeready-light/        # idem, perfil light
  scripts/                          # upstream.mjs, guard-changes.mjs, polish-whats-new.mjs, credits.mjs, lib/
  tests/                            # node --test
  evals/cases/ e evals/stubs/       # suíte de evals, fora dos plugins publicados
  .github/workflows/upstream.yml    # verificação (§6)
  README.md / README.pt-BR.md
  LICENSE                           # MIT, só para o código próprio
```

Instalação para a pessoa (um pacote por perfil):
```
claude plugin install claudeready-<perfil> --marketplace <usuario>/claudeready
```

## 9. Riscos

- Dependências entre plugins podem falhar em versões do Claude Code com os bugs citados; testar instalação limpa no Windows e no macOS antes de divulgar.
- Hooks do superpowers e do ponytail podem mudar de comportamento numa atualização e quebrar as regras de convivência; o workflow marca mudança de hook como risco.
- "Claude" no nome pode exigir troca de nome na revisão do diretório da Anthropic.
- Sem Node, os hooks do ponytail falham a cada sessão.

## 10. Escolhas que fiz (podem ser corrigidas)

- Licença MIT para o código próprio.
- Regras de convivência via hook com `cat`, para não depender de Node ou Python.
- **Idioma — decidido pelo autor:** o projeto é em inglês (README, skills, nomes, comandos, novidades). O português do Brasil tem destaque: link para o `README.pt-BR.md` logo no topo do README, `NOVIDADES` também em pt-BR, e o pt-BR é a primeira língua testada nas evals do guia além do inglês.
- Testes do guia com `claude plugin eval`: casos de pedido → skill esperada.

## 11. Perguntas para o autor

- **Q1. Node — decidido pelo autor:** o pack exige Node. Com os perfis (§7.4), isso vale para o perfil Dev, o único com o ponytail ligado; o check-up detecta se falta Node e oferece ajudar a instalar.
- **Q2. Aprovação — decidido pelo autor:** automática quando a verificação não marca nenhum risco (sem hook, script, chamada de rede, MCP, permissão ou licença nova); manual só quando marca. Isso substitui a escolha "todo update espera aprovação humana" de §6 e §10.

Decididas por mim na leitura de construtor:
- Se a pessoa já tem uma skill do núcleo instalada por outro catálogo (ex.: superpowers pelo diretório da Anthropic), ela carregaria duas vezes. O check-up detecta duplicatas e explica como remover uma.
- As respostas do guia e do check-up saem na língua da pessoa.
- As regras de convivência precisam vencer o tom imperativo do superpowers ("invoque antes de qualquer resposta"); isso entra como caso de eval obrigatório.

## 12. O que fica para quem construir

- Texto final das skills `claudeready`, `checkup` e `credits`.
- Lista exata de padrões de risco do workflow.
- Casos de eval do guia.
- Confirmar a licença do `frontend-design`.
