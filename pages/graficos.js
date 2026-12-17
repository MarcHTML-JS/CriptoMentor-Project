document.addEventListener("DOMContentLoaded", () => {
  try {
  const monedas = [
    { n: "Bitcoin", s: "BTC", p: 60100, c: -0.05, col: "#f7931a" },
    { n: "Ethereum", s: "ETH", p: 3300, c: 2.01, col: "#627eea" },
    { n: "Solana", s: "SOL", p: 165, c: 4.12, col: "#14f195" },
    { n: "Cardano", s: "ADA", p: 0.242, c: 5.98, col: "#3b82f6" },
    { n: "Ripple", s: "XRP", p: 1.48, c: 5.49, col: "#9aa0a6" },
    { n: "Dogecoin", s: "DOGE", p: 0.0954, c: 10.29, col: "#c3a133" },
    { n: "Binance Coin", s: "BNB", p: 610.5, c: 4.78, col: "#f3ba2f" },
    { n: "Avalanche", s: "AVAX", p: 28.4, c: -1.13, col: "#e84142" },
    { n: "Polkadot", s: "DOT", p: 7.2, c: 4.8, col: "#e6007a" },
    { n: "Litecoin", s: "LTC", p: 70.91, c: -1.44, col: "#5a92e0" }
  ];

  const por = (s) => monedas.find((m) => m.s === s);
  const dir = (c) => (c >= 0 ? "up" : "down");
  const color = (c) => (c >= 0 ? "#3fd08a" : "#f0524a");
  const pct = (c) => (c > 0 ? "+" : "") + c.toFixed(2) + "%";
  const fmt = (p) =>
    p >= 1000
      ? p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : p >= 1
        ? p.toFixed(2)
        : p.toFixed(4);
  const icono = (m) => `<div class="crypto-icon" style="--c:${m.col}">${m.s}</div>`;

  const serie = (m, n = 24) => {
    let semilla = m.s.split("").reduce((a, ch) => a + ch.charCodeAt(0), 7);
    const azar = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280;
    const deriva = m.c / 100 / n;
    const datos = [m.p];
    for (let i = 1; i < n; i++) {
      datos.unshift(datos[0] / (1 + deriva + (azar() - 0.5) * 0.035));
    }
    return datos;
  };

  const spark = (m) => {
    const d = serie(m, 20);
    const min = Math.min(...d);
    const max = Math.max(...d);
    const puntos = d
      .map((v, i) => `${((i / (d.length - 1)) * 100).toFixed(1)},${(30 - ((v - min) / (max - min || 1)) * 28).toFixed(1)}`)
      .join(" ");
    return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none"><polyline points="${puntos}" fill="none" stroke="${color(m.c)}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  };

  const tabla = document.getElementById("tablaCriptos");
  tabla.innerHTML = monedas
    .map(
      (m) => `<tr>
        <td><div class="activo-celda">${icono(m)}<div>${m.n}<small>${m.s}</small></div></div></td>
        <td>$${fmt(m.p)}</td>
        <td class="${dir(m.c)}">${pct(m.c)}</td>
        <td>${spark(m)}</td>
        <td><button type="button" class="btn-preguntar" data-s="${m.s}">Preguntar a la IA</button></td>
      </tr>`
    )
    .join("");

  document.getElementById("tendencias").innerHTML = ["DOGE", "ETH", "SOL", "XRP", "LTC", "BTC"]
    .map(por)
    .map(
      (m) => `<div class="tendencia-card">
        <div>${icono(m)}<span class="crypto-badge ${dir(m.c)}">${pct(m.c)}</span></div>
        <b>$${fmt(m.p)}</b>
        <small>${m.n} Â· ${m.s}</small>
      </div>`
    )
    .join("");

  const pestanasHero = document.getElementById("heroTabs");
  const precio = document.getElementById("heroPrecio");
  const variacion = document.getElementById("heroVar");
  const lienzo = document.getElementById("heroChart");
  const destacadas = ["BTC", "ETH", "SOL"].map(por);
  let datos = [];
  let grafico;

  const pintar = () => {
    const ultimo = datos[datos.length - 1];
    const cambio = (ultimo / datos[0] - 1) * 100;
    precio.textContent = "$" + fmt(ultimo);
    variacion.textContent = pct(cambio);
    variacion.className = "crypto-badge " + dir(cambio);
  };

  const cargar = (m) => {
    datos = serie(m, 48);
    if (grafico) grafico.destroy();
    const ctx = lienzo.getContext("2d");
    const relleno = ctx.createLinearGradient(0, 0, 0, 250);
    relleno.addColorStop(0, color(m.c) + "33");
    relleno.addColorStop(1, color(m.c) + "00");
    grafico = new Chart(ctx, {
      type: "line",
      data: {
        labels: datos.map((_, i) => i),
        datasets: [{ data: datos, borderColor: color(m.c), backgroundColor: relleno, fill: true, borderWidth: 2, tension: 0.25, pointRadius: 0 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { title: () => "", label: (c) => "$" + fmt(c.parsed.y) } }
        },
        scales: {
          x: { display: false },
          y: {
            position: "right",
            grid: { color: "rgba(255,255,255,0.06)" },
            border: { display: false },
            ticks: { color: "#9a9aa8", maxTicksLimit: 5, callback: (v) => fmt(+v) }
          }
        }
      }
    });
    pestanasHero.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.s === m.s));
    pintar();
  };

  pestanasHero.innerHTML = destacadas.map((m) => `<button type="button" data-s="${m.s}">${m.s}/USD</button>`).join("");
  pestanasHero.addEventListener("click", (e) => {
    const boton = e.target.closest("button");
    if (boton) cargar(por(boton.dataset.s));
  });
  cargar(destacadas[0]);

  setInterval(() => {
    datos.push(datos[datos.length - 1] * (1 + (Math.random() - 0.5) * 0.004));
    datos.shift();
    grafico.update("none");
    pintar();
  }, 2000);

  const entrada = document.getElementById("chatInput");
  const enviar = document.getElementById("chatSendBtn");
  const preguntar = (texto) => {
    if (!entrada || !enviar) return;
    entrada.value = texto;
    enviar.click();
  };

  document.getElementById("chatSugerencias").addEventListener("click", (e) => {
    const chip = e.target.closest("button");
    if (chip) preguntar(chip.textContent.trim());
  });

  tabla.addEventListener("click", (e) => {
    const boton = e.target.closest("button[data-s]");
    if (!boton) return;
    const m = por(boton.dataset.s);
    document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
    preguntar(`Analiza ${m.n} (${m.s}) hoy`);
  });

  const filtros = document.getElementById("filtrosTabla");
  filtros.addEventListener("click", (e) => {
    const boton = e.target.closest("button");
    if (!boton) return;
    filtros.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === boton));
    tabla.querySelectorAll("tr").forEach((fila, i) => {
      fila.hidden = boton.dataset.f !== "todas" && dir(monedas[i].c) !== boton.dataset.f;
    });
  });

  document.querySelectorAll("[data-pregunta]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
      preguntar(el.dataset.pregunta);
    });
  });

  const cookies = document.getElementById("cookies");
  try {
    if (!localStorage.getItem("cookiesAceptadas")) cookies.classList.add("visible");
  } catch (err) {
    cookies.classList.add("visible");
  }
  document.getElementById("cookiesOk").addEventListener("click", () => {
    cookies.classList.remove("visible");
    try {
      localStorage.setItem("cookiesAceptadas", "1");
    } catch (err) {}
  });

  const tabs = document.querySelectorAll(".feature-tab");
  const contenidos = document.querySelectorAll(".feature-content");
  const imagenes = document.querySelectorAll(".feature-img");
  let actual = 0;
  let temporizador;

  const cambiarTab = (i) => {
    [tabs, contenidos, imagenes].forEach((lista) => {
      lista.forEach((el) => el.classList.remove("active"));
      lista[i].classList.add("active");
    });
    actual = i;
  };

  const iniciar = () => {
    clearInterval(temporizador);
    temporizador = setInterval(() => cambiarTab((actual + 1) % tabs.length), 5000);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      cambiarTab(i);
      iniciar();
    });
  });

  if (tabs.length > 0) iniciar();

  const perfil = document.getElementById("userProfileBtn");
  const menu = document.getElementById("userDropdown");
  perfil.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.classList.toggle("show");
  });
  document.addEventListener("click", () => menu.classList.remove("show"));
  } catch (e) { console.warn('Graficos.js:', e); }
});

