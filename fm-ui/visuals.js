// Same SVG renderers as the exam, scoped to the topic review.
const fmVisuals=(()=>{
const CHART_COLORS = ['#0F4C3A', '#1D4ED8', '#D97706', '#7C3AED', '#DC2626', '#0891B2'];
const renderTable=t=>fm21Table(t)
const FIG_FILLS = {
  black: '#1F2937',
  white: '#FFFFFF',
  grey: '#94A3B8',
  none: 'none',
  hatch: 'url(#fp-hatch)',
  dots: 'url(#fp-dots)',
  grid: 'url(#fp-grid)',
};

const FIG_DEFS = `<defs>
  <pattern id="fp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="6" height="6" fill="#fff"/>
    <line x1="0" y1="0" x2="0" y2="6" stroke="#1F2937" stroke-width="1.6"/>
  </pattern>
  <pattern id="fp-dots" width="6" height="6" patternUnits="userSpaceOnUse">
    <rect width="6" height="6" fill="#fff"/>
    <circle cx="3" cy="3" r="1.2" fill="#1F2937"/>
  </pattern>
  <pattern id="fp-grid" width="6" height="6" patternUnits="userSpaceOnUse">
    <rect width="6" height="6" fill="#fff"/>
    <path d="M0,0H6M0,0V6" stroke="#1F2937" stroke-width="1"/>
  </pattern>
</defs>`;

function polyPoints(sides, radius, startAngle = -Math.PI / 2) {
  return Array.from({ length: sides }, (_, idx) => {
    const a = startAngle + (idx * 2 * Math.PI) / sides;
    return `${(Math.cos(a) * radius).toFixed(2)},${(Math.sin(a) * radius).toFixed(2)}`;
  }).join(' ');
}

function starPoints(radius) {
  return Array.from({ length: 10 }, (_, idx) => {
    const a = -Math.PI / 2 + (idx * Math.PI) / 5;
    const r = idx % 2 ? radius * 0.45 : radius;
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');
}

function renderShapeItem(it) {
  const t = (it.size ?? 30) / 2;
  const fill = FIG_FILLS[it.fill ?? 'white'] ?? '#FFFFFF';
  const sw = it.stroke ?? 2.2;
  const dash = it.dash ? ' stroke-dasharray="5 4"' : '';
  const common = `fill="${fill}" stroke="#1F2937" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"${dash}`;

  if (it.shape === 'path') {
    const sx = it.flip === 'h' ? -1 : 1;
    const sy = it.flip === 'v' ? -1 : 1;
    const pFill = it.fill ? fill : 'none';
    return `<g transform="translate(50,50) rotate(${it.rot ?? 0}) scale(${sx},${sy}) translate(-50,-50)">
      <path d="${esc(it.d ?? '')}" fill="${pFill}" stroke="#1F2937" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"${dash}/>
    </g>`;
  }

  let body = '';
  switch (it.shape) {
    case 'circle':
      body = `<circle r="${t}" ${common}/>`;
      break;
    case 'dot':
      body = `<circle r="${Math.max(3, t / 3)}" fill="${FIG_FILLS[it.fill ?? 'black']}" stroke="#1F2937" stroke-width="${sw}"/>`;
      break;
    case 'square':
      body = `<rect x="${-t}" y="${-t}" width="${2 * t}" height="${2 * t}" ${common}/>`;
      break;
    case 'triangle':
      body = `<polygon points="${polyPoints(3, t * 1.1)}" ${common}/>`;
      break;
    case 'diamond':
      body = `<polygon points="0,${-t} ${t},0 0,${t} ${-t},0" ${common}/>`;
      break;
    case 'pentagon':
      body = `<polygon points="${polyPoints(5, t)}" ${common}/>`;
      break;
    case 'hexagon':
      body = `<polygon points="${polyPoints(6, t, 0)}" ${common}/>`;
      break;
    case 'star':
      body = `<polygon points="${starPoints(t * 1.1)}" ${common}/>`;
      break;
    case 'cross':
      body = `<path d="M${-t},${-t / 3}H${-t / 3}V${-t}H${t / 3}V${-t / 3}H${t}V${t / 3}H${t / 3}V${t}H${-t / 3}V${t / 3}H${-t}Z" ${common}/>`;
      break;
    case 'arrow':
      body = `<path d="M0,${-t}L${t * 0.7},${-t * 0.2}H${t * 0.25}V${t}H${-t * 0.25}V${-t * 0.2}H${-t * 0.7}Z" ${common}/>`;
      break;
    case 'line':
      body = `<line x1="0" y1="${-t}" x2="0" y2="${t}" stroke="#1F2937" stroke-width="3"/>`;
      break;
    case 'ring':
      body = `<g><circle r="${t}" ${common}/><circle r="${t * 0.55}" fill="#fff" stroke="#1F2937" stroke-width="${sw}"/></g>`;
      break;
    case 'semicircle':
      body = `<path d="M${-t},0 A${t},${t} 0 0 1 ${t},0 Z" ${common}/>`;
      break;
    case 'text': {
      const col = it.fill === 'grey' ? '#64748B' : it.fill === 'white' ? '#FFFFFF' : '#111827';
      body = `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="${it.size ?? 22}" font-weight="700" fill="${col}" font-family="Be Vietnam Pro, sans-serif">${esc(it.label ?? '?')}</text>`;
      break;
    }
    case 'cube': {
      const o = (it.size ?? 20) / 2;
      const s = o * 0.866;
      const cols =
        it.fill === 'black'
          ? ['#4B5563', '#374151', '#1F2937']
          : it.fill === 'grey'
          ? ['#CBD5E1', '#94A3B8', '#64748B']
          : ['#FFFFFF', '#E2E8F0', '#CBD5E1'];
      body = `<g stroke="#1F2937" stroke-width="1.4" stroke-linejoin="round">
        <polygon points="0,${-o} ${s},${-o / 2} 0,0 ${-s},${-o / 2}" fill="${cols[0]}"/>
        <polygon points="${-s},${-o / 2} 0,0 0,${o} ${-s},${o / 2}" fill="${cols[1]}"/>
        <polygon points="${s},${-o / 2} 0,0 0,${o} ${s},${o / 2}" fill="${cols[2]}"/>
      </g>`;
      break;
    }
    case 'rect': {
      const w = it.w ?? 2 * t;
      const h = it.h ?? 2 * t;
      body = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" ${common}/>`;
      break;
    }
    case 'hole':
      body = `<circle r="${Math.max(3, t / 2)}" fill="#fff" stroke="#1F2937" stroke-width="1.8"/>`;
      break;
    default:
      body = `<circle r="${t}" ${common}/>`;
  }

  const flip = it.flip === 'h' ? ' scale(-1,1)' : it.flip === 'v' ? ' scale(1,-1)' : '';
  return `<g transform="translate(${it.x ?? 50},${it.y ?? 50}) rotate(${it.rot ?? 0})${flip}">${body}</g>`;
}

function renderFigureCell(cell, size = 86, label = 'Figure') {
  const inner = cell
    ? (cell.items || []).map(renderShapeItem).join('')
    : `<text x="50" y="63" text-anchor="middle" font-size="42" font-weight="700" fill="#0F4C3A" font-family="Be Vietnam Pro, sans-serif">?</text>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" class="fig-cell" role="img" aria-label="${esc(label)}">
    ${FIG_DEFS}
    <rect x="1" y="1" width="98" height="98" rx="6" fill="#fff" stroke="#CBD5E1" stroke-width="1.6"/>
    ${inner}
  </svg>`;
}

function renderFigure(fig) {
  if (!fig || !fig.cells || !fig.cells.length) return '';
  if (fig.layout === 'analogy') {
    return `<div class="fig-row">
      ${renderFigureCell(fig.cells[0])}
      <span class="fig-sep">:</span>
      ${renderFigureCell(fig.cells[1])}
      <span class="fig-sep">::</span>
      ${renderFigureCell(fig.cells[2])}
      <span class="fig-sep">:</span>
      ${renderFigureCell(fig.cells[3] ?? null)}
      ${fig.note ? `<p class="fig-note">${esc(fig.note)}</p>` : ''}
    </div>`;
  }
  const cls = fig.layout === 'grid' ? 'fig-grid' : 'fig-row';
  return `<div class="${cls}">
    ${fig.cells.map((c) => renderFigureCell(c)).join('')}
    ${fig.note ? `<p class="fig-note">${esc(fig.note)}</p>` : ''}
  </div>`;
}

// ---------- Interactive SVG Chart Renderer (bar, stacked, line, combo, pie + Table toggle) ----------
function niceMax(v) {
  if (v <= 0) return 10;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (m * pow >= v) return m * pow;
  }
  return 10 * pow;
}

function fmtNum(v, locale) {
  if (typeof v !== 'number' || Number.isNaN(v)) return String(v ?? '');
  return Number.isInteger(v) ? v.toLocaleString(locale) : Number(v.toFixed(2)).toLocaleString(locale);
}

function renderChart(spec, locale = 'vi-VN', showTable = false, chartId = '') {
  if (!spec || !spec.series || !spec.series.length) return '';
  const series = spec.series.slice(0, CHART_COLORS.length);
  const toggleLabel = locale.startsWith('vi')
    ? showTable ? 'Xem biểu đồ' : 'Xem dạng bảng'
    : showTable ? 'Show chart' : 'Show table';

  const header = `<div class="chart-head">
    <div><strong>${esc(spec.title || '')}</strong>${spec.unit ? ` <span class="muted small">(${esc(spec.unit)})</span>` : ''}</div>

  </div>`;

  if (showTable) {
    const tbl = {
      columns: ['', ...series.map((s) => s.name)],
      rows: (spec.categories || []).map((cat, idx) => [cat, ...series.map((s) => s.values[idx])]),
    };
    return `<figure class="chart-figure" data-chart-box="${esc(chartId)}">${header}${renderTable(tbl, locale)}</figure>`;
  }

  if (spec.type === 'pie') {
    const s0 = series[0];
    const total = s0.values.reduce((a, b) => a + (b || 0), 0) || 1;
    let angle = -Math.PI / 2;
    const cx = 110, cy = 110, R = 96, r = 52;
    const slices = s0.values
      .map((val, idx) => {
        const next = angle + (val / total) * Math.PI * 2;
        const large = next - angle > Math.PI ? 1 : 0;
        const pt = (a, rad) => `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`;
        const d = `M${pt(angle, R)} A${R},${R} 0 ${large} 1 ${pt(next, R)} L${pt(next, r)} A${r},${r} 0 ${large} 0 ${pt(angle, r)} Z`;
        angle = next;
        return `<path d="${d}" fill="${CHART_COLORS[idx % CHART_COLORS.length]}" stroke="#fff" stroke-width="2"><title>${esc(spec.categories[idx])}: ${fmtNum(val, locale)}</title></path>`;
      })
      .join('');
    const legend = spec.categories
      .map(
        (c, idx) =>
          `<li><i style="background:${CHART_COLORS[idx % CHART_COLORS.length]}"></i><span>${esc(c)}:</span> <strong class="mono">${fmtNum(s0.values[idx], locale)}${spec.unit === '%' ? '%' : ''}</strong></li>`
      )
      .join('');
    return `<figure class="chart-figure" data-chart-box="${esc(chartId)}">${header}
      <div class="pie-wrap">
        <svg viewBox="0 0 220 220" class="pie-svg" role="img" aria-label="${esc(spec.title || 'Pie chart')}">${slices}</svg>
        <ul class="pie-legend">${legend}</ul>
      </div>
    </figure>`;
  }

  const W = 640, H = 265, padL = 54, padR = 16, padT = 22, padB = 40;
  const cats = spec.categories || [];
  const n = Math.max(1, cats.length);
  const stacked = spec.type === 'stacked';
  const barSeries = series.filter((s) => spec.type === 'bar' || stacked || (spec.type === 'combo' && s.kind !== 'line'));
  const lineSeries = series.filter((s) => spec.type === 'line' || (spec.type === 'combo' && s.kind === 'line'));

  const maxRaw = Math.max(
    0,
    ...(stacked
      ? cats.map((_, idx) => barSeries.reduce((a, s) => a + (s.values[idx] || 0), 0))
      : series.flatMap((s) => s.values))
  );
  const minRaw = Math.min(0, ...series.flatMap((s) => s.values));
  const yMax = niceMax(maxRaw);
  const yMin = minRaw < 0 ? -niceMax(-minRaw) : 0;
  const yPos = (val) => padT + (H - padT - padB) * (1 - (val - yMin) / (yMax - yMin || 1));
  const bandW = (W - padL - padR) / n;
  const xCenter = (idx) => padL + bandW * idx + bandW / 2;

  const ticks = Array.from({ length: 5 }, (_, k) => yMin + ((yMax - yMin) * k) / 4);
  const gridSvg = ticks
    .map(
      (tv) => `<g>
        <line x1="${padL}" x2="${W - padR}" y1="${yPos(tv).toFixed(1)}" y2="${yPos(tv).toFixed(1)}" class="grid-line"/>
        <text x="${padL - 8}" y="${(yPos(tv) + 4).toFixed(1)}" text-anchor="end" class="ax">${fmtNum(tv, locale)}</text>
      </g>`
    )
    .join('');

  const xLabels = cats
    .map((c, idx) => `<text x="${xCenter(idx).toFixed(1)}" y="${H - padB + 19}" text-anchor="middle" class="ax">${esc(c)}</text>`)
    .join('');

  const groupW = Math.min(bandW * 0.68, 28 * Math.max(1, barSeries.length));
  const barW = barSeries.length ? (stacked ? groupW : groupW / barSeries.length) : 0;

  const barsSvg = barSeries
    .map((s, sIdx) => {
      const col = CHART_COLORS[series.indexOf(s) % CHART_COLORS.length];
      return s.values
        .map((v, cIdx) => {
          const baseVal = stacked ? barSeries.slice(0, sIdx).reduce((acc, ps) => acc + (ps.values[cIdx] || 0), 0) : 0;
          const x = xCenter(cIdx) - groupW / 2 + (stacked ? 0 : sIdx * barW);
          const yTop = yPos(baseVal + Math.max(v, 0));
          const yBot = yPos(baseVal + Math.min(v, 0));
          const h = Math.max(0, yBot - yTop - (stacked ? 1.5 : 0));
          const label = !stacked
            ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(yTop - 5).toFixed(1)}" text-anchor="middle" class="val">${fmtNum(v, locale)}</text>`
            : h > 15
            ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(yTop + h / 2 + 4).toFixed(1)}" text-anchor="middle" class="val inv">${fmtNum(v, locale)}</text>`
            : '';
          return `<g><rect x="${(x + 1).toFixed(1)}" y="${yTop.toFixed(1)}" width="${Math.max(2, barW - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${col}"><title>${esc(s.name)} (${esc(cats[cIdx])}): ${fmtNum(v, locale)}</title></rect>${label}</g>`;
        })
        .join('');
    })
    .join('');

  const linesSvg = lineSeries
    .map((s) => {
      const col = CHART_COLORS[series.indexOf(s) % CHART_COLORS.length];
      const pts = s.values.map((v, idx) => `${xCenter(idx).toFixed(1)},${yPos(v).toFixed(1)}`).join(' ');
      const dots = s.values
        .map(
          (v, idx) =>
            `<circle cx="${xCenter(idx).toFixed(1)}" cy="${yPos(v).toFixed(1)}" r="4" fill="${col}" stroke="#fff" stroke-width="2"/><text x="${xCenter(idx).toFixed(1)}" y="${(yPos(v) - 9).toFixed(1)}" text-anchor="middle" class="val">${fmtNum(v, locale)}</text>`
        )
        .join('');
      return `<g><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.2"/>${dots}</g>`;
    })
    .join('');

  const legend =
    series.length > 1
      ? `<div class="chart-legend">${series
          .map((s, idx) => `<span><i style="background:${CHART_COLORS[idx % CHART_COLORS.length]}"></i>${esc(s.name)}</span>`)
          .join('')}</div>`
      : '';

  return `<figure class="chart-figure" data-chart-box="${esc(chartId)}">
    ${header}
    <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="${esc(spec.title || 'Chart')}">
      ${gridSvg}
      ${barsSvg}
      ${linesSvg}
      <line x1="${padL}" x2="${W - padR}" y1="${yPos(0).toFixed(1)}" y2="${yPos(0).toFixed(1)}" class="base-line"/>
      ${xLabels}
    </svg>
    ${legend}
  </figure>`;
}

// ---------- Minimal Crisp SVG Icons ----------

return {figure:renderFigure,cell:renderFigureCell,chart:renderChart}
})()
