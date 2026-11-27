# 40iguais — Uma revista em jogo

## Como experimentar

Extraia todos os arquivos juntos e abra index.html no Chrome ou outro navegador moderno. O modelo 3D e as imagens estão incluídos. A família Carbona Variable é carregada pelo projeto web do Adobe Fonts (https://use.typekit.net/poe6bmd.css), com pesos 400 e 900 e eixo slnt -10 para o estilo Black Slanted. É necessária conexão à internet para carregar a Carbona; sem conexão, a página usa fontes de sistema. O DM Sans continua como recurso local.

1. Capa: arraste a bola com o mouse/toque ou use as setas. Clique em **Virar a bola** uma vez. O símbolo surge; o texto desaparece, seguido do símbolo, e então a revista abre automaticamente.
2. Abertura: explore as peças com o carrossel e avance ao Manifesto.
3. Manifesto: o texto é digitado gradualmente; no celular começa quando o artigo entra em vista. **Ler agora** revela o texto completo.
4. Intervalo: jogue com mouse, toque ou setas. O placar começa em 40 iguais e dois pontos de vantagem decidem o game.
5. Identidade: selecione os cartões originais, troque as cinco cores no cartão ou na página dupla e explore Carbona Black, Black Slanted e Regular. **Restaurar** volta à composição original.
6. Legado: a moldura original de Guga flutua e responde ao mouse no desktop; o texto aparece progressivamente.
7. Match Point: a bola amarela com rastro gráfico entra sobre o fundo preto, quica e revela ACE!, seguido de GAME. Você pode rever o saque ou retornar à capa.

No desktop, as páginas duplas cabem na viewport. No celular, as páginas são empilhadas e podem ser roladas. A opção de movimento reduzido do sistema é respeitada.

## Publicação

O pacote é um site estático independente: mantenha index.html, arquivos JS e CSS, a pasta assets e este README junto aos demais arquivos. Não depende de instalação nem de compilação. Pode ser hospedado em um diretório próprio do GitHub Pages, preservando as notícias e as demais páginas do projeto.

Modelo 3D: Tennis Ball, Grab3D (CC0 1.0), https://grab3d.com/de/models/sports/tennis-ball/ . O GLB original está em assets/tennis-ball-grab3d.glb. O protótipo aplica correção cromática ao feltro durante a renderização.

Renderização: Three.js 0.180.0, MIT (ver LICENSE-THREE.txt). O modelo é incorporado ao arquivo ball-data.js para funcionar localmente.
