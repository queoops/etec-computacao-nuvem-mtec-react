# Consulta CEP

Projeto React e Vite para Computação em Nuvem da ETEC.

1. Copie .env.example para .env.local se quiser definir a URL-base localmente.
2. Rode npm install e npm run dev.
3. Consulte 01001-000 para abrir /cep/01001000 ou 99999-999 para verificar CEP inexistente.

No Render: Static Site, nome etec-computacao-nuvem-mtec-react, Build Command npm install && npm run build, Publish Directory dist. Em Environment, adicione VITE_API_URL=https://viacep.com.br/ws. Em Redirects/Rewrites, adicione Rewrite de /* para /index.html. Após publicar, abra /cep/01001000 e recarregue.
