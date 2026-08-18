# JogaZone

Portal de jogos estilo Poki, 100% estático, sem banco de dados e sem backend.
O GitHub é o "banco de dados": você só sobe o arquivo do jogo, e o site se atualiza sozinho.

## Como funciona

1. Você sobe **um único arquivo `.html`** na pasta `/games`.
2. Um GitHub Action (`.github/workflows/build-games.yml`) detecta o push, roda
   `scripts/build-games.js`, que escaneia todos os jogos e gera o `games.json`.
3. O Action commita o `games.json` atualizado de volta no repositório.
4. O GitHub Pages já republica o site automaticamente (ele faz isso a cada push).
5. O jogo aparece na vitrine (`index.html`) sem você precisar tocar em mais nada.

Ou seja: **adicionar jogo = subir 1 arquivo na pasta `games/`**. Todo o resto é automático.

## Formato obrigatório do arquivo do jogo

O jogo é um HTML autossuficiente (todo HTML/CSS/JS no mesmo arquivo, como um joguinho
de itch.io ou CodePen exportado). A única exigência é ter, em algum lugar do `<head>` ou
início do `<body>`, este bloco de metadados:

```html
<script type="application/json" id="meta">
{
  "titulo": "Nome do Jogo",
  "categoria": "Arcade",
  "descricao": "Uma frase curta descrevendo o jogo.",
  "autor": "Seu nome",
  "thumb": null
}
</script>
```

Campos:

- **titulo** (obrigatório) — nome que aparece no card e na barra do jogo.
- **categoria** (opcional) — usada nos filtros da vitrine. Se não tiver, cai em "Outros".
- **descricao** (opcional) — não aparece na vitrine ainda, mas fica salva pra uso futuro.
- **autor** (opcional) — quem fez o jogo.
- **thumb** (opcional) — imagem de capa como *data URL* (`data:image/png;base64,...`).
  Se deixar `null`, o site gera uma capa colorida automática com a inicial do título.

Veja `games/desvia-dos-blocos.html` como exemplo completo funcionando.

### Regras importantes

- O nome do arquivo vira a URL do jogo (`games/meu-jogo.html` → `?jogo=meu-jogo`),
  então use nomes sem espaço/acento: `corrida-de-kart.html`, não `Corrida de Kart.html`.
- Se o bloco `meta` estiver ausente ou com JSON quebrado, o build **pula esse jogo**
  e avisa no log do Action — não quebra o site inteiro.
- Pra trocar um jogo, é só subir de novo com o mesmo nome de arquivo (substitui).
- Pra remover um jogo, é só apagar o arquivo de `/games` — no próximo push ele some
  do `games.json` sozinho.

## Rodando local

Como o site usa `fetch()` pra carregar o `games.json`, abrir o `index.html` direto
como `file://` quebra (CORS). Use o `.bat`:

```
iniciar-site.bat
```

Isso sobe um servidor em `http://localhost:8000`. Se quiser gerar o `games.json`
manualmente sem esperar o Action, roda:

```
node scripts/build-games.js
```

## Subindo pro ar (GitHub Pages)

1. Cria um repositório novo no GitHub e sobe essa pasta inteira.
2. Vai em **Settings → Pages** → em "Build and deployment", escolha
   **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Pronto — o site fica em `https://seu-usuario.github.io/nome-do-repo/`.
4. Confirma em **Settings → Actions → General** que "Workflow permissions" está
   como **Read and write permissions** (o Action precisa disso pra commitar o
   `games.json` sozinho).

## Estrutura

```
index.html              → vitrine (lista os jogos)
jogar.html               → tela que roda o jogo escolhido
games.json                → gerado automaticamente, não editar na mão
games/                    → cada jogo é um .html aqui dentro
scripts/build-games.js    → gera o games.json a partir dos arquivos em /games
.github/workflows/        → o Action que roda tudo isso sozinho
```
