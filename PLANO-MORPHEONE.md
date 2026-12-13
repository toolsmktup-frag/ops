# Ops — o Tuff com a marca MorpheONE

Fork de [usetuff/tuff](https://github.com/usetuff/tuff) (AGPL-3.0) em `toolsmktup-frag/ops`, ramo `morpheone`, a partir da tag `v1.7.0` (a versão que já roda na VPS 86). No ar em https://ops.morpheone.com.

## Regra que manda

**Mexer só na pele e em poucos arquivos nossos.** O Tuff solta versão com frequência. Cada atualização é `git merge` da tag nova no ramo `morpheone`. Se a nossa mudança for pequena e separada, isso leva minutos. Funcionalidade nova não entra aqui: integração com a Central, agentes e visão do cliente falam com o Ops por fora, pela API e pelo MCP.

Por isso a troca do nome **não é feita arquivo por arquivo** (são 1.096 ocorrências em 334 arquivos de texto, em todas as línguas). Ela roda na montagem da imagem, por um script nosso (`morpheone/marca.mjs`), e não fica no git. O que fica no git é só a pasta `morpheone/` e uma linha no `Dockerfile`.

## Licença (AGPL-3.0)

- O aviso de licença e os créditos ao Tuff ficam no código e na tela "Sobre".
- Quem usa (time, agentes, clientes) tem acesso ao código modificado: o fork é público e o rodapé leva o link.
- Trocar o nome e a marca é permitido. A licença não dá direito de usar a marca "Tuff", então o nome visível passa a ser "Ops".

## Fases

| Fase | O que | Gate |
|---|---|---|
| 1 · Montar sem mudar | Imagem própria do ramo `morpheone` igual à 1.7.0, montada na 86, ligada por `TUFF_IMAGE` no `.env` | App e worker saudáveis; `ops.morpheone.com` 200; a conta do dono continua entrando; número de migrações igual (413) |
| 2 · Nome | `marca.mjs` troca "Tuff" por "Ops" nos textos da tela (pastas `words/`), no título, manifest e e-mails, sem tocar em identificador de código, endereço `usetuff` ou crédito da licença | `pnpm build` verde; 0 "Tuff" visível nas telas principais em português e inglês; o crédito "baseado no Tuff" presente no Sobre |
| 3 · Marca | Símbolo e favicon da MorpheONE, cores `--m1-*` mapeadas nas variáveis do tema, Manrope, nos dois temas | Foto das telas principais nos dois temas; contraste medido em cada um (mínimo 4,5 em texto); revisão `impeccable` sem trocar a marca |
| 4 · Publicar | Imagem nova na 86, com a anterior guardada para voltar | Gate da fase 1 de novo + Central e Lucy respondendo |

Gate vermelho duas vezes: para a fase, registra aqui e avisa.

## Voltar para a versão oficial

No `/opt/tuff/.env` da 86, apagar a linha `TUFF_IMAGE=` e rodar `docker compose up -d`. O banco é o mesmo.

## Atualizar quando o Tuff soltar versão

```bash
git fetch upstream --tags
git switch morpheone
git merge vX.Y.Z      # conflito só pode vir de morpheone/ ou da linha do Dockerfile
```

Depois, montar e publicar como na fase 4.

## Resultado de 13/12/2026

| Fase | Situação | Imagem | O que saiu |
|---|---|---|---|
| 1 · Montar sem mudar | Verde | `9ca00f7` | App saudável, 1 usuário e 1 espaço preservados, `ops.morpheone.com` 200 |
| 2 · Nome | Verde | `f83a4f2` | 2.071 trocas em 328 arquivos, sem aviso. Telas, título, manifest e e-mails dizem Ops. O texto para os agentes (`AGENT_PROMPT`) continua dizendo Tuff, de propósito |
| 3 · Marca | Verde | `516aae6`, `d813dd4` | Símbolo, ícones, telas de abertura, Manrope e cores nos dois temas. O Tuff escrevia branco fixo sobre o violeta em 6 lugares: a regra `.bg-accent` do tema corrige no escuro. Português abre pelo idioma do navegador. Contraste mínimo 4,64 nos dois temas, em 1366 e 390 px, 0 abaixo de 4,5, 0 rolagem lateral |
| 4 · Publicar | Verde | `d813dd4` | Produção com a imagem nova, saudável, conta preservada. Central, homologação e Lucy 200 |

Fotos em `fotos-marca/ops-marca.html` (fora do git). A instância de teste fica parada em `/opt/ops-teste` na 86 (banco próprio; `docker compose start` para usar de novo).

Cadastro aberto: desligado no servidor (`sign_up_open = false`). O link "Criar um espaço de trabalho" aparece na entrada, mas só entra quem for convidado.
