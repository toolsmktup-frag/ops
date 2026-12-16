// Marca MorpheONE sobre o Tuff, aplicada na montagem da imagem (não fica no git).
// Troca o nome visível "Tuff" por "Ops" só nos textos que aparecem para quem usa:
// tabelas de palavras do front, e-mails e erros do servidor, título, manifest e avisos.
// Não toca em comentário de código, identificador (openTuff, signInToTuff), endereço usetuff
// nem no crédito da licença. Roda na raiz do repositório: node morpheone/marca.mjs
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync, cpSync } from "node:fs";
import { join } from "node:path";

const NOME = "Ops";
const raiz = process.cwd();
const alvos = [
  "web/src/words",
  "server/src/sent",
  "server/src/errors",
  "server/src/words.ts",
  "web/src/data/title.ts",
  "web/index.html",
  "web/public/manifest.webmanifest",
  "web/public/sw.js",
];
// Só a palavra inteira: não pega openTuff nem usetuff.
const palavra = /(?<![A-Za-z])Tuff(?![A-Za-z])/g;
// Trechos que precisam continuar dizendo Tuff (crédito e licença).
const manter = [/baseado no Tuff/g, /based on Tuff/g];

function arquivos(p) {
  const abs = join(raiz, p);
  if (!existsSync(abs)) throw new Error(`marca.mjs: não achei ${p} (o Tuff mudou de lugar?)`);
  if (statSync(abs).isFile()) return [abs];
  return readdirSync(abs, { recursive: true }).map((f) => join(abs, f)).filter((f) => statSync(f).isFile() && /\.(ts|tsx|html|js|webmanifest|json)$/.test(f));
}

let trocas = 0, mexidos = 0;
for (const alvo of alvos) {
  for (const f of arquivos(alvo)) {
    const antes = readFileSync(f, "utf8");
    const guardados = [];
    let s = antes;
    for (const m of manter) s = s.replace(m, (x) => `\u0000${guardados.push(x) - 1}\u0000`);
    s = s.replace(palavra, () => (trocas++, NOME));
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => guardados[Number(i)]);
    if (s !== antes) { writeFileSync(f, s); mexidos++; }
  }
}

// Textos fixos fora das tabelas de palavras: troca exata, arquivo por arquivo.
// Se o Tuff mudar um deles, a montagem avisa (não para): conferir e ajustar aqui.
const pontuais = [
  ["web/src/ui/PublicDoc.tsx", "?? 'Tuff'}", "?? 'Ops'}"],
  ["web/src/ui/PublicDoc.tsx", ": 'Tuff'", ": 'Ops'"],
  ["web/src/ui/FeedbackPage.tsx", ": 'Tuff'", ": 'Ops'"],
  ["web/src/ui/AuditLog.tsx", "? 'Tuff'", "? 'Ops'"],
  ["web/src/ui/Access.tsx", 'aria-label="Tuff"', 'aria-label="Ops"'],
  ["server/src/mail.ts", "via Tuff`", "via Ops`"],
  ["server/src/mail.ts", "'— Tuff'", "'— Ops'"],
  ["server/src/mail.ts", ">Tuff</td>", ">Ops</td>"],
  ["server/src/digest.ts", "brand ?? 'Tuff'", "brand ?? 'Ops'"],
  // Crédito e código-fonte (AGPL-3.0, seção 13) na tela de entrada, que todo mundo vê.
  ["web/src/ui/Access.tsx", "        {children}\n      </div>\n    </div>", "        {children}\n      </div>\n      <a href=\"https://github.com/toolsmktup-frag/ops\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"mt-10 text-sm text-ink-3\">Ops é baseado no Tuff (AGPL-3.0) · código-fonte</a>\n    </div>"],
  // Português pelo idioma do navegador (o Tuff só abre pt se a pessoa escolher em Conta).
  ["web/src/data/tongues.ts", "export const HEARD: readonly Tongue[] = ['en', 'fr', 'es']", "export const HEARD: readonly Tongue[] = ['en', 'fr', 'es', 'pt']"],
  // A raiz "/" é a página pública do site do Tuff, sempre em inglês. No Ops ela é a entrada: segue o idioma do navegador.
  ["web/src/data/words.ts", "if (path === '/') return signedIn ? null : 'en'", "if (path === '/') return null"],
  // Fundo da tela de abertura e cor da barra: as da marca.
  ["web/index.html", "#090909", "#0B0A10"],
  ["web/index.html", "#f5f5f7", "#F6F4FA"],
  // Abertura animada do Ciclo (morpheone/public/abertura): CSS no head, script antes do app.
  ["web/index.html", "  </head>", "    <link rel=\"stylesheet\" href=\"/abertura/abertura.css\" />\n  </head>"],
  ["web/index.html", "    <div id=\"root\"></div>", "    <script src=\"/abertura/abertura.js\"></script>\n    <div id=\"root\"></div>"],
  // Arquivos: documento em outra guia (botão do meio, Cmd/Ctrl+clique) e selo "Aberto há N min" (morpheone/public/abas).
  ["web/index.html", "<link rel=\"stylesheet\" href=\"/abertura/abertura.css\" />", "<link rel=\"stylesheet\" href=\"/abertura/abertura.css\" />\n    <link rel=\"stylesheet\" href=\"/abas/abas.css\" />"],
  ["web/index.html", "<script src=\"/abertura/abertura.js\"></script>", "<script src=\"/abertura/abertura.js\"></script>\n    <script src=\"/abas/abas.js\"></script>"],
  // Faixa da App Store do Tuff no Safari do iPhone: o Ops não tem app na loja.
  ["web/index.html", "    <meta name=\"apple-itunes-app\" content=\"app-id=6827503722\" />\n", ""],
  // Prévia do link (WhatsApp, Slack): do Ops, não do site do Tuff. Já depois da troca de nome.
  ["web/index.html", "content=\"Ops is a project management app for teams and their AI agents: tasks, chat and docs in one place, at one flat price for the whole team — not per seat.\"", "content=\"Ops: a gestão da operação da MorpheONE. Tarefas, quadros e prazos num lugar só.\""],
  ["web/index.html", "content=\"https://usetuff.com/\"", "content=\"https://ops.morpheone.com/\""],
  ["web/index.html", "content=\"Ops — Tasks, docs and chat. One price for the whole team\"", "content=\"Ops · MorpheONE\""],
  ["web/index.html", "content=\"One simple and fast app for your team and its AI agents — priced for the workspace, not for every seat.\"", "content=\"A gestão da operação da MorpheONE: tarefas, quadros e prazos num lugar só.\""],
  ["web/index.html", "content=\"https://usetuff.com/og.png\"", "content=\"https://ops.morpheone.com/og.png\""],
  ["web/index.html", "<meta property=\"og:image:width\" content=\"2400\" />", "<meta property=\"og:image:width\" content=\"1200\" />"],
  ["web/index.html", "<meta property=\"og:image:height\" content=\"1260\" />", "<meta property=\"og:image:height\" content=\"630\" />"],
  ["web/index.html", "content=\"Tasks, docs and chat. One price for the whole team — over a project's board in Ops\"", "content=\"Símbolo do Ops, da MorpheONE\""],
  ["web/public/manifest.webmanifest", '"background_color": "#f5f5f7"', '"background_color": "#0B0A10"'],
  ["web/public/manifest.webmanifest", '"theme_color": "#f5f5f7"', '"theme_color": "#0B0A10"'],
];
for (const [arq, de, para] of pontuais) {
  const f = join(raiz, arq);
  const s = existsSync(f) ? readFileSync(f, "utf8") : "";
  if (!s.includes(de)) { console.warn(`marca.mjs: AVISO, não achei ${JSON.stringify(de)} em ${arq}`); continue; }
  writeFileSync(f, s.replaceAll(de, para)); trocas++;
}

// Ícones, favicon e o que mais estiver em morpheone/public vão por cima de web/public.
const publico = join(raiz, "morpheone/public");
if (existsSync(publico)) cpSync(publico, join(raiz, "web/public"), { recursive: true });
const splash = join(raiz, "morpheone/splash.png");
if (existsSync(splash)) cpSync(splash, join(raiz, "web/src/splash.png"));

// Tema MorpheONE: anexado ao fim do theme.css, para vencer as variáveis de lá.
const tema = join(raiz, "morpheone/tema-morpheone.css");
if (existsSync(tema)) {
  const css = join(raiz, "web/src/theme.css");
  writeFileSync(css, readFileSync(css, "utf8") + "\n\n/* --- MorpheONE (morpheone/tema-morpheone.css) --- */\n" + readFileSync(tema, "utf8"));
}

console.log(`marca.mjs: ${trocas} trocas de nome em ${mexidos} arquivos`);
if (trocas < 500) throw new Error("marca.mjs: trocas de menos, os textos do Tuff mudaram de lugar");
