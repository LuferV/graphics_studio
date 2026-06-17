import React, { useState } from 'react';

const liquidationData = [
  { time: '00:00', longLiq: 2.3, shortLiq: 1.8, price: 98500 },
  { time: '02:00', longLiq: 1.9, shortLiq: 3.5, price: 97800 },
  { time: '04:00', longLiq: 5.8, shortLiq: 2.1, price: 96800 },
  { time: '06:00', longLiq: 2.1, shortLiq: 6.2, price: 98200 },
  { time: '08:00', longLiq: 2.8, shortLiq: 2.4, price: 98600 },
  { time: '10:00', longLiq: 6.2, shortLiq: 2.6, price: 97500 },
  { time: '12:00', longLiq: 12.4, shortLiq: 4.1, price: 95800 },
  { time: '14:00', longLiq: 5.6, shortLiq: 7.3, price: 97600 },
  { time: '16:00', longLiq: 2.4, shortLiq: 11.2, price: 99800 },
  { time: '18:00', longLiq: 2.6, shortLiq: 5.4, price: 99100 },
  { time: '20:00', longLiq: 2.8, shortLiq: 2.8, price: 98500 },
  { time: '22:00', longLiq: 1.8, shortLiq: 1.9, price: 98800 },
];

const ChartJSStyleChart = ({ type, title, description }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const maxTotal = Math.max(...liquidationData.map(d => d.longLiq + d.shortLiq));
  const minPrice = Math.min(...liquidationData.map(d => d.price));
  const maxPrice = Math.max(...liquidationData.map(d => d.price));

  const width = 900;
  const height = 350;
  const padding = { top: 30, right: 70, bottom: 50, left: 70 };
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
          <rect
            x={x + barWidth * 0.15}
            y={padding.top + chartHeight - longHeight}
            width={barWidth * 0.7}
            height={longHeight}
            fill={isHovered ? "#f87171" : "#ef4444"}
            opacity={0.85}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          <rect
            x={x + barWidth * 0.15}
            y={padding.top + chartHeight - longHeight - shortHeight}
            width={barWidth * 0.7}
            height={shortHeight}
            fill={isHovered ? "#4ade80" : "#22c55e"}
            opacity={0.85}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          {isHovered && (
            <g>
              <rect
                x={x - 35}
                y={padding.top - 60}
                width={110}
                height={50}
                fill="#0f172a"
                stroke="#475569"
                strokeWidth="1"
                rx="4"
                opacity="0.98"
              />
              <text x={x + 20} y={padding.top - 40} fill="#e2e8f0" fontSize="12" textAnchor="middle" fontWeight="600">
                {d.time}
              </text>
              <text x={x + 20} y={padding.top - 25} fill="#ef4444" fontSize="11" textAnchor="middle">
                Long: ${d.longLiq}M
              </text>
              <text x={x + 20} y={padding.top - 13} fill="#22c55e" fontSize="11" textAnchor="middle">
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
        {liquidationData.map((d, i) => {
          const total = d.longLiq + d.shortLiq;
          const x = padding.left + (i * barWidth);
          const barHeight = (total / maxTotal) * chartHeight;
          const isHovered = hoveredIndex === i;

          return (
            <g key={i}>
              <rect
                x={x + barWidth * 0.2}
                y={padding.top + chartHeight - barHeight}
                width={barWidth * 0.6}
                height={barHeight}
                fill={isHovered ? "#fb923c" : "#f97316"}
                opacity={0.7}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ transition: 'all 0.2s', cursor: 'pointer' }}
              />
              {isHovered && (
                <g>
                  <rect
                    x={x - 35}
                    y={padding.top - 60}
                    width={110}
                    height={50}
                    fill="#0f172a"
                    stroke="#475569"
                    strokeWidth="1"
                    rx="4"
                    opacity="0.98"
                  />
                  <text x={x + 20} y={padding.top - 40} fill="#e2e8f0" fontSize="12" textAnchor="middle" fontWeight="600">
                    {d.time}
                  </text>
                  <text x={x + 20} y={padding.top - 25} fill="#f97316" fontSize="11" textAnchor="middle">
                    Total: ${total.toFixed(1)}M
                  </text>
                  <text x={x + 20} y={padding.top - 13} fill="#3b82f6" fontSize="11" textAnchor="middle">
                    ${d.price.toLocaleString()}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        <path
          d={pricePoints}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {liquidationData.map((d, i) => {
          const x = padding.left + (i * barWidth) + barWidth / 2;
          const y = padding.top + chartHeight - ((d.price - minPrice) / (maxPrice - minPrice)) * chartHeight;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={hoveredIndex === i ? 6 : 4}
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
    const centerY = padding.top + chartHeight / 2;
    return liquidationData.map((d, i) => {
      const x = padding.left + (i * barWidth);
      const longHeight = (d.longLiq / maxTotal) * (chartHeight / 2);
      const shortHeight = (d.shortLiq / maxTotal) * (chartHeight / 2);
      const isHovered = hoveredIndex === i;

      return (
        <g key={i}>
          <rect
            x={x + barWidth * 0.2}
            y={centerY}
            width={barWidth * 0.6}
            height={longHeight}
            fill={isHovered ? "#f87171" : "#ef4444"}
            opacity={0.85}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          <rect
            x={x + barWidth * 0.2}
            y={centerY - shortHeight}
            width={barWidth * 0.6}
            height={shortHeight}
            fill={isHovered ? "#4ade80" : "#22c55e"}
            opacity={0.85}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
          />
          {isHovered && (
            <g>
              <rect
                x={x - 35}
                y={centerY - 75}
                width={110}
                height={50}
                fill="#0f172a"
                stroke="#475569"
                strokeWidth="1"
                rx="4"
                opacity="0.98"
              />
              <text x={x + 20} y={centerY - 55} fill="#e2e8f0" fontSize="12" textAnchor="middle" fontWeight="600">
                {d.time}
              </text>
              <text x={x + 20} y={centerY - 40} fill="#ef4444" fontSize="11" textAnchor="middle">
                Long: ${d.longLiq}M
              </text>
              <text x={x + 20} y={centerY - 28} fill="#22c55e" fontSize="11" textAnchor="middle">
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
        {/* Grid */}
        {[0, 1, 2, 3, 4].map(i => {
          const y = padding.top + (chartHeight / 4) * i;
          return (
            <line
              key={i}
              x1={padding.left}
              y1={y}
              x2={padding.left + chartWidth}
              y2={y}
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="3,3"
              opacity="0.3"
            />
          );
        })}

        {type === 'divergent' && (
          <line
            x1={padding.left}
            y1={padding.top + chartHeight / 2}
            x2={padding.left + chartWidth}
            y2={padding.top + chartHeight / 2}
            stroke="#64748b"
            strokeWidth="2"
          />
        )}

        {type === 'stacked' && renderStackedBars()}
        {type === 'mixed' && renderMixedChart()}
        {type === 'divergent' && renderDivergentBars()}

        {/* X-axis labels */}
        {liquidationData.map((d, i) => (
          <text
            key={i}
            x={padding.left + (i * barWidth) + barWidth / 2}
            y={height - 20}
            fill="#94a3b8"
            fontSize="11"
            textAnchor="middle"
          >
            {d.time}
          </text>
        ))}

        {/* Y-axis label */}
        <text
          x={20}
          y={padding.top + chartHeight / 2}
          fill="#94a3b8"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90, 20, ${padding.top + chartHeight / 2})`}
        >
          Volume (M USD)
        </text>

        {/* Legend */}
        {type === 'stacked' && (
          <g>
            <circle cx={width - 150} cy={20} r={6} fill="#ef4444" />
            <text x={width - 135} y={25} fill="#94a3b8" fontSize="12">Long Liquidations</text>
            <circle cx={width - 150} cy={40} r={6} fill="#22c55e" />
            <text x={width - 135} y={45} fill="#94a3b8" fontSize="12">Short Liquidations</text>
          </g>
        )}
        {type === 'mixed' && (
          <g>
            <rect x={width - 160} y={14} width={12} height={12} fill="#f97316" />
            <text x={width - 143} y={25} fill="#94a3b8" fontSize="12">Total Liquidations</text>
            <line x1={width - 160} y1={40} x2={width - 148} y2={40} stroke="#3b82f6" strokeWidth="3" />
            <text x={width - 143} y={45} fill="#94a3b8" fontSize="12">BTC Price</text>
          </g>
        )}
      </svg>
    </div>
  );
};

export default function ChartJSVisual() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📈</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Chart.js (Estilo Visual)</h1>
              <p className="text-slate-400">Gráficos interativos no estilo Chart.js</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <ChartJSStyleChart 
            type="stacked"
            title="Liquidações Long vs Short (Barras Empilhadas)"
            description="Volume de liquidações em milhões (USD) - BTC/USDT - Passe o mouse sobre as barras"
          />

          <ChartJSStyleChart 
            type="mixed"
            title="Liquidações Totais + Preço BTC (Gráfico Misto)"
            description="Correlação entre volume de liquidações e movimento de preço"
          />

          <ChartJSStyleChart 
            type="divergent"
            title="Liquidações Divergentes (Long vs Short)"
            description="Visualização comparativa - Longs abaixo, Shorts acima da linha zero"
          />
        </div>

        <div className="mt-8 bg-slate-900/30 backdrop-blur border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">✨ Características do Chart.js</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">🌍</div>
              <h4 className="font-semibold text-white mb-1">Mais Popular</h4>
              <p className="text-sm text-slate-400">Biblioteca de gráficos JavaScript mais usada no mundo, com enorme comunidade</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">🎯</div>
              <h4 className="font-semibold text-white mb-1">Simples e Poderoso</h4>
              <p className="text-sm text-slate-400">API simples mas extremamente configurável, com plugins para tudo</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">🔧</div>
              <h4 className="font-semibold text-white mb-1">Framework Agnóstico</h4>
              <p className="text-sm text-slate-400">Funciona com React, Vue, Angular ou JavaScript puro</p>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-blue-300 mb-3">💡 Como usar Chart.js no seu projeto</h3>
          <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-slate-300">
{`// 1. Instalar
npm install chart.js

// 2. Importar e usar
import { Chart } from 'chart.js/auto';

const ctx = document.getElementById('myChart');
new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['00:00', '01:00', '02:00'],
    datasets: [{
      label: 'Liquidações',
      data: [2.3, 3.1, 1.9],
      backgroundColor: '#ef4444'
    }]
  }
});`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
