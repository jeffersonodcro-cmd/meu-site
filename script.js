// ============================================================
// Site institucional — Núcleo de Estudos em Violência
// Comportamentos compartilhados: navegação, tabelas de dados e gráficos
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initNavToggle();
  initChartTableToggles();
  initCharts();
  initArticleGrid();
});

/* ---------- Menu mobile ---------- */
function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

/* ---------- Alternância gráfico / tabela ---------- */
function initChartTableToggles() {
  const buttons = document.querySelectorAll('[data-toggle-table]');
  buttons.forEach((button) => {
    const targetId = button.getAttribute('data-toggle-table');
    const target = document.getElementById(targetId);
    if (!target) return;

    button.addEventListener('click', () => {
      const isHidden = target.hasAttribute('hidden');
      if (isHidden) {
        target.removeAttribute('hidden');
        button.setAttribute('aria-expanded', 'true');
        button.textContent = 'Ocultar tabela';
      } else {
        target.setAttribute('hidden', '');
        button.setAttribute('aria-expanded', 'false');
        button.textContent = 'Ver como tabela';
      }
    });
  });
}

/* ---------- Artigos: filtro por categoria + busca ---------- */
function initArticleGrid() {
  const grid = document.getElementById('articleGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.article-card'));
  const pills = document.querySelectorAll('.filter-pill');
  const searchInput = document.getElementById('searchInput');
  const noResults = document.getElementById('noResults');
  let activeCategory = 'todos';

  function applyFilters() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const matchesCategory = activeCategory === 'todos' || card.dataset.category === activeCategory;
      const matchesQuery = query === '' || card.textContent.toLowerCase().includes(query);
      const isVisible = matchesCategory && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (noResults) {
      noResults.hidden = visibleCount !== 0;
    }
  }

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      activeCategory = pill.dataset.filter;
      applyFilters();
    });
  });

  if (searchInput) {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get('q');
    if (initialQuery) searchInput.value = initialQuery;

    searchInput.addEventListener('input', applyFilters);

    const form = searchInput.closest('form');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        applyFilters();
      });
    }
  }

  applyFilters();
}

/* ---------- Gráficos (Chart.js) ---------- */
function initCharts() {
  if (typeof Chart === 'undefined') return;

  const trendCanvas = document.getElementById('chart-trend');
  const compareCanvas = document.getElementById('chart-compare');
  if (!trendCanvas && !compareCanvas) return;

  const colors = getChartColors();

  Chart.defaults.font.family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  Chart.defaults.color = colors.textMuted;

  if (trendCanvas) {
    new Chart(trendCanvas, {
      type: 'line',
      data: {
        labels: ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'],
        datasets: [{
          label: 'Taxa de homicídios (por 100 mil hab.)',
          data: [28.4, 27.1, 24.9, 21.3, 19.8, 20.6, 18.2, 16.7, 15.4, 14.1],
          borderColor: colors.blue,
          backgroundColor: colors.blueFill,
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: colors.blue,
          pointBorderColor: colors.surface,
          pointBorderWidth: 1,
          fill: true,
          tension: 0.25
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: colors.surface,
            titleColor: colors.textPrimary,
            bodyColor: colors.textSecondary,
            borderColor: colors.hairline,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => `Taxa: ${ctx.parsed.y} por 100 mil hab.`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: colors.textMuted }
          },
          y: {
            beginAtZero: true,
            grid: { color: colors.hairline },
            ticks: { color: colors.textMuted },
            title: { display: true, text: 'Taxa por 100 mil hab.', color: colors.textMuted }
          }
        }
      }
    });
  }

  if (compareCanvas) {
    new Chart(compareCanvas, {
      type: 'bar',
      data: {
        labels: ['Roubo', 'Homicídio doloso', 'Latrocínio', 'Tráfico de drogas', 'Porte ilegal de arma'],
        datasets: [{
          label: 'Ocorrências registradas em 2025',
          data: [4820, 612, 94, 2310, 1187],
          backgroundColor: colors.aqua,
          borderRadius: 4,
          maxBarThickness: 56
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: colors.surface,
            titleColor: colors.textPrimary,
            bodyColor: colors.textSecondary,
            borderColor: colors.hairline,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => `${ctx.parsed.y.toLocaleString('pt-BR')} ocorrências`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: colors.textMuted }
          },
          y: {
            beginAtZero: true,
            grid: { color: colors.hairline },
            ticks: { color: colors.textMuted }
          }
        }
      }
    });
  }
}

function getChartColors() {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark
    ? {
        blue: '#6094d9',
        blueFill: 'rgba(96, 148, 217, 0.18)',
        aqua: '#199e70',
        surface: '#1b1a17',
        hairline: '#332f28',
        textPrimary: '#f5f3ee',
        textSecondary: '#c9c6bd',
        textMuted: '#918d84'
      }
    : {
        blue: '#2f5fac',
        blueFill: 'rgba(47, 95, 172, 0.14)',
        aqua: '#1baf7a',
        surface: '#ffffff',
        hairline: '#e6e2d9',
        textPrimary: '#161616',
        textSecondary: '#3a3a3a',
        textMuted: '#8a8a8a'
      };
}
