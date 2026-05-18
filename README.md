# Script randomizador (Zappelin)

Gera posts 1080×1080 com três estilos visuais, spintax nas legendas e galeria paginada.

## Uso local

```bash
npm install
npm run galeria          # gera 400 posts em output/galeria/
npm run preview          # http://127.0.0.1:3848/galeria
```

## Galeria online (GitHub Pages)

1. Gere ou atualize os posts: `npm run galeria`
2. Monte a pasta `docs/`: `npm run build:pages`
3. Publique no GitHub (primeira vez):

```powershell
gh auth login
gh repo create script-randomizador --public --source=. --remote=origin --push
```

Se o repositório já existir: `git push -u origin main`

4. No GitHub: **Settings → Pages → Build and deployment → Source**: branch `main`, pasta `/docs`
5. URL da galeria: `https://httpred0.github.io/script-randomizador/`
