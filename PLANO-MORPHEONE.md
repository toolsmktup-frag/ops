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

No `/opt/tuff/.env` da 86, apagar a linha `TUFF_IMAGE=`, pôr `TUFF_VERSION=1.7.0` e rodar `docker compose up -d`. O banco é o mesmo.

Para voltar só uma versão nossa, basta trocar `TUFF_VERSION` pela imagem anterior (lista em "Versões no ar", abaixo). Antes de cada troca o `.env` é copiado para `.env.antes-<imagem>`.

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

## Símbolo, abertura e acessos (13/12/2026, tarde)

| Versão | O que saiu |
|---|---|
| `36ee032` | Símbolo próprio do Ops, o **Ciclo** (octógono em 3 lâminas girando, com o losango de titânio no meio), no lugar do M da empresa. Escolhido pelo Lucas entre as pranchas do Codex (`~/Documents/morpheone/output/ops-simbolo/`). Vetor em `morpheone/simbolo/` nos dois temas; favicon, ícones do app, 38 telas de abertura do iOS, tela de carregamento e marca da entrada saem de `morpheone/gerar-icones.sh` |
| `1c7ccd4` | A raiz `/` abria em inglês para quem não entrou: o Tuff trata `/` como a página pública do site dele. Agora segue o idioma do navegador, como o `/signin` |
| `d021f6c` | **Abertura animada** (`morpheone/public/abertura/`): as lâminas chegam girando, o losango encaixa e aparece "Ops · MorpheONE", em ~2 s, nos dois temas. No máximo uma vez a cada 12 h por aparelho; pula com tecla, toque, rolagem ou "Pular"; som (o do Estúdio) só com o botão; não aparece com movimento reduzido, no app instalado nem sob automação. Prévia: `https://ops.morpheone.com/?abertura=1`. Junto: prévia de link (WhatsApp, Slack) com título, texto e imagem do Ops (`og.png`), e saiu a faixa do app do Tuff na App Store do Safari |

Conferido em produção a cada versão: ícones servidos com o mesmo md5 do repo, entrada em português (e em inglês com o navegador em inglês), abertura aparecendo e sumindo nos dois temas sem erro na página, conta do dono preservada, Central e Lucy 200. Fotos em `~/Documents/morpheone/output/ops-simbolo/no-ar/`.

Ponto em aberto: em 16 px o Ciclo e o Núcleo da Central têm o mesmo contorno (octógono com losango). Comparação em `~/Documents/morpheone/output/ops-simbolo/vetor/`.

## Versões no ar

Produção: `ops-morpheone:e8869b1` (15/12: Arquivos abrem em outra guia com botão do meio ou Cmd/Ctrl+clique, e selo "Aberto há N min" por 24 h; `morpheone/public/abas`). Imagens guardadas na 86 para voltar: `d021f6c` (`.env.antes-e8869b1`), `1c7ccd4`, `36ee032`, `d813dd4` (marca com o M da empresa), `516aae6`, `f83a4f2`, `9ca00f7`. A oficial é `ghcr.io/usetuff/tuff:1.7.0`.

## Como mexer e publicar

1. Mudar só dentro de `morpheone/` (e, se não tiver jeito, a linha do `Dockerfile`). Texto da tela que precisa trocar entra como troca exata na lista `pontuais` do `marca.mjs`: se o Tuff mudar aquele texto, a montagem avisa (`AVISO, não achei`) em vez de quebrar.
2. Mudou o símbolo? Atualizar `morpheone/simbolo/*.svg` e rodar `sh morpheone/gerar-icones.sh` (ImageMagick 7).
3. Commit em português e push no ramo `morpheone`.
4. Publicar na 86 (hoje feito pelo Claude ou pelo Lucas; ainda não é automático):
   ```bash
   ssh estudio-vps
   cd /opt/ops-src && git fetch origin && git reset --hard origin/morpheone
   H=$(git rev-parse --short HEAD)
   nice -n 10 docker build -t ops-morpheone:$H . > build-$H.log 2>&1   # conferir "trocas de nome" e nenhum AVISO
   cd /opt/tuff && cp .env .env.antes-$H && sed -i "s/^TUFF_VERSION=.*/TUFF_VERSION=$H/" .env && docker compose up -d
   ```
5. Conferir antes de dizer que está no ar: app `healthy` com a imagem nova, `https://ops.morpheone.com/` 200 e em português, nos dois temas; Central (`/saude`) e Lucy 200. A 86 é produção compartilhada: `nginx -t` antes de qualquer recarga e nada de parar serviço dos outros.

## Acessos

- **Repo:** `toolsmktup-frag/ops` (público, exigência da AGPL). Willian (`willianoliosi`) convidado com escrita em 13/12; ramo padrão `morpheone`.
- **Papéis no Ops:** o Tuff não tem "admin". Existe o **dono** (um por espaço: convida, muda papéis, vê o registro de segurança) e o **membro**; administrar é por projeto, com a permissão "gerenciar". Quem cria um projeto já o gerencia.
- **Willian no Ops:** convite de 13/12 (estendido em 17/12 até 17/01/2027) como membro com todas as permissões no projeto `crm-morpheone`, só para `willianoliosi@gmail.com`. O link fica com o Lucas (`~/Documents/morpheone/convite-ops-willian.txt`), não no git.
- **E-mail:** o Ops não envia e-mail (sem `RESEND_API_KEY` nem `SMTP_URL`). Por isso o convite é um link repassado à mão. Para ligar: conta no Resend com o domínio morpheone.com verificado, chave em arquivo no `.env` da 86, mais `MAIL_FROM="Ops <ops@morpheone.com>"`.
- **ClickUp → Ops:** o importador está em Configurações do projeto → Importar tarefas e pede o token pessoal (`pk_`) de quem está no workspace da operação. Plano: o Willian faz o ensaio num projeto de teste; só lê o ClickUp. Não vêm campos personalizados, tempo registrado nem Docs. A virada é decisão dos dois, porque os agentes do Cérebro usam o ClickUp.
