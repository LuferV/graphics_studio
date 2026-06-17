import React, { useState } from 'react';

// Dados simulados de liquidações
const liquidationData = [
  { time: '00:00', longLiq: 2.3, shortLiq: 1.8, price: 98500 },
  { time: '01:00', longLiq: 3.1, shortLiq: 2.2, price: 98300 },
  { time: '02:00', longLiq: 1.9, shortLiq: 3.5, price: 97800 },
  { time: '03:00', longLiq: 4.2, shortLiq: 1.6, price: 97200 },
  { time: '04:00', longLiq: 5.8, shortLiq: 2.1, price: 96800 },
  { time: '05:00', longLiq: 3.4, shortLiq: 4.8, price: 97400 },
  { time: '06:00', longLiq: 2.1, shortLiq: 6.2, price: 98200 },
  { time: '07:00', longLiq: 1.5, shortLiq: 3.9, price: 98800 },
  { time: '08:00', longLiq: 2.8, shortLiq: 2.4, price: 98600 },
  { time: '09:00', longLiq: 4.5, shortLiq: 1.9, price: 98100 },
  { time: '10:00', longLiq: 6.2, shortLiq: 2.6, price: 97500 },
  { time: '11:00', longLiq: 8.9, shortLiq: 3.2, price: 96900 },
  { time: '12:00', longLiq: 12.4, shortLiq: 4.1, price: 95800 },
  { time: '13:00', longLiq: 9.2, shortLiq: 5.8, price: 96400 },
  { time: '14:00', longLiq: 5.6, shortLiq: 7.3, price: 97600 },
  { time: '15:00', longLiq: 3.8, shortLiq: 9.8, price: 98900 },
  { time: '16:00', longLiq: 2.4, shortLiq: 11.2, price: 99800 },
  { time: '17:00', longLiq: 1.9, shortLiq: 8.5, price: 99400 },
  { time: '18:00', longLiq: 2.6, shortLiq: 5.4, price: 99100 },
  { time: '19:00', longLiq: 3.2, shortLiq: 3.9, price: 98700 },
  { time: '20:00', longLiq: 2.8, shortLiq: 2.8, price: 98500 },
  { time: '21:00', longLiq: 2.1, shortLiq: 2.2, price: 98600 },
  { time: '22:00', longLiq: 1.8, shortLiq: 1.9, price: 98800 },
  { time: '23:00', longLiq: 1.5, shortLiq: 1.6, price: 99000 },
];

// Componente de gráfico estilo ApexCharts
const ApexStyleChart = ({ type, title, description }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const maxLong = Math.max(...liquidationData.map(d => d.longLiq));
  const maxShort = Math.max(...liquidationData.map(d => d.shortLiq));
  const maxTotal = Math.max(...liquidationData.map(d => d.longLiq + d.shortLiq));
  const minPrice = Math.min(...liquidationData.map(d => d.price));
  const maxPrice = Math.max(...liquidationData.map(d => d.price));

  const width = 1000;
  const height = 300;
  const padding = { top: 20, right: 60, bottom: 40, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const barWidth = chartWidth / liquidationData.length;

  const renderStackedBars = () => {
    return liquidationData.map((d, i) => {
      const x = padding.left + (i * barWidth);
      const longHeight = (d.longLiq / maxTotal) * chartHeight;
      const shortHeight = (d.shortLiq / maxTotal) * chartHeight;
      const isHovered = hoveredIndex === i;

      return (
        <g key={i}>
          {/* Long Liquidation */}
          <rect
            x={x + barWidth * 0.1}
            y={padding.top + chartHeight - longHeight}
            width={barWidth * 0.8}
            height={longHeight}
            fill={isHovered ? "#f87171" : "#ef4444"}
            opacity={isHovered ? 1 : 0.85}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          {/* Short Liquidation */}
          <rect
            x={x + barWidth * 0.1}
            y={padding.top + chartHeight - longHeight - shortHeight}
            width={barWidth * 0.8}
            height={shortHeight}
            fill={isHovered ? "#4ade80" : "#22c55e"}
            opacity={isHovered ? 1 : 0.85}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          {/* Tooltip on hover */}
          {isHovered && (
            <g>
              <rect
                x={x - 40}
                y={padding.top - 50}
                width={120}
                height={45}
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1"
                rx="6"
                opacity="0.95"
              />
              <text x={x + 20} y={padding.top - 30} fill="#e2e8f0" fontSize="11" textAnchor="middle" fontWeight="600">
                {d.time}
              </text>
              <text x={x + 20} y={padding.top - 17} fill="#ef4444" fontSize="10" textAnchor="middle">
                Long: ${d.longLiq}M
              </text>
              <text x={x + 20} y={padding.top - 6} fill="#22c55e" fontSize="10" textAnchor="middle">
                Short: ${d.shortLiq}M
              </text>
            </g>
          )}
        </g>
      );
    });
  };

  const renderMixedChart = () => {
    const pricePoints = liquidationData.map((d, i) => {
      const x = padding.left + (i * barWidth) + barWidth / 2;
      const y = padding.top + chartHeight - ((d.price - minPrice) / (maxPrice - minPrice)) * chartHeight;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
      <>
        {/* Barras de liquidação total */}
        {liquidationData.map((d, i) => {
          const total = d.longLiq + d.shortLiq;
          const x = padding.left + (i * barWidth);
          const barHeight = (total / maxTotal) * chartHeight;
          const isHovered = hoveredIndex === i;

          return (
            <g key={i}>
              <rect
                x={x + barWidth * 0.15}
                y={padding.top + chartHeight - barHeight}
                width={barWidth * 0.7}
                height={barHeight}
                fill={isHovered ? "#fb923c" : "#f97316"}
                opacity={isHovered ? 1 : 0.7}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ transition: 'all 0.2s', cursor: 'pointer' }}
              />
              {isHovered && (
                <g>
                  <rect
                    x={x - 40}
                    y={padding.top - 50}
                    width={120}
                    height={45}
                    fill="#1e293b"
                    stroke="#475569"
                    strokeWidth="1"
                    rx="6"
                    opacity="0.95"
                  />
                  <text x={x + 20} y={padding.top - 30} fill="#e2e8f0" fontSize="11" textAnchor="middle" fontWeight="600">
                    {d.time}
                  </text>
                  <text x={x + 20} y={padding.top - 17} fill="#f97316" fontSize="10" textAnchor="middle">
                    Total: ${total.toFixed(1)}M
                  </text>
                  <text x={x + 20} y={padding.top - 6} fill="#3b82f6" fontSize="10" textAnchor="middle">
                    Price: ${d.price.toLocaleString()}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {/* Linha de preço */}
        <path
          d={pricePoints}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Pontos na linha */}
        {liquidationData.map((d, i) => {
          const x = padding.left + (i * barWidth) + barWidth / 2;
          const y = padding.top + chartHeight - ((d.price - minPrice) / (maxPrice - minPrice)) * chartHeight;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={hoveredIndex === i ? 5 : 3}
              fill="#3b82f6"
              stroke="#1e293b"
              strokeWidth="2"
              style={{ transition: 'all 0.2s' }}
            />
          );
        })}
      </>
    );
  };

  const renderDivergentBars = () => {
    return liquidationData.map((d, i) => {
      const x = padding.left + (i * barWidth);
      const longHeight = (d.longLiq / maxTotal) * (chartHeight / 2);
      const shortHeight = (d.shortLiq / maxTotal) * (chartHeight / 2);
      const centerY = padding.top + chartHeight / 2;
      const isHovered = hoveredIndex === i;

      return (
        <g key={i}>
          {/* Long Liquidation (abaixo) */}
          <rect
            x={x + barWidth * 0.15}
            y={centerY}
            width={barWidth * 0.7}
            height={longHeight}
            fill={isHovered ? "#f87171" : "#ef4444"}
            opacity={isHovered ? 1 : 0.85}
            rx="3"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          {/* Short Liquidation (acima) */}
          <rect
            x={x + barWidth * 0.15}
            y={centerY - shortHeight}
            width={barWidth * 0.7}
            height={shortHeight}
            fill={isHovered ? "#4ade80" : "#22c55e"}
            opacity={isHovered ? 1 : 0.85}
            rx="3"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          {isHovered && (
            <g>
              <rect
                x={x - 40}
                y={centerY - 70}
                width={120}
                height={45}
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1"
                rx="6"
                opacity="0.95"
              />
              <text x={x + 20} y={centerY - 50} fill="#e2e8f0" fontSize="11" textAnchor="middle" fontWeight="600">
                {d.time}
              </text>
              <text x={x + 20} y={centerY - 37} fill="#ef4444" fontSize="10" textAnchor="middle">
                Long: ${d.longLiq}M
              </text>
              <text x={x + 20} y={centerY - 26} fill="#22c55e" fontSize="10" textAnchor="middle">
                Short: ${d.shortLiq}M
              </text>
            </g>
          )}
        </g>
      );
    });
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-white mb-1">{title}</h2>
        <p className="text-sm text-slate-400">{description}</p>
      </div>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map(i => {
          const y = padding.top + (chartHeight / 4) * i;
          return (
            <line
              key={i}
              x1={padding.left}
              y1={y}
              x2={padding.left + chartWidth}
              y2={y}
              stroke="#1e293b"
              strokeWidth="1"
              strokeDasharray="3,3"
            />
          );
        })}

        {/* Center line for divergent chart */}
        {type === 'divergent' && (
          <line
            x1={padding.left}
            y1={padding.top + chartHeight / 2}
            x2={padding.left + chartWidth}
            y2={padding.top + chartHeight / 2}
            stroke="#475569"
            strokeWidth="2"
          />
        )}

        {/* Render charts based on type */}
        {type === 'stacked' && renderStackedBars()}
        {type === 'mixed' && renderMixedChart()}
        {type === 'divergent' && renderDivergentBars()}

        {/* X-axis labels */}
        {liquidationData.map((d, i) => {
          if (i % 3 === 0) {
            return (
              <text
                key={i}
                x={padding.left + (i * barWidth) + barWidth / 2}
                y={height - 15}
                fill="#94a3b8"
                fontSize="11"
                textAnchor="middle"
              >
                {d.time}
              </text>
            );
          }
          return null;
        })}

        {/* Y-axis label */}
        <text
          x={15}
          y={padding.top + chartHeight / 2}
          fill="#94a3b8"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90, 15, ${padding.top + chartHeight / 2})`}
        >
          Volume (M USD)
        </text>
      </svg>
    </div>
  );
};

export default function LiquidationsApexStyle() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">ApexCharts (Estilo)</h1>
              <p className="text-slate-400">Gráficos modernos e interativos com animações suaves</p>
            </div>
          </div>
          <div className="mt-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <p className="text-sm text-amber-300">
              ⚠️ <strong>Nota:</strong> ApexCharts não está disponível neste ambiente. Este exemplo usa SVG customizado para simular o estilo visual do ApexCharts.
            </p>
          </div>
        </div>

        {/* Grid de gráficos */}
        <div className="space-y-6">
          <ApexStyleChart 
            type="stacked"
            title="Liquidações Long vs Short (Barras Empilhadas)"
            description="Volume de liquidações em milhões (USD) - BTC/USDT"
          />

          <ApexStyleChart 
            type="mixed"
            title="Liquidações Totais + Preço BTC (Gráfico Misto)"
            description="Correlação entre volume de liquidações e movimento de preço"
          />

          <ApexStyleChart 
            type="divergent"
            title="Liquidações Divergentes (Long vs Short)"
            description="Visualização comparativa - Shorts acima, Longs abaixo da linha zero"
          />
        </div>

        {/* Features */}
        <div className="mt-8 bg-slate-900/30 backdrop-blur border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">✨ Características do ApexCharts</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">✨</div>
              <h4 className="font-semibold text-white mb-1">Visual Moderno</h4>
              <p className="text-sm text-slate-400">Design elegante e profissional com animações suaves e interatividade rica</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">📊</div>
              <h4 className="font-semibold text-white mb-1">30+ Tipos de Gráfico</h4>
              <p className="text-sm text-slate-400">Maior variedade de gráficos: heatmaps, radial bars, treemaps, candlesticks, etc.</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">🎨</div>
              <h4 className="font-semibold text-white mb-1">Temas Prontos</h4>
              <p className="text-sm text-slate-400">Temas dark/light integrados, paletas de cores profissionais e customização total</p>
            </div>
          </div>
        </div>

        {/* Código de exemplo */}
        <div className="mt-6 bg-slate-900/30 backdrop-blur border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-3">📝 Exemplo de Código Real (ApexCharts)</h3>
          <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-slate-300">
{`import ApexCharts from 'apexcharts';

const options = {
  series: [{
    name: 'Long Liquidations',
    data: [2.3, 3.1, 1.9, 4.2, 5.8]
  }, {
    name: 'Short Liquidations',
    data: [1.8, 2.2, 3.5, 1.6, 2.1]
  }],
  chart: {
    type: 'bar',
    stacked: true,
    background: 'transparent'
  },
  colors: ['#ef4444', '#22c55e'],
  theme: { mode: 'dark' }
};

const chart = new ApexCharts(
  document.querySelector("#chart"), 
  options
);
chart.render();`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
