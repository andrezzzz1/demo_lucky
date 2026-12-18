const WA_NUMBER = "51999999999"; // Cambia por tu número en formato internacional sin '+'

const NICHES = {
  perfumeria: {
    label: "Perfumería / Retail",
    item: "Decant 10ml + Envío Lima",
    ticket: 145,
    leads: 180,
    convRate: 0.05,
    kpi: "5.0%"
  },
  clinica: {
    label: "Clínica / Servicios",
    item: "Evaluación + Limpieza Dental",
    ticket: 190,
    leads: 120,
    convRate: 0.075,
    kpi: "7.5%"
  },
  b2b: {
    label: "Catálogo B2B",
    item: "Lote 50 unidades + Factura",
    ticket: 1250,
    leads: 45,
    convRate: 0.09,
    kpi: "9.0%"
  }
};

let currentNiche = "perfumeria";
let eventCount = 0;

const simItem = document.getElementById("simItem");
const simTicket = document.getElementById("simTicket");
const simLeads = document.getElementById("simLeads");
const simOrders = document.getElementById("simOrders");
const simRevenue = document.getElementById("simRevenue");
const simWaLink = document.getElementById("simWaLink");
const heroConv = document.getElementById("heroConv");
const eventLog = document.getElementById("eventLog");
const statusCounter = document.getElementById("statusCounter");

window.dataLayer = window.dataLayer || [];

function trackEvent(eventName, payload = {}) {
  eventCount += 1;
  const entry = { event: eventName, niche: currentNiche, ...payload };
  window.dataLayer.push(entry);
  statusCounter.textContent = `Eventos disparados: ${eventCount}`;

  const time = new Date().toLocaleTimeString("es-PE", { hour12: false });
  const line = `[${time}] ${eventName} -> ${JSON.stringify(payload)}`;
  eventLog.textContent = `${line}\n${eventLog.textContent}`.slice(0, 2400);
}

function updateSimulator() {
  const niche = NICHES[currentNiche];
  const ticket = Math.max(1, Number(simTicket.value) || niche.ticket);
  const leads = Math.max(1, Number(simLeads.value) || niche.leads);
  const orders = Math.max(1, Math.round(leads * niche.convRate));
  const revenue = orders * ticket;

  simOrders.textContent = `${orders} pedidos/mes`;
  simRevenue.textContent = `S/ ${revenue.toLocaleString("es-PE")}`;
  heroConv.textContent = niche.kpi;

  const msg = encodeURIComponent(
    `Hola, vi la demo de plataforma de conversión (${niche.label}). Me interesa cotizar para "${simItem.value}" (ticket aprox. S/ ${ticket}).`
  );
  simWaLink.href = `https://wa.me/${WA_NUMBER}?text=${msg}`;
}

document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");
    currentNiche = btn.dataset.niche;

    const data = NICHES[currentNiche];
    simItem.value = data.item;
    simTicket.value = data.ticket;
    simLeads.value = data.leads;

    updateSimulator();
    trackEvent("view_offer", { item: data.item, ticket: data.ticket });
  });
});

[simItem, simTicket, simLeads].forEach((input) => {
  input.addEventListener("input", updateSimulator);
});

document.getElementById("simTriggerBtn").addEventListener("click", () => {
  updateSimulator();
  trackEvent("checkout_intent", {
    item: simItem.value,
    ticket: Number(simTicket.value)
  });
});

simWaLink.addEventListener("click", () => {
  trackEvent("click_whatsapp", { source: "simulator", item: simItem.value });
});

document.querySelectorAll("[data-track]").forEach((el) => {
  el.addEventListener("click", () => trackEvent(el.dataset.track));
});

document.getElementById("clearLogBtn").addEventListener("click", () => {
  eventLog.textContent = "[log limpio]";
});

document.getElementById("diagForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const negocio = document.getElementById("negocioInput").value.trim();
  const canal = document.getElementById("canalInput").value;
  const meta = document.getElementById("metaInput").value.trim();

  trackEvent("lead_diagnostic_submit", { negocio, canal });

  const text = encodeURIComponent(
    `Hola, quiero un diagnóstico de conversión para ${negocio}. Estado actual: ${canal}. Meta: ${meta}.`
  );
  window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank", "noopener");
});

updateSimulator();