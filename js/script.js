"use strict";

const form = document.getElementById("form-busca");
const inputCidade = document.getElementById("cidade");
const botaoBuscar = document.getElementById("botao-buscar");
const statusEl = document.getElementById("status");
const resultadoEl = document.getElementById("resultado");

// Códigos de condição do tempo da Open-Meteo (padrão WMO) traduzidos.
const CONDICOES = new Map([
  [0, ["Céu limpo", "☀️"]],
  [1, ["Predominantemente limpo", "🌤️"]],
  [2, ["Parcialmente nublado", "⛅"]],
  [3, ["Nublado", "☁️"]],
  [45, ["Nevoeiro", "🌫️"]],
  [48, ["Nevoeiro com geada", "🌫️"]],
  [51, ["Garoa leve", "🌦️"]],
  [53, ["Garoa moderada", "🌦️"]],
  [55, ["Garoa intensa", "🌦️"]],
  [56, ["Garoa congelante leve", "🌧️"]],
  [57, ["Garoa congelante intensa", "🌧️"]],
  [61, ["Chuva leve", "🌧️"]],
  [63, ["Chuva moderada", "🌧️"]],
  [65, ["Chuva forte", "🌧️"]],
  [66, ["Chuva congelante leve", "🌧️"]],
  [67, ["Chuva congelante forte", "🌧️"]],
  [71, ["Neve leve", "🌨️"]],
  [73, ["Neve moderada", "🌨️"]],
  [75, ["Neve forte", "❄️"]],
  [77, ["Grãos de neve", "🌨️"]],
  [80, ["Pancadas de chuva leves", "🌦️"]],
  [81, ["Pancadas de chuva moderadas", "🌧️"]],
  [82, ["Pancadas de chuva violentas", "⛈️"]],
  [85, ["Pancadas de neve leves", "🌨️"]],
  [86, ["Pancadas de neve fortes", "❄️"]],
  [95, ["Tempestade", "⛈️"]],
  [96, ["Tempestade com granizo leve", "⛈️"]],
  [99, ["Tempestade com granizo forte", "⛈️"]],
]);

function descreverCondicao(codigo) {
  return CONDICOES.get(codigo) || ["Condição desconhecida", "🌡️"];
}

function definirStatus(mensagem, ehErro = false) {
  statusEl.textContent = mensagem;
  statusEl.classList.toggle("erro", ehErro);
}

async function buscarJson(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error(`A API respondeu com status ${resposta.status}.`);
  }
  return resposta.json();
}

async function buscarCidade(nome) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search" +
    `?name=${encodeURIComponent(nome)}&count=1&language=pt&format=json`;
  const dados = await buscarJson(url);
  return dados.results && dados.results[0] ? dados.results[0] : null;
}

async function buscarClima(latitude, longitude) {
  const parametros = new URLSearchParams({
    latitude,
    longitude,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "6",
  });
  return buscarJson(`https://api.open-meteo.com/v1/forecast?${parametros}`);
}

function formatarDia(dataIso) {
  // A data vem como "AAAA-MM-DD"; montar em horário local evita troca de dia.
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short" })
    .format(data)
    .replace(".", "");
}

function exibirResultado(cidade, clima) {
  const atual = clima.current;
  const [descricao, icone] = descreverCondicao(atual.weather_code);
  const local = [cidade.name, cidade.admin1, cidade.country]
    .filter(Boolean)
    .join(", ");

  document.getElementById("local").textContent = local;
  document.getElementById("condicao").textContent = `${icone} ${descricao}`;
  document.getElementById("temperatura").textContent = Math.round(atual.temperature_2m);
  document.getElementById("sensacao").textContent =
    `${Math.round(atual.apparent_temperature)} °C`;
  document.getElementById("umidade").textContent =
    `${Math.round(atual.relative_humidity_2m)}%`;
  document.getElementById("vento").textContent =
    `${Math.round(atual.wind_speed_10m)} km/h`;

  const listaPrevisao = document.getElementById("previsao");
  listaPrevisao.replaceChildren();

  // Pula o dia de hoje (índice 0) e mostra os 5 próximos.
  for (let i = 1; i < clima.daily.time.length; i += 1) {
    const [, iconeDia] = descreverCondicao(clima.daily.weather_code[i]);
    const item = document.createElement("li");

    const dia = document.createElement("span");
    dia.className = "dia";
    dia.textContent = formatarDia(clima.daily.time[i]);

    const iconeEl = document.createElement("span");
    iconeEl.className = "icone";
    iconeEl.textContent = iconeDia;
    iconeEl.setAttribute("aria-hidden", "true");

    const minmax = document.createElement("span");
    minmax.className = "minmax";
    const maxima = document.createElement("strong");
    maxima.textContent = `${Math.round(clima.daily.temperature_2m_max[i])}°`;
    minmax.append(
      maxima,
      document.createTextNode(
        ` / ${Math.round(clima.daily.temperature_2m_min[i])}°`
      )
    );

    item.append(dia, iconeEl, minmax);
    listaPrevisao.appendChild(item);
  }

  resultadoEl.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const nome = inputCidade.value.trim();
  if (!nome) return;

  botaoBuscar.disabled = true;
  botaoBuscar.textContent = "Buscando...";
  definirStatus(`Buscando o clima de "${nome}"...`);
  resultadoEl.hidden = true;

  try {
    const cidade = await buscarCidade(nome);
    if (!cidade) {
      definirStatus(
        `Não encontrei nenhuma cidade chamada "${nome}". Confira a grafia e tente de novo.`,
        true
      );
      return;
    }

    const clima = await buscarClima(cidade.latitude, cidade.longitude);
    exibirResultado(cidade, clima);
    definirStatus("");
  } catch (erro) {
    definirStatus(
      "Algo deu errado ao consultar o clima. Verifique sua conexão e tente novamente.",
      true
    );
  } finally {
    botaoBuscar.disabled = false;
    botaoBuscar.textContent = "Buscar";
  }
});
