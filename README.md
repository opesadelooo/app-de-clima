# App de Clima

Aplicação web que busca uma cidade pelo nome e exibe as condições atuais e a previsão dos próximos dias, usando as APIs gratuitas e sem chave da **[Open-Meteo](https://open-meteo.com/)**. Feita com **HTML, CSS e JavaScript puro**.

## Funcionalidades

- Busca de cidades pelo nome, em português
- Temperatura atual e descrição da condição do tempo (céu limpo, chuva, tempestade etc.)
- Sensação térmica, umidade do ar e velocidade do vento
- Previsão dos próximos 5 dias, com temperaturas mínima e máxima
- Estado de carregamento durante a busca
- Mensagens de erro claras quando a cidade não é encontrada ou a conexão falha

## Tecnologias

- HTML5 semântico
- CSS3 responsivo
- JavaScript com `fetch` e `async/await`
- APIs da Open-Meteo:
  - [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) — encontra as coordenadas da cidade
  - [Forecast API](https://open-meteo.com/en/docs) — retorna o clima atual e a previsão

Nenhuma chave de API é necessária.

## Como executar localmente

Clone o repositório e abra o arquivo `index.html` no navegador (é preciso estar conectado à internet para consultar as APIs):

```bash
git clone https://github.com/opesadelooo/app-de-clima.git
cd app-de-clima
```

Se preferir, sirva a pasta com um servidor local simples:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## Estrutura de pastas

```text
app-de-clima/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
├── LICENSE
└── README.md
```

## Próximos passos

- Sugerir cidades enquanto a pessoa digita (autocomplete)
- Botão para usar a localização atual do aparelho
- Alternar entre °C e °F

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
