# Arena dos Quatro Elementos
Arena de combate multiplayer (Three.js + Node.js/Socket.io) para PC e celular, estilo Budokai: lock-on automático, voo (nível 5), vanish, esquiva, combos, feixes e agarrão com cutscene.

**Modos:** Treino, História (5 capítulos com cutscenes), Jogador vs CPU, PvP 1v1, 2v2, Todos contra Todos (até 8), Ondas, Chefe e Raid. PvE pode ser solo ou em party (código de 4 letras).
**Progressão:** nível infinito (global, salvo no navegador); cada nível aumenta vida, dano, defesa, velocidade e mana. PvP/2v2/FFA usam nível fixo 5 para ficar justo. Inimigos e chefes escalam com o nível do grupo.

## Rodar local
`npm install` → `npm start` → http://localhost:3000 (celular na mesma rede: http://IP-DO-PC:3000)

## Deploy no Render (plano gratuito)
Web Service ligado ao repositório · Build: `npm install` · Start: `npm start`

## Controles
PC: WASD · Espaço pular/subir · C descer · F ou Espaço 2x voar · Shift correr · T mira automática · Y trocar alvo · X carregar aura · G defender · B esquiva · clique esq. golpe/ki · Q E R habilidades · Z feixe · V agarrão · clique dir. vanish · Tab placar
Celular: joystick · arrastar a tela · botões na tela · ícones da hotbar = habilidades

## Assets
- Ícones: `python3 tools/make_icons.py public/assets/icons` (procedurais). Para arte do Higgsfield, use `tools/icon-prompts.txt` e sobrescreva os `.webp` (256x256).
- Modelos 3D opcionais: coloque `kael.glb`, `mira.glb`, `gorok.glb`, `zephyr.glb` em `public/assets/models/` e eles substituem o corpo procedural.
