# GD Agrotech · site

Site institucional da GD Agrotech: pulverização agrícola com drones, mapeamento aéreo, topografia e IA geoespacial.

Site estático (HTML, CSS e JavaScript puros), sem etapa de build.

## Estrutura

```
index.html                  página inicial
casos/caso_1.html           Caso 01 · mapeamento multiespectral e 3D de lavoura de café
casos/caso_2.html           Caso 02 · IA para contar plantas e delimitar glebas de café
casos/caso_3.html           Caso 03 · telhados medidos por IA para o cadastro do IPTU
casos/caso_4.html           Caso 04 · falhas de plantio, vigor e zonas de manejo em soja e milho
casos/caso_5.html           Caso 05 · adubação foliar com o DJI T25 no sentido das fileiras
casos/caso_6.html           Caso 06 · rede elétrica de um bairro projetada sobre a nuvem de pontos
casos/caso_7.html           Caso 07 · café e mata nativa mapeados por IA em imagem de satélite
casos/img/casoN/            imagens de cada case (caso7/mapa/: blocos do mapa com zoom)
assets/css/gd.css           estilos (cores e tipografia da marca)
assets/js/gd.js             menu, comparador antes/depois, vídeos, formulário → WhatsApp
assets/js/mapa-comparacao.js  mapa com zoom do Caso 07
assets/vendor/leaflet/      biblioteca de mapas (servida pelo próprio site)
assets/brand/               logotipo, símbolo e ícones
assets/img/                 imagens da página inicial
assets/video/               filmes da seção Foto e vídeo (filme, loop sem som e capa de cada um)
```

Os originais (vídeos brutos, fotos de drone, projetos e scripts de análise) não ficam aqui:
estão no HD externo, em `GD_Agrotec/Site_originais/`.

## Cache

O `netlify.toml` guarda `/assets/*` e `/casos/img/*` no navegador por 7 dias. Ao trocar um arquivo
mantendo o mesmo nome, acrescente ou atualize `?v=AAAAMMDD` nos links para ele.

## Publicar no Netlify

1. Netlify → *Add new site* → *Import an existing project* → GitHub → este repositório.
2. Deixe o comando de build vazio; o diretório de publicação é a raiz (já definido em `netlify.toml`).
3. Cada `git push` na branch `main` publica uma nova versão.

## Ver no computador

Abra `index.html` no navegador.
