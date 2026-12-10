# SESI Voleibol Bauru (Vite + React + Tailwind + Three.js)

## Rodar no VS Code
1. Abra a pasta no VS Code e o terminal integrado (Ctrl+`).
2. `npm install`
3. `npm run dev` e abra o endereço mostrado (normalmente http://localhost:5173).
Build de produção: `npm run build`; para servir o build e a API de jogos, use `npm start`.

## Atualização dos jogos
A tabela busca os jogos e resultados oficiais da Superliga masculina no site da CBV sempre que a página é aberta e verifica novamente a cada 24 horas enquanto ela permanece aberta. Perto do horário de uma partida, verifica a cada minuto; durante o jogo, atualiza o placar ao vivo a cada 15 segundos. O banner aparece automaticamente durante jogos ao vivo e pode ser fechado. O scout mostra apenas a partida encerrada mais recente, com estatísticas e relatório oficial da CBV. Se uma consulta falhar, tenta novamente em um minuto. O resultado fica em cache no navegador; se a CBV estiver indisponível, a tabela mantém os dados salvos e informa a falha.

Como o site da CBV não permite leitura direta pelo navegador, a consulta passa pelo endpoint `/api/matches`. Em produção, publique o projeto em um ambiente Node.js que execute `npm start`; hospedagens exclusivamente estáticas não oferecem esse endpoint.

## Equipe feminina
A página `/feminino` exibe o elenco, as estatísticas das atletas, a classificação e os três próximos jogos do SESI Vôlei Bauru na Superliga Feminina, consultados na CBV. O elenco é atualizado pelo endpoint `/api/womens-team`; a tabela de jogos pelo `/api/womens-matches` sempre que a página é aberta e diariamente enquanto ela permanece aberta. Se uma consulta falhar, a página tenta novamente em uma hora. Os dados ficam em cache no servidor por uma hora e os jogos também são mantidos no navegador para consulta se a CBV estiver indisponível. Jogos em casa têm um link para reserva de ingressos no portal do SESI.

Para criar do zero em vez de usar esta pasta: `npm create vite@latest sesi-voleibol -- --template react`,
depois `npm i three` e `npm i -D tailwindcss@3.4.17 postcss autoprefixer` e copie `src/`, `tailwind.config.js`, `postcss.config.js`.

## Extensões úteis
Tailwind CSS IntelliSense, ES7+ React/Redux/React-Native snippets, ESLint, Prettier.

## Conteúdo
Edite `src/data.js`: elenco e unidades são exemplos. Os jogos da Superliga são atualizados a partir da tabela oficial da CBV.
