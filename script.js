/**
 * Conversor de Moedas usando a Frankfurter API (https://api.frankfurter.dev)
 * - Não exige chave de API nem cadastro.
 * - Usa Intl.NumberFormat para respeitar símbolo e casas decimais de cada moeda
 *   (por exemplo, JPY sem casas decimais e BRL/USD com 2 casas).
 */
const API_BASE = "https://api.frankfurter.dev/v2";

const els = {
  form: document.getElementById("converter-form"),
  amountInput: document.getElementById("amount-input"),
  fromCurrency: document.getElementById("from-currency"),
  toCurrency: document.getElementById("to-currency"),
  swapBtn: document.getElementById("swap-btn"),
  convertBtn: document.getElementById("convert-btn"),
  refreshBtn: document.getElementById("refresh-btn"),
  loadingBox: document.getElementById("loading-box"),
  errorBox: document.getElementById("error-box"),
  errorTitle: document.getElementById("error-title"),
  errorDesc: document.getElementById("error-desc"),
  resultBox: document.getElementById("result-box"),
  sourceSummary: document.getElementById("source-summary"),
  convertedOutput: document.getElementById("converted-output"),
  unitRate: document.getElementById("unit-rate"),
  rateDate: document.getElementById("rate-date"),
  chips: document.querySelectorAll(".chip"),
};

function setState(state) {
  els.loadingBox.classList.toggle("hidden", state !== "loading");
  els.errorBox.classList.toggle("hidden", state !== "error");
  els.resultBox.classList.toggle("hidden", state !== "result");

  const busy = state === "loading";
  els.convertBtn.disabled = busy;
  els.refreshBtn.disabled = busy;
}

function showError(title, desc) {
  els.errorTitle.textContent = title;
  els.errorDesc.textContent = desc;
  setState("error");
}

function formatMoney(value, currencyCode) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currencyCode,
  }).format(value);
}

async function convertCurrency() {
  const amount = Number(els.amountInput.value);
  const from = els.fromCurrency.value;
  const to = els.toCurrency.value;

  if (!Number.isFinite(amount) || amount <= 0) {
    showError("Valor inválido", "Digite um valor maior que zero para converter.");
    return;
  }

  if (from === to) {
    els.sourceSummary.textContent = `${formatMoney(amount, from)} equivale a:`;
    els.convertedOutput.textContent = formatMoney(amount, to);
    els.unitRate.textContent = `1 ${from} = 1 ${to}`;
    els.rateDate.textContent = "Mesma moeda selecionada";
    setState("result");
    return;
  }

  setState("loading");

  const url = `${API_BASE}/rate/${encodeURIComponent(from.toLowerCase())}/${encodeURIComponent(to.toLowerCase())}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      let detail = "";
      try {
        const errJson = await response.json();
        detail = errJson.message || "";
      } catch (_) {}

      if (response.status === 422 || response.status === 404) {
        showError(
          `Par de moedas indisponível (${response.status})`,
          detail || `Não foi possível obter a cotação entre ${from} e ${to}.`
        );
        return;
      }

      if (response.status === 429) {
        showError(
          "Muitas requisições (429)",
          "Aguarde alguns segundos e tente novamente."
        );
        return;
      }

      showError(
        `Erro HTTP ${response.status}`,
        detail || "O serviço de cotações retornou uma resposta inesperada."
      );
      return;
    }

    const data = await response.json();
    const rate = Number(data.rate);
    const convertedValue = amount * rate;

    els.sourceSummary.textContent = `${formatMoney(amount, from)} =`;
    els.convertedOutput.textContent = formatMoney(convertedValue, to);
    els.unitRate.textContent = `Cotação: 1 ${from} = ${rate.toFixed(4)} ${to}`;
    els.rateDate.textContent = `Data de referência: ${data.date || "hoje"}`;

    setState("result");
  } catch (_) {
    showError(
      "Falha de conexão ou rede",
      "Verifique sua internet e tente novamente."
    );
  }
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  convertCurrency();
});

els.refreshBtn.addEventListener("click", convertCurrency);

els.swapBtn.addEventListener("click", () => {
  const temp = els.fromCurrency.value;
  els.fromCurrency.value = els.toCurrency.value;
  els.toCurrency.value = temp;
  convertCurrency();
});

els.chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    els.fromCurrency.value = chip.dataset.from;
    els.toCurrency.value = chip.dataset.to;
    convertCurrency();
  });
});

convertCurrency();
