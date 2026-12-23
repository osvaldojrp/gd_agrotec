# GD Agrotech · site

Site institucional da GD Agrotech: pulverização agrícola com drones, mapeamento aéreo, topografia e IA geoespacial.

Site estático (HTML, CSS e JavaScript puros), sem etapa de build.

## Estrutura

```
index.html            página inicial
casos/caso_1.html     Caso 01 · mapeamento multiespectral e 3D de lavoura de café
casos/caso_2.html     Caso 02 · IA para contar plantas e delimitar glebas de café
casos/caso_3.html     Caso 03 · telhados medidos por IA para o cadastro do IPTU
casos/img/            imagens de cada case
assets/css/gd.css     estilos (cores e tipografia da marca)
assets/js/gd.js       menu, comparador antes/depois, formulário → WhatsApp
assets/brand/         logotipo, símbolo e ícones
assets/img/           imagens da página inicial
```

## Publicar no Netlify

1. Netlify → *Add new site* → *Import an existing project* → GitHub → este repositório.
2. Deixe o comando de build vazio; o diretório de publicação é a raiz (já definido em `netlify.toml`).
3. Cada `git push` na branch `main` publica uma nova versão.

## Ver no computador

Abra `index.html` no navegador.
