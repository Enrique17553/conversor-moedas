# Conversor de Moedas — Frankfurter API

Um projeto bem diferente do dashboard de clima: um **Conversor de Moedas** em **HTML, CSS e JavaScript puro** usando a **Frankfurter API** (`https://api.frankfurter.dev/v2/rate/{from}/{to}`), que é gratuita, aberta e **não exige chave de API**.

## Funcionalidades

- Conversão entre moedas como `BRL`, `USD`, `EUR`, `GBP`, `JPY`, `CAD`, `AUD` e `CHF`.
- Botão para inverter moedas (`⇄`), atalhos rápidos e atualização manual da cotação.
- Formatação monetária automática com `Intl.NumberFormat` (respeitando símbolo e casas decimais de cada moeda, como `JPY` sem decimais).
- Tratamento de carregamento e erros (`404`/`422`, `429` e falha de rede).

## Como rodar e publicar no GitHub Pages

1. Extraia os arquivos (`index.html`, `style.css`, `script.js`, `.gitignore`, `README.md`) e abra `index.html` no navegador ou use um servidor local (ex.: *Live Server* no VS Code).
2. Envie os arquivos para um repositório no GitHub e ative o **GitHub Pages** em **Settings > Pages** (`Deploy from a branch`, pasta `/ (root)`).
