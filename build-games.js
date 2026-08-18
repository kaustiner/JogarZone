// build-games.js
// Roda no GitHub Actions (ou local) toda vez que alguem sobe um jogo novo em /games.
// Le cada .html de /games, tira o bloco <script id="meta"> de dentro dele
// e monta o games.json que o site usa pra montar a vitrine.
// Se um arquivo nao tiver o bloco de meta, ele so avisa no log e pula (nao quebra o build).

const fs = require("fs");
const path = require("path");

const GAMES_DIR = path.join(__dirname, "..", "games");
const OUTPUT_FILE = path.join(__dirname, "..", "games.json");

function extrairMeta(conteudoHtml, nomeArquivo) {
  const match = conteudoHtml.match(
    /<script[^>]*id=["']meta["'][^>]*>([\s\S]*?)<\/script>/i
  );

  if (!match) {
    console.warn(`[aviso] ${nomeArquivo}: nao achei o bloco <script id="meta">, pulando.`);
    return null;
  }

  try {
    const meta = JSON.parse(match[1].trim());
    if (!meta.titulo) {
      console.warn(`[aviso] ${nomeArquivo}: meta sem "titulo", pulando.`);
      return null;
    }
    return meta;
  } catch (err) {
    console.warn(`[aviso] ${nomeArquivo}: JSON invalido no bloco meta (${err.message}), pulando.`);
    return null;
  }
}

function gerarSlug(nomeArquivo) {
  return nomeArquivo.replace(/\.html$/i, "");
}

function main() {
  if (!fs.existsSync(GAMES_DIR)) {
    console.warn("[aviso] pasta /games nao existe ainda, criando games.json vazio.");
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ jogos: [] }, null, 2));
    return;
  }

  const arquivos = fs
    .readdirSync(GAMES_DIR)
    .filter((f) => f.toLowerCase().endsWith(".html"));

  const jogos = [];

  for (const arquivo of arquivos) {
    const caminho = path.join(GAMES_DIR, arquivo);
    const conteudo = fs.readFileSync(caminho, "utf-8");
    const meta = extrairMeta(conteudo, arquivo);
    if (!meta) continue;

    const slug = gerarSlug(arquivo);
    const stats = fs.statSync(caminho);

    jogos.push({
      slug,
      titulo: meta.titulo,
      categoria: meta.categoria || "Outros",
      descricao: meta.descricao || "",
      autor: meta.autor || "Anonimo",
      thumb: meta.thumb || null,
      arquivo: `games/${arquivo}`,
      adicionadoEm: stats.birthtime > stats.mtime ? stats.mtime : stats.birthtime,
    });
  }

  // mais novo primeiro
  jogos.sort((a, b) => new Date(b.adicionadoEm) - new Date(a.adicionadoEm));

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ jogos }, null, 2));
  console.log(`games.json gerado com ${jogos.length} jogo(s).`);
}

main();
