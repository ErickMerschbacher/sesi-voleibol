# SESI Voleibol Bauru (Vite + React + Tailwind + Three.js)

## Rodar no VS Code
1. Abra a pasta no VS Code e o terminal integrado (Ctrl+`).
2. `npm install`
3. `npm run dev` e abra o endereço mostrado (normalmente http://localhost:5173).
Build de produção: `npm run build`; para servir o build e a API de jogos, use `npm start`.

## Atualização dos jogos
A tabela busca os jogos e resultados oficiais da Superliga masculina no site da CBV quando o site é aberto e os dados salvos têm mais de 24 horas. O resultado fica em cache no navegador; se a CBV estiver indisponível, a tabela mantém os dados salvos e informa a falha.

Como o site da CBV não permite leitura direta pelo navegador, a consulta passa pelo endpoint `/api/matches`. Em produção, publique o projeto em um ambiente Node.js que execute `npm start`; hospedagens exclusivamente estáticas não oferecem esse endpoint.

Para criar do zero em vez de usar esta pasta: `npm create vite@latest sesi-voleibol -- --template react`,
depois `npm i three` e `npm i -D tailwindcss@3.4.17 postcss autoprefixer` e copie `src/`, `tailwind.config.js`, `postcss.config.js`.

## Extensões úteis
Tailwind CSS IntelliSense, ES7+ React/Redux/React-Native snippets, ESLint, Prettier.

## Conteúdo
Edite `src/data.js`: elenco e unidades são exemplos. Os jogos da Superliga são atualizados a partir da tabela oficial da CBV.
