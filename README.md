# Studio 1610

Simulador 3D interativo de um studio de 18,48 m², com navegação em primeira pessoa. HTML, CSS e JavaScript, sem dependências externas.

## Executar

Abra `index.html` em um navegador moderno ou sirva a pasta com `python -m http.server 8080`.

## Controles

- Desktop: clique para capturar o mouse, WASD para caminhar, ESC para abrir o menu.
- Mobile: toque e arraste no lado esquerdo para caminhar; arraste no lado direito para olhar. Os dois controles funcionam simultaneamente.

## GitHub Pages

Em Settings > Pages, selecione Deploy from a branch, `main` e `/ (root)`.

Projeto conceitual de interiores, sujeito à verificação das medidas e instalações.

## Atualização V2

- Armário suspenso acima da TV e armários aéreos em L na cama.
- Sem divisória entre quarto e escritório.
- Mesa extensível, roupeiro, armários e cama baú interativos.
- Atalhos: E cadeira, R mesa, O roupeiro, P aéreo TV, L aéreo cama, B cama baú, T TV, N luz. No celular, use o menu.

## Corredor de studios

O simulador agora reúne duas unidades de 18,48 m²: 1610 (layout original) e 1611 (alternativa com sofá de 1,80 × 1,08 m). Um corredor compartilhado conecta as unidades. Aproxime-se de uma porta e pressione F ou use o botão de interação no celular. As portas possuem animação e colisão. A planta é conceitual, e as folgas do escritório da segunda unidade ainda precisam ser revistas.

## Studio 1611 residencial

O 1611 agora não tem escritório: cama horizontal, roupeiro no canto esquerdo com portas de correr, sofá original de costas para a janela, rack flutuante, armários aéreos e mesa de apoio móvel. V gira a TV entre sofá e cama; E movimenta a mesa de apoio. Os botões do menu se adaptam à unidade. O 1610 e o corredor foram preservados. A passagem entre sofá e cama permanece estreita (aproximadamente 35 cm); o projeto é conceitual e requer verificação física.

## 1611 — Referência Planner5D

Sofá preto de 1,80 × 1,08 m junto à janela e cama na mesma lateral, piso claro, armários contínuos em L, roupeiro deslizante, nicho da TV, cooktop de quatro bocas com forno, pia e geladeira junto à entrada. Sem escritório ou mesa de apoio. Portas dos aéreos e TV com rotação contínua; cama baú com abertura reduzida para evitar os armários. 1610 e corredor preservados. Medidas da marcenaria estimadas; não é projeto executivo.

## 1612 — Japandi quente

Terceira unidade ao lado do 1611, ligada ao corredor estendido. Mantém sofá e cama pretos; aplica carvalho, greige, nogueira, sálvia e off-white, aéreos de 32–37 cm (módulo sobre geladeira dimensionado à geladeira), nicho aberto, cabeceira estofada, apoios suspensos, porta espelhada ilustrativa, sapateira, mesa retrátil e despensa extraível de 16 cm. LED quente é uma aproximação visual de 3000 K, não cálculo luminotécnico. R: mesa; G: despensa; J: LED; F: porta; O/P/L/B/T/V: roupeiro, aéreos, cama e TV. Recolha mesa e despensa para liberar circulação. A reflexão do espelho é representada por material claro, não ray tracing. Medidas conceituais, conferir ferragens, ventilação e execução. 1610 e 1611 preservados.

## 1613 — Quarto separado

Nova unidade em frente ao 1612. Divisória de 1,83 m de comprimento e 2,24 m de altura, passagem junto à janela, TV voltada ao sofá, prateleira com face inferior a 2,10 m, mini escritório de 67 × 55 cm com gabinete elevado, tampo retrátil, banco recolhível, separação ilustrativa do cooktop, cama baú, roupeiro de correr, aéreos em L, cabeceira e módulo pet. R/E/M: extensão, banco, monitor; J: LEDs; menu: cinco circuitos. Quadro com imagens abstratas, espelho ilustrativo. A passagem lateral à cama e nicho pet requerem revisão real; marcenaria, fixação, calor, ventilação e iluminação são conceituais, não projeto executivo.

## Revisão do 1613 — sofá e computador invertidos

Somente o 1613: PC próximo à janela, sem girar mesa/monitor, sofá deslocado 68 cm em direção à cozinha; TV, prateleira e quadro reposicionados. H ou menu: mesa giratória 55 × 40 cm com tampo a cerca de 86 cm para passar sobre o braço do sofá. E/R/M preservam as funções do PC. Pia e cooktop invertidos conceitualmente, com painel separador. Passagem estreita (aprox. 50 cm entre sofá e tela); verificar conforto, instalações, afastamentos dos eletrodomésticos, calor e fixação antes de executar. Demais unidades preservadas.

## Revisão 3 do 1613 — cadeira retrátil integrada

Substitui o banco por uma cadeira deslizante de marcenaria, com painel externo em carvalho alinhado ao tampo quando recolhida, encosto e assento cinza, pedestal sólido e plataforma inferior. Sem baú, tampa ou compartimento de armazenamento. E abre/recolhe a cadeira com curso de 66 cm; R só estende o tampo depois de a cadeira abrir, e a cadeira só fecha após recolher o tampo. Colisões e minimapa acompanham o deslocamento. Dimensões ilustrativas estimadas pelas referências (assento 45 × 39 cm, altura 45 cm); conferir passagem lateral, ferragens e resistência no móvel real. Nenhuma alteração nos outros studios.

## Interações contextuais — todos os studios

Desktop: WASD, mouse para olhar, mira + central; E ou clique esquerdo aciona a superfície visível apontada. No menu, “Entrar com mouse livre” permite arrastar para olhar e clicar diretamente no objeto, mantendo E para a mira central. Celular: dois toques rápidos no mesmo objeto, em qualquer metade da tela; arraste à esquerda para andar e à direita para olhar. Sem botões específicos no HUD ou menu. Visão geral, dia/noite, menu e pontos de visita continuam como controles de navegação. Portas, TV, armários, cama, cadeira, bancada, mesa do sofá, despensa e monitor usam raycasting CPU sobre os triângulos reais (incluindo obstáculos e transformações animadas) em WebGL e fallback 2D; alcance máximo de 2,75 m. O botão físico junto à TV gira a tela do 1611/1612; interruptores físicos perto da entrada controlam iluminação, incluindo os cinco circuitos no 1613. Ações agrupadas em armários continuam agrupadas como na versão anterior. Os intertravamentos da cadeira do 1613 foram preservados.

### Correção de inicialização (v2)

Removida a validação obsoleta do botão `doorBtn`, excluído na migração para interações contextuais. A validação passa a verificar os elementos atuais. Testes de inicialização com IDs estritamente extraídos do HTML, sem criar elementos ausentes automaticamente, em modo desktop e celular.

### Destaque contextual verde (v3)

Uma caixa verde semitransparente envolve o grupo de geometria interativo atingido pelo raycast. No mouse livre segue o cursor; com pointer lock segue a mira central. No celular, aparece no primeiro toque para indicar a ação disponível. Projeção usa a câmera e matriz de modelo reais, acompanha as animações e recorta as arestas no plano próximo. Sem destaque em superfícies não interativas, fora do alcance, com menu aberto ou na visão geral. E permanece ligado à mira central; o clique com mouse livre usa a posição do cursor.

## 1610 — Layout residencial do 1613

O 1610 recebe cópia independente das malhas finais de mobiliário do 1613, em coordenadas locais, sem substituir a geometria estrutural do 1610 (banheiro, paredes, piso, janela e porta de entrada). Inclui cadeira retrátil sem baú, bancada, PC, monitor, sofá, mesa giratória, painel TV, armários, cama baú, nicho pet e cinco interruptores. Estados e animações independentes; minimapa, colisões, pontos de visita e destaque verde atualizados. 1611, 1612 e 1613 permanecem com sua geometria anterior. A estrutura foi preservada conforme a maquete existente, sem nova conferência de planta executiva.

## Versão exclusiva do Studio 1610

Somente o 1610 e o corredor original completo são exibidos e navegáveis. As unidades 1611, 1612 e 1613 e suas portas foram removidas da cena; as antigas aberturas foram fechadas com paredes. Os pontos de visita, minimapa, limites de colisão e enquadramento geral foram atualizados. Mobiliário, estrutura e interações do 1610 permanecem. Os modelos históricos continuam disponíveis no histórico Git; os trechos de geração usados como referência não são enviados à GPU nem participam das interações.

## 1611 de frente para o 1610

A unidade 1611 foi recriada como reflexo longitudinal (Z) de toda a geometria final do 1610, com porta alinhada no outro lado do corredor e banheiro à direita de quem entra. O 1610 permanece intacto. Animações, iluminação e estados independentes; colisões, minimapa, pontos de visita e destaque verde preservados. Unidades 1612/1613 não são exibidas. Também corrigido o uso do estado independente nas dobradiças do 1610.

## Studio 1610 definitivo — planta espelhada e ripado até o teto

Mantém somente a geometria espelhada do antigo 1611, na posição original do outro lado do corredor, renumerada para 1610 (incluindo placa, menu, minimapa e pontos de visita). A antiga unidade 1610 foi removida e sua entrada fechada. Pé-direito da maquete ajustado de 2,60 m para 2,70 m a pedido do usuário; divisória sólida, fundo em nogueira e ripas passam de 2,24 m para 2,70 m, sem vão superior. Verga de portas e janela e luminárias de teto ajustadas para não deixar aberturas. Passagem lateral, móveis e interações mantidos. Altura é uma configuração do simulador, não uma nova conferência da planta executiva.

## Paleta fendi

A unidade 1610 recebe paredes base #E7E0D5, parede do sofá #9D8F80, parede do quarto #BDB2A2, teto #F4EFE7, frentes da marcenaria #C3B6A5 e cortinas #DAD0BD. Carvalho #CDB38F, ripado de nogueira #79513C e sofá preto #202222 preservados. Cabeceira, enxoval e backsplash em tons neutros quentes. Reduzida a intensidade da dominante amarela do shader para preservar a leitura de fendi; controles de luz existentes mantidos. As cores são referências digitais, não especificações de tintas nem simulação fotométrica calibrada. Geometria e dimensões mantidas.

## Quarto revisado — 17/12/2026

Referência anterior (Ideia Original): commit 7c6ced1dad480e3d6f378bf64e13f5c79242c6a1, preservado. Pé-direito revisado para 260 cm conforme nova referência do usuário; divisória com núcleo de 7 cm e ripado até o teto. Na parede direita, 294 cm nominais incluem 7,5 cm até a face da parede do banheiro; 286,5 cm livres = roupeiro 97,5 cm + cama 188 cm + 1 cm de folgas. Roupeiro 50 cm de profundidade, altura 260 cm, portas de correr, cabideiros e cestos. Aéreos 142 cm de largura, 60 cm de altura, base a 200 cm, profundidades 50/45 cm; porta de canto com animação de enrolar para dentro, outra com dobradiça. Torre pet 41 × 45 × 260 cm, divisões ajustadas para MDF 18 mm; caminha aberta. Madeira #302A27, portas #DDD3C7, parede do quarto #C9B79F (areia escolhida na prévia), baú #36383C. LED quente mantido. Medidas conceituais, não projeto executivo de marcenaria.

## Interações individuais e dachshund

Cada folha articulada do quarto e cozinha tem estado e animação próprios. Roupeiro com duas folhas acionáveis em trilhos distintos (seleção de um lado por vez). Aéreo do banheiro com duas folhas articuladas no trecho de 92 cm, mais a porta de enrolar de canto independente. Nicho de apoio aberto para a cama entre 81 e 141 cm, com celular, tomada ilustrativa e LED; torre externa preservada. Dachshund miniatura preto e castanho modelado em 3D junto à janela: abana a cauda e movimenta a cabeça; E/clique ou duplo toque faz carinho e ativa reação de quatro segundos. Sem alteração das dimensões estruturais ou da disposição do quarto. Modelo pet estilizado, não simulação de física animal.

## Cabeceira suspensa em L e LED fino

Cabeceira contínua em madeira escura, 8 cm de altura frontal e 10 cm de profundidade, sem abertura na quina: trecho lateral de 179 cm até a união e trecho transversal de 142 cm. Face inferior a 178 cm do piso. Fita COB conceitual de 8 mm de largura e 2 mm de espessura aparente, sem moldura, sob a cabeceira em vez dos aéreos; circuito LED quarto preservado. A fita do nicho lateral também foi afinada. Iluminação quente localizada abaixo do L nos renderizadores WebGL e software, vinculada ao interruptor. Efeito visual aproximado, não cálculo luminotécnico nem especificação de instalação elétrica. Demais móveis e interações preservados.

## Controle touch no nicho da cama

O interruptor físico do LED do quarto foi removido da entrada e substituído por um botão touch discreto de 32 × 32 mm, acabamento próximo à madeira escura, 2 mm de projeção aparente, na lateral interna do nicho a 94 cm do piso e 7 cm da abertura frontal. Próximo ao celular e à tomada, acessível pela cama; mesmo circuito da cabeceira em L e fita do nicho. E/clique ou duplo toque alterna a iluminação; sem dimmer nesta versão. Os quatro interruptores da entrada (sala, TV, cozinha, escritório) permanecem independentes. Sensor representado visualmente, não especificação elétrica executiva.

## Cortina dupla wave — linho e blackout

Trilho duplo de 180 cm, com avanço nominal de 20 cm para cada lado da janela de 140 cm. Cortineiro branco discreto junto ao teto, tecido a 2 cm do piso, altura modelada de 252 cm, cores linho #E7DFD3 e blackout #B4A494. Duas folhas por camada, abertura central e 21 estágios de recolhimento. Controle por clique/E ou duplo toque diretamente no tecido ou nos dois pequenos comandos à direita da janela (superior: linho; inferior: blackout). Inicialização em modo privacidade (linho fechado, blackout aberto). O tecido de linho simula translucidez por transparência pontilhada e cada camada atenua a luz natural progressivamente em WebGL e software, sem desligar os LEDs. Efeito visual aproximado, não simulação luminotécnica ou de tecido físico. Demais dimensões e mobiliário preservados.

## Janela interativa e vista externa

A abertura original de 140 × 150 cm e peitoril de 70 cm foram mantidos. Esquadria escura com duas folhas de vidro transparente, uma fixa e outra que desliza 64,6 cm sobre a primeira, deixando cerca de metade da abertura livre. E/clique/duplo toque em qualquer folha ou no caixilho abre/fecha a janela, com animação; recolha as cortinas para acessar a janela. Novo ponto de visita Janela. Vidro com composição alfa em WebGL e renderização alternativa por software; cenário urbano procedural, com céu, edifícios em profundidade e mudança dia/noite. Não representa a vista real da unidade nem confirma o tipo de esquadria entregue. A navegação continua limitada ao interior do imóvel. Cortinas e demais móveis mantidos.

## Setup AOC / Galaxy Glass

Bancada de 67 × 55 cm, extensão e estrutura em #302A27, frente da cadeira retrátil #DDD3C7 e ripado escuro de 67 cm. Fitas lineares COB de 8 × 2 mm sob prateleiras do escritório, TV, cozinha e quarto, luz quente; spots de teto preservados como luminárias distintas. Monitor AOC 24G2E1 com corpo 539 × 322,1 × 47,2 mm e altura com base de 421 mm, base X estilizada, detalhes vermelho/preto. Gabinete Rise Mode Galaxy Glass M Mini RM-GA-GGMN-FW, 348 × 280 × 377 mm, vidro frontal e lateral semitransparente, componentes internos ilustrativos e dois fans brancos ilustrativos. PC e monitor independentes; monitor ligado sem PC mostra ausência de sinal. Teclado e mouse sem fio detalhados, mousepad grafite 56,5 × 22,5 cm. Mesa lateral do sofá removida incluindo suporte. Especificações: https://aoc.portaltpv.com.br/produto/24g2e1 e https://www.risemode.com/p/gabinete-galaxy-glass-m-mini-white. Modelos procedurais aproximados; quantidade e disposição de fans não confirmadas. Não altera medidas dos móveis ou do ambiente.

### Correção de orientação do setup

Vidro lateral do gabinete à esquerda de quem está sentado de frente para o monitor; frente transparente preservada. Chassi, componentes, fans e painel de acionamento espelhados em conjunto, com normais e winding corrigidos. Mouse à direita do teclado, scroll voltado para o monitor, teclado reposicionado no mesmo mousepad. Dimensões e controles independentes mantidos.

## Monitor fixo, assento funcional e touch do escritório

Monitor AOC sem base X, suporte fixo VESA 100 × 100 mm, borda inferior a 10 cm do tampo; cabos não aparentes no modelo. Altura de referência do personagem 183 cm, olhos a 172 cm em pé e 126 cm no assento de 44,8 cm. Puxe a cadeira, espere a abertura completa e interaja com a almofada (E/clique/duplo toque) para sentar. Transição de câmera de 550 ms, rotação livre sentado, deslocamento bloqueado. Para levantar use F, botão Levantar ou interaja novamente com o assento; retorno ao corredor livre do escritório. Selecione outro ponto de visita para sair da postura sentada. Interruptor LED do escritório transferido da entrada para o ripado a 105 cm do piso, face 32 × 32 mm, no mesmo acabamento do touch do quarto. PC e monitor independentes. Modelo conceitual de fixação, não projeto estrutural de instalação.

### Ajuste de altura do monitor

Centro do monitor a 123 cm do piso (3,15 cm acima do centro do vão entre tampo a 76,5 cm e face inferior da prateleira a 163,2 cm). Bordas inferior/superior a 106,895/139,105 cm; elevação de 20,395 cm em relação à posição anterior. Suporte VESA, carcaça, tela e indicadores deslocados em conjunto. Mira inicial sentada recalculada para o centro da tela, mantendo os olhos a 126 cm. Interruptor touch, gabinete, periféricos e mobiliário permanecem nas posições anteriores.

## Sala: sofá detalhado e TV elevada

Sofá de dois lugares com dimensões externas preservadas (180 × 108 × 105 cm), modelado na posição fechada, assento a 48 cm, costuras e vivo discretos, estofado preto e duas almofadas cinza-escuro. Quadro existente preservado, nenhuma prateleira adicional. Assentos independentes interativos (E/clique/duplo toque), olhos a 124 cm do piso, câmera alinhada à TV com rotação livre e caminhada bloqueada até levantar com F ou botão. Ponto de visita Sofá já posiciona no primeiro assento. Altura da TV: centro 138 cm, bordas 105,2 e 170,8 cm; elevação de 14 cm. Estimativa de postura para personagem de 183 cm, não medição individual. Não implementa extensão/reclinação do sofá nesta versão.

## Painel teca e acessórios da TV

Ripado #956F4E e fundo #76543B, prateleira superior existente 124 × 32 × 4 cm em #302A27 (sem prateleira adicional), mesmo nível do tampo anterior, fita COB preservada em 8 × 2 mm. Xbox Series S Robot White horizontal de 27,5 × 15,1 × 6,5 cm, botão Xbox à frente, grelha circular preta superior perfurada ilustrativamente, entradas e saídas de ar e portas. Dois controles brancos modelados individualmente no carregador duplo preto de 33 × 15,2 cm, dimensões estimadas; foto ilustrativa de paisagem em moldura escura de 18 × 22 cm. Foto à esquerda, Xbox ao centro, controles à direita de quem olha a TV. Console/controles decorativos, sem simulação de jogo/carga. Medidas oficiais: https://www.xbox.com/pt-br/consoles/xbox-series-s. Preservar ventilação livre na instalação real: https://support.xbox.com/pt-BR/help/hardware-network/console/position-ventilate-console.

## Carregador no escritório e navegação

Carregador duplo e os dois controles transferidos para a prateleira do gabinete, girados 90° para ocupar 15,2 cm da largura e 33 cm da profundidade. Gabinete deslocado 8,5 cm em direção ao sofá, mantendo o vidro, iluminação e controles existentes. A prateleira da TV mantém apenas o Xbox; porta-retrato de 18 × 22 cm fixado ao lado da TV no ripado, sem acrescentar móvel. Velocidade de caminhada 1,20 m/s (antes 0,88 m/s), diagonais normalizadas, colisões horizontais preservadas. Espaço no desktop ou botão Pular no celular: salto de 24 cm com gravidade 9,81 m/s², sem salto duplo, sem pular sentado e sem atravessar móveis/parede. Salto interrompido ao selecionar ponto de visita, pausar ou alternar maquete. Altura dos olhos no chão 172 cm.

## Galeria vertical ao lado da TV

Três molduras de 18 × 22 cm, espaçamento vertical de 5 cm, centros a 111, 138 e 165 cm, conjunto de 76 cm de altura (100 a 176 cm), alinhado ao centro da TV. Mesmo acabamento escuro e passe-partout claro do quadro anterior. Imagens de paisagens ilustrativas coordenadas, mantendo a foto anterior no meio. Nenhuma prateleira adicional; Xbox permanece sozinho no suporte superior.

## Cozinha funcional

Mantidos bancada de 136 × 61 cm, altura de 95,25 cm, posição da pia/cooktop/forno/geladeira e circulação. Teca #956F4E, marfim #DDD3C7, quartzo bege ilustrativo #E6DFD1, revestimento areia #D8CFC2 e LED COB com touch local. Cuba vazada com ralo e torneira acionável, tábua removível (intertravada com torneira), dois gavetões, lixeira deslizante, gaveta inferior do forno, quatro zonas elétricas ilustrativas independentes, forno com porta basculante e acionamento visual, refrigerador com duas portas e interior, quatro portas superiores independentes e armário da geladeira; escorredor e bandeja interna. Alimentos, água, aquecimento e iluminação dos eletrodomésticos são representações conceituais, sem simulação física real. Modelos e medidas dos eletrodomésticos e pontos hidráulicos/elétricos a confirmar antes de executar marcenaria.

## Cozinha: bancada auxiliar e armazenamento

Geladeira permanece na posição anterior, 9,5 cm da borda do cooktop no modelo; instalação térmica e folgas precisam ser confirmadas com os manuais dos eletrodomésticos. Cooktop: toda a superfície é selecionável em quatro quadrantes, com contorno correspondente. Sob a pia, armário de panelas com porta articulada e lixeira separada; substitui as duas gavetas estreitas. Tábua de 44 × 44 cm em suporte exclusivo no ripado abaixo da galeria, ou sobre a cuba; mantém intertravamento com torneira. Bancada auxiliar 60 × 48 cm, altura 76 cm, curso 40 cm, recolhida sob a cuba, com trilhos ilustrativos. Não abre enquanto armário/lixeira estão abertos, e vice-versa. Colisão horizontal corrigida no mapa ativo para bancada, porta do armário, lixeira, forno e geladeira. Marcenaria, sifão e capacidade dos trilhos são conceituais e devem ser validados antes da execução.

## Cozinha organizada: divisória, talheres e armários

Tábua 44 × 44 cm na face da divisória estreita entre sofá e cozinha (face local +Z, voltada à pia), não no ripado da TV. Suporte dedicado e interação sobre a cuba preservados. Gaveta de talheres de frente 64 × 10,6 cm, interior em U com faixa frontal rasa e bolsões laterais, curso 34 cm; contorna a cuba, permanece acima da bancada retrátil e possui intertravamento e colisão. Quatro armários superiores: 1 louças/copos, 2 alimentos secos, 3 mantimentos, 4 tigelas e recipientes. Cada armário, inclusive acima da geladeira, tem sua própria prateleira de 18 mm e dois níveis; limpeza separada, bandeja coletora, frascos fechados, panos, esponjas e sacos de lixo. Conteúdo ilustrativo e compatibilização de marcenaria/sifão a validar na instalação real.

## Cozinha Japandi — proposta redesenhada

Bancada 136 × 61 cm, sequência da sala à entrada: 8 cm apoio + 30 cm indução (52 cm de profundidade) + 50 cm preparo permanente + 40 cm zona de pia (cuba compacta 34 × 39 cm) + 8 cm apoio. Geladeira preservada. Forno multifuncional ilustrativo de 59,5 × 46,5 cm de frente, módulo 60 cm, com modo Air Fryer e cesto interno; não há Air Fryer separada. Depurador recirculante de 60 cm com luz acionável, armários até o teto, nicho iluminado, dois gavetões de panelas, lixeira, gaveta convencional de talheres e tampo auxiliar 48 × 48 cm com curso 40 cm sob preparo. Tábua transferida para a parede junto à pia, longe da indução. Limpeza continua acima da geladeira. Cooktop e forno interativos e colisões atualizadas. Dimensões e afastamentos são estudo conceitual, não projeto executivo; validar manuais, nicho de 60 cm de profundidade, ventilação, proteção do painel lateral, circuitos elétricos, hidráulica e trilhos antes da execução. Referências: https://cuida.electrolux.com.br/produtos/IC30 e https://www.brastemp.com.br/forno-de-embutir-eletrico-brastemp-47-litros-cinza-com-air-fryer-pro---box47ar/p .

## Cozinha sem forno — armazenamento ampliado

O forno e o painel central foram removidos. Módulo seco de 88 cm nominais, três frentes de 84 cm, caixa de 49 cm de profundidade e largura interna aproximada de 79 cm: talheres (11 cm), frigideiras/tampas (18 cm) e panelas (31,6 cm de frente). O gavetão inferior contém panela de 30 cm de diâmetro e outra de 24 cm. Lixeira sob pia ampliada. Mantidos 50 cm de preparo, bancada retrátil, indução, depurador, geladeira e demais ambientes. Air Fryer compacta genérica de aproximadamente 28 × 34 × 30 cm (sem puxador), nicho para guardar desligada, interação para transferir ao tampo, ligar/desligar e abrir/fechar cesto com intertravamentos. Solução conceitual: verificar peso e altura de retirada, folgas térmicas, superfície resistente ao calor, elétrica e manual do modelo real; usar a extensão apenas para preparo, não para o aparelho sem validar a carga.

## Cozinha — bancada integral e acabamento da pia

Tampo auxiliar de 84 × 48 cm (40 cm de curso), alinhado à gaveta de talheres, com três trilhos ilustrativos, intertravamentos e colisão/mini-mapa atualizados. Área extra exposta de 0,336 m²; antes 0,192 m² (+75%). Módulo molhado fechado por frente de lixeira ampliada (45,6 × 38 cm), fascia superior de manutenção até o fundo do tampo, arremates e juntas recuadas; encanamento acessível na execução por painel removível. Proteção lavável de 61 × 60 cm, espessura 12 mm, entre pia e geladeira, sem invadir a folga existente ou o corredor; acabamento quartzoso ilustrativo. Tábua deslocada 2,5 cm para não encostar na proteção. Confirmar ventilação da geladeira, fixação, vedação, resistência à umidade e carga dos trilhos antes de fabricar. Não representa projeto executivo.

## Divisória da cozinha até o teto

O painel de proteção entre pia e geladeira agora vai do tampo (95,25 cm) ao teto (260 cm), com 164,75 cm de altura, 61 cm de profundidade e 12 mm de espessura nominal. Mantidos acabamento quartzoso ilustrativo, posição, projeção no piso e folgas existentes. Painel opaco, contínuo, sem nichos. Na execução real, validar material resistente à umidade, estabilidade, fixação superior e ventilação exigida pelo fabricante da geladeira.

## Banheiro Japandi

Planta nominal 183 × 173 cm; porta na parede de 173 cm (60 × 210 cm); forro a 230 cm. Box no recorte de 74 × 96 cm entre os dutos; janela fosca de 60 × 60 cm, peitoril 160 cm, voltada ao duto inferior. Posição exata da porta e profundidade do duto inferior estimadas pela proporção da planta. Porta de enrolar vertical, três folhas telescópicas, vaso compacto, bancada suspensa de 98 × 36 cm, cesto basculante ventilado (~45 L de volume geométrico bruto), gaveta de higiene, armário espelhado, armário de toalhas, metais escuros, ralo linear e quatro circuitos de iluminação. Espelho ilustrativo sem reflexão física. Validar medidas acabadas, mecanismos, hidráulica, impermeabilização, ventilação, elétrica, segurança e manutenção antes da execução real; não perfurar dutos.

## Banheiro — revisão de privacidade e acabamento

Porta de correr sobreposta à face interna da parede, sem corte estrutural, folha 63,8 cm e curso 66 cm. Invertidos bancada e vaso: bancada de 90 × 36 cm (reduzida de 98 cm para folga da porta), cesto basculante mantido (largura reduzida proporcionalmente, volume bruto estimado 41 L), vaso monobloco de cerâmica com bacia vazada, assento fino, descarga dupla, lixeira e escova em preto fosco. Brise técnico fixo vazado 60 × 60 cm, sem vidro, representação conceitual; não se confirma exaustor mecânico nem a especificação da construtora. Revestimento do box em plano único afastado da parede, shafts ajustados, ruído procedural removido nas superfícies minerais do banheiro, alta precisão quando suportada. LEDs quentes integrados às bordas e à parte inferior do armário espelhado, bancada e prateleira do box; interruptores fora da área molhada. Atualizadas colisões, interações e mini-mapa. Verificar medidas e ferragens, abertura de emergência, ventilação, impermeabilização, hidráulica e elétrica antes de executar.

## Correção de granulação e superfícies coincidentes — banheiro

Correção de renderização sem alterar layout. Precisão de varyings idêntica entre shaders, conforme suporte de highp no fragment shader; remove ruído procedural de alta frequência nas superfícies do banheiro (madeira com variação suave de baixa frequência). Plano próximo de 7,5 cm e distante de 25 m; software com profundidade Float64 e desempate determinístico. Piso sem volumes sobrepostos aos dutos, painéis de marcenaria unidos sem faces exteriores coincidentes, folhas e guias do box com folgas, descarte de faces traseiras nos sólidos arquitetônicos selecionados. Validação automatizada de geometria, interações e compatibilidade de shaders em ambiente simulado; conferência visual real ainda necessária.

## Banheiro — marcenaria da bancada V4

Mantido o envelope de 90 × 36 cm. Gabinete de pia de aproximadamente 56 cm, duas portas independentes, prateleira ampla e espaço para sifão; torre lateral de aproximadamente 34 cm até o forro de 230 cm, com armário alto, três prateleiras e cesto basculante inferior preservado (reduzido para cerca de 32 L de volume geométrico bruto). Espelho fixo rente à parede, sem armário atrás, aproximadamente 55 × 95 cm; acabamento ilustrativo, sem reflexo físico. Armário superior com duas portas e prateleira, LEDs integrados na parte inferior e sob o gabinete. Escovas, copo, sabonete líquido e bandeja sobre o tampo. Todas as demais áreas e correções de renderização preservadas. Validar medidas, ferragens, capacidade do cesto e hidráulica antes de fabricação.

## Banheiro — torre compacta V5

Torre lateral com profundidade nominal reduzida de 36 para 26 cm, recuo de 10 cm na entrada; puxador e frente acompanham o recuo. Mantida bancada da pia de 56 × 36 cm, espelho fixo e armários acima do espelho e do vaso. Cesto basculante alto: envelope interno aproximado de 29 × 22 × 79 cm (cerca de 50 L geométricos, capacidade comercial não confirmada), abertura de 0,34 rad para limitar projeção. Armário superior da torre agora com cerca de 117 cm de altura e duas prateleiras internas, até o forro. Colisões, mini-mapa e LED inferior ajustados. Validar ferragens, resistência e retirada do cesto alto, volume útil e folgas na execução real.

## Banheiro — vaso suspenso V6

Bacia suspensa compacta de aproximadamente 36 × 48 cm, com assento a cerca de 44 cm acima do piso acabado e vão livre inferior de cerca de 18 cm. Descarga de parede interativa, painel técnico ilustrativo de 15 cm de profundidade com tampo amadeirado. Lixeira quadrada de cantos arredondados, pedal e porta-escova combinando em grafite fosco, agrupados à esquerda do vaso. Armário superior de 92 cm de largura e 20 cm de profundidade de caixa, até o forro, duas portas articuladas, prateleira e folga para a porta de correr. Mantidos o cesto integrado de aproximadamente 50 L e a torre rasa V5. Suportes de toalha existentes preservados; sem aquecedor elétrico nesta revisão. Mini-mapa, colisões e animações revisados. O painel e a fixação são apenas conceituais: verificar espessura real do sistema, estrutura, prumadas, saída sanitária e manutenção com construtora, profissional habilitado e fabricante antes da execução.

## Banheiro — tampa interativa V7

Tampa sólida de cantos arredondados independente do assento, fechada por padrão. Abra e feche apontando para ela e usando E/clique no desktop ou dois toques no celular. Animação de articulação de 0° a 90°, com fechamento mais lento, e seleção pela geometria da tampa em cada posição. A descarga de parede permanece como interação separada. Layout e circulação da V6 preservados.


## Banheiro — porta de correr com puxador V8

Removidos os acionadores fixos da parede. A própria folha e os puxadores embutidos de ambos os lados acionam a abertura e o fechamento com E/clique ou duplo toque no celular. Curso de 56,5 cm para manter o puxador acessível mesmo com a porta aberta; a passagem livre no modelo fica ligeiramente menor (cerca de 53 cm entre batente e folha). Colisões e minimapa acompanham o novo curso. A geometria do banheiro e as demais interações foram preservadas.


## Banheiro — box de duas folhas V9

Box de 74 × 96 cm preservado, com duas folhas de vidro, uma fixa no trilho interno e outra deslizante no externo (curso de 43,5 cm). O vão livre fica em aproximadamente 44 cm no modelo, menor que no box telescópico anterior. A folha móvel é acionada diretamente por E/clique ou duplo toque; a folha fixa não aciona a porta. Puxador vertical no lado molhado e barra preta externa de 29 cm para toalha, integrados à malha móvel. Chuveiro quadrado preto fosco de 22 × 22 cm, com espalhador e jatos em grade. Organizador de canto em L (34 × 34 cm em planta, duas abas com profundidade de 12–13 cm), base drenante e grade de retenção de ~4 cm. LEDs, colisões e minimapa ajustados; ganchos fixos antigos removidos. Projeto conceitual: confirmar a ergonomia da passagem, ferragens, vidro, carga admissível do toalheiro e fixações com fabricante/profissional antes da execução. Prateleira ilustrativa baseada na descrição solicitada.


## Banheiro — dois organizadores em L V10

Dois organizadores iguais de canto (34 × 34 cm em planta), com bases drenantes, grades de retenção de aproximadamente 4 cm e frascos ilustrativos independentes. Bases a 1,20 m e 1,55 m, com distância vertical de 35 cm para acomodar os produtos do casal. Mantidos o LED sob a prateleira inferior, o chuveiro, a porta de duas folhas e o toalheiro. A segunda prateleira ocupa a mesma projeção horizontal, sem ampliar a área de colisão. Fixações conceituais; confirmar a instalação no revestimento e a compatibilidade com a parede antes da execução.


## Banheiro — conjunto têxtil azul V11

Três peças em azul #2c82b5 com detalhes brancos #ffffff: tapete de contorno em U do vaso (54 × 58 cm), tapete retangular arredondado diante da pia e do espelho (56 × 38 cm) e capa têxtil ajustada à tampa do vaso. A capa pertence ao mesmo grupo animado da tampa, acompanhando a abertura e fechamento e preservando a seleção interativa; os tapetes finos não alteram as colisões ou o layout do box. Medidas ilustrativas; na execução, escolher tapetes antiderrapantes e laváveis.


## Cozinha — alinhamento e cuba com escorredor integrado V12

Mantidos balcão de 136 × 61 cm, geladeira e divisória integral. Quatro armários aéreos alinhados no plano frontal (profundidade de 40 cm), base a 1,77 m e topo a 2,60 m; armário sobre geladeira preservado como módulo independente pela altura do eletrodoméstico. Antigo nicho removido e conteúdo redistribuído. Air Fryer de 28 × 34 cm permanece visível sobre o tampo na área seca; painel e cesto interativos, sem ação de guardar. Cuba de 34 × 39 cm deslocada 10 cm em direção ao cooktop, com ala estampada em inox de 34 × 16 cm integrada, nervuras e inclinação ilustrativa para a cuba e escorredor compacto para pratos. Lado da geladeira preservado. Divisória interna inferior deslocada para acompanhar a cuba; gavetões, gaveta de talheres e extensão retrátil passam de 84 para 74 cm de frente, mantendo curso de 40 cm. LED, colisões e minimapa atualizados. A área seca permanente fica reduzida (cerca de 40,5 cm entre cooktop e cuba antes de descontar a Air Fryer); usar a bancada auxiliar para preparo. Layout e acionamentos são conceituais: validar dimensões, instalação, ventilação, distâncias a água/calor e manual dos eletrodomésticos antes de utilizar; a proximidade no modelo não garante compatibilidade real. Não representa projeto executivo.


## Cozinha — simulação de micro-ondas V13

Nicho aberto acima da geladeira no lugar do armário de limpeza anterior (itens removidos desta área; nova localização a definir). Micro-ondas compacto ilustrativo da classe de 20 L, preto, envelope nominal de 45 × 35 × 26 cm (largura × profundidade × altura), em prateleira independente a 2,01 m do piso, sem apoiar na geladeira; folga vertical ilustrativa de cerca de 12 cm entre geladeira e prateleira. Nicho com frente aberta e espaço livre lateral, superior e traseiro; porta articulada de 90°, interior, prato e painel interativos, indicação visual de funcionamento e bloqueio de acionamento com a porta aberta. Mantidos bancada, armários aéreos sobre a pia e layout V12. A altura é um estudo visual e pode ser desconfortável para retirar alimentos quentes; confirmar ergonomia, modelo, folgas dos dois eletrodomésticos, estrutura/fixação da prateleira e instalação elétrica antes de qualquer execução. Não representa instalação real aprovada nem simulação de aquecimento físico.


## Cozinha — nicho dedicado à Air Fryer V14

O armário aéreo que continha o organizador de louças interno passa a ter um nicho aberto na parte inferior, com base a 1,788 m do piso, largura interna aproximada de 37,4 cm e profundidade interna de 38,2 cm. O organizador de pratos permanece na parte superior fechada do mesmo armário; as canecas foram para a prateleira inferior livre do armário vizinho. Mantidos o escorredor integrado à pia, a bancada retrátil, o micro-ondas V13 e o alinhamento dos módulos. Air Fryer guardada à vista e desligada no nicho; selecionar o aparelho para transferi-lo à área seca da bancada, onde continuam disponíveis o painel e o cesto interativos; selecionar o corpo para guardar, com o cesto fechado e aparelho desligado. A posição no nicho é somente para armazenamento, sem simulação de funcionamento. A altura, folgas, peso, ventilação e alimentação elétrica devem ser avaliados para o modelo real; esta mudança é conceitual, não uma autorização de instalação ou uso em marcenaria.


## Cozinha — utensílios e cooktop interativos V15

Os dois gavetões contêm duas frigideiras e duas panelas com geometria vazada. A seleção do utensílio com o gavetão totalmente aberto o transfere para a primeira zona disponível do cooktop; cada zona aceita um utensílio de cada vez. As panelas têm tampas removíveis/recolocáveis por interação. Os dois controles frontais de indução permanecem acessíveis com as zonas ocupadas; a indicação luminosa mostra o acionamento fictício, bloqueado quando a zona está vazia. Para guardar o utensílio, desligar a zona, abrir o gavetão correspondente e selecionar o corpo do utensílio. Minimap atualizado. Diâmetros externos ilustrativos reduzidos para aproximadamente 20–23 cm, permitindo ocupar as duas zonas sem sobreposição dos corpos. A simulação não calcula temperatura, calor residual, cozimento ou compatibilidade real com indução; confirmar medidas e instruções do fabricante para uso real. Mantidos nichos V14, bancada e pia.


## Sala — largura da prateleira superior da TV V16

Prateleira superior centralizada na TV reduzida de 124 cm para 115 cm, com profundidade original de 32 cm e altura preservada. Antes, a extremidade próxima à passagem ultrapassava a divisória de sala/quarto em 3,5 cm; agora permanece 1 cm para dentro da parede no modelo. LED inferior reduzido proporcionalmente para 109 cm, preservando o recuo de 3 cm de cada extremidade. TV, Xbox, quadros, circulação e demais móveis inalterados. Medidas do simulador, não cotas executivas.


## Sala — LED junto ao ripado e Xbox à frente V17

LED de 109 cm deslocado 7,2 cm em direção ao painel ripado, com face posterior alinhada à face das ripas e à borda traseira da prateleira (sem vão nominal). Xbox Series S deslocado 5,5 cm para a frente, mantendo orientação, dimensões e centralização lateral. Frente do gabinete fica aproximadamente 1,15 cm antes da borda, com pés e detalhes inteiramente apoiados no modelo. Prateleira de 115 × 32 cm da V16 e demais objetos preservados. Posição ilustrativa; confirmar estabilidade, ventilação e gerenciamento dos cabos na execução real.


## Modo vida no studio V18 — personagem, inventário e minigame

Personagem original em estilo blocado (não reproduz personagem de jogo existente), braço/antebraço em primeira pessoa e corpo/pernas/calçados visíveis ao olhar para baixo; apoio com as duas mãos para os controles. Hotbar de seis espaços mais mão livre (0–6, ou toque nos espaços). Utensílios e os dois controles existentes passam a manter uma única localização: gavetão/base de carregamento, inventário ou superfície compatível. Selecione um utensílio no gavetão aberto, selecione a mão no inventário e interaja com uma zona livre do cooktop, bancada seca, bancada auxiliar aberta ou o gavetão correspondente. As posições são pontos de apoio definidos, não física livre; não há duplicação, a zona ligada bloqueia retirada e a bancada auxiliar ocupada não pode ser recolhida. A Air Fryer não divide a mesma área seca com utensílio. Tampas continuam interativas quando apoiadas. Devolva o controle na base. Ligue TV e Xbox separadamente, sente-se no sofá, selecione o controle e pressione G ou Jogar. Cometa é um minigame arcade original na superfície da TV: A/D ou setas, ou botões móveis; capture estrelas e evite meteoros. G sai ou reinicia após fim de jogo. Inventário e jogo são estados em memória da sessão, sem persistência entre recarregamentos, sem física térmica ou conexão a um Xbox real. Avatar renderizado em camada de primeira pessoa em ambos os renderizadores do tour; não altera a geometria da planta. 


## Studio habitável — roupas, companheira, cachorro e objetos V19

Roupeiro preserva os dois trilhos e envelope de 97,5 × 50 cm; quatro camisetas em cabides, três calças e dois pares de calçados selecionáveis, com peça vestida removida da prateleira/cabide até a próxima troca. As mangas, pernas e sapatos em primeira pessoa mudam com a combinação. Duas portas com superfícies de espelho de 43,5 × 246 cm acompanhando a abertura e fechamento; reflexão planar do ambiente e do avatar (1,83 m), usando um plano médio compartilhado, aproximação de 2,3 cm de diferença entre trilhos. Reflexão WebGL em textura de baixa resolução e alternativa por rasterização 2D. Ativada quando próxima do roupeiro e olhando na direção do espelho. Não é renderização óptica fisicamente exata.

Personagem secundária original com altura nominal de 1,62 m e visual ilustrativo, sem inferir a aparência real. Rotina por pontos de passagem: quarto, escritório, sala e cozinha, com pausas e gestos; aproximação do jogador interrompe o passo para liberar circulação. Interação de conversa. Dachshund percorre pontos no quarto, pausa para explorar, reage a carinho e brinquedo. Rotinas são loops simples, não IA de planejamento livre.

Doze objetos adicionais: prato, caneca, colher, suco, shampoo de cada prateleira, escova de dentes, sabonete, controle remoto, caderno, bola e toalha. Use E/clique/duplo toque para pegar, selecione no inventário e use U ou botão Usar no ambiente correspondente; devolva com R perto do lugar original com o compartimento aberto. Caneca e suco também podem ocupar a bancada seca, sem compartilhar o ponto com outros utensílios. Teclado/mouse, lixeira, escova sanitária, quadros e descanso têm ações contextuais. As ações de higiene, bebida, leitura e descanso são feedback de simulação; não há consumo físico ou necessidades corporais persistentes. Preservadas as interações anteriores. A implementação cobre objetos significativos, não torna paredes e cada componente decorativo um item coletável. Estados em memória da sessão.
