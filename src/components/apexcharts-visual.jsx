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

const ApexStyleChart = ({ type, title, description }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const maxTotal = Math.max(...liquidationData.map(d => d.longLiq + d.shortLiq));
  const minPrice = Math.min(...liquidationData.map(d => d.price));
  const maxPrice = Math.max(...liquidationData.map(d => d.price));

  const width = 900;
  const height = 380;
  const padding = { top: 40, right: 80, bottom: 60, left: 80 };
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
          {/* Sombra para efeito ApexCharts */}
          <rect
            x={x + barWidth * 0.12}
            y={padding.top + chartHeight - longHeight + 2}
            width={barWidth * 0.76}
            height={longHeight}
            fill="#000"
            opacity="0.1"
            rx="2"
          />
          {/* Long Bar */}
          <rect
            x={x + barWidth * 0.12}
            y={padding.top + chartHeight - longHeight}
            width={barWidth * 0.76}
            height={longHeight}
            fill={isHovered ? "url(#longGradientHover)" : "url(#longGradient)"}
            rx="2"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
          />
          {/* Short Bar */}
          <rect
            x={x + barWidth * 0.12}
            y={padding.top + chartHeight - longHeight - shortHeight}
            width={barWidth * 0.76}
            height={shortHeight}
            fill={isHovered ? "url(#shortGradientHover)" : "url(#shortGradient)"}
            rx="2"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
          />
          {/* Tooltip estilo ApexCharts */}
          {isHovered && (
            <g>
              <defs>
                <filter id="tooltipShadow">
                  <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.3"/>
                </filter>
              </defs>
              <rect
                x={x - 45}
                y={padding.top - 75}
                width={130}
                height={60}
                fill="#1e293b"
                stroke="#3b82f6"
                strokeWidth="2"
                rx="8"
                filter="url(#tooltipShadow)"
              />
              <text x={x + 20} y={padding.top - 52} fill="#e2e8f0" fontSize="13" textAnchor="middle" fontWeight="700">
                {d.time}
              </text>
              <line x1={x - 35} y1={padding.top - 45} x2={x + 75} y2={padding.top - 45} stroke="#475569" strokeWidth="1"/>
              <circle cx={x - 25} cy={padding.top - 32} r={4} fill="#ef4444" />
              <text x={x - 15} y={padding.top - 28} fill="#cbd5e1" fontSize="11" fontWeight="600">
                Long: <tspan fill="#fca5a5">${d.longLiq}M</tspan>
              </text>
              <circle cx={x - 25} cy={padding.top - 18} r={4} fill="#22c55e" />
              <text x={x - 15} y={padding.top - 14} fill="#cbd5e1" fontSize="11" fontWeight="600">
                Short: <tspan fill="#86efac">${d.shortLiq}M</tspan>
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
                x={x + barWidth * 0.15}
                y={padding.top + chartHeight - barHeight}
                width={barWidth * 0.7}
                height={barHeight}
                fill={isHovered ? "url(#orangeGradientHover)" : "url(#orangeGradient)"}
                rx="3"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
              />
              {isHovered && (
                <g>
                  <rect
                    x={x - 45}
                    y={padding.top - 75}
                    width={130}
                    height={60}
                    fill="#1e293b"
                    stroke="#f97316"
                    strokeWidth="2"
                    rx="8"
                    filter="url(#tooltipShadow)"
                  />
                  <text x={x + 20} y={padding.top - 52} fill="#e2e8f0" fontSize="13" textAnchor="middle" fontWeight="700">
                    {d.time}
                  </text>
                  <line x1={x - 35} y1={padding.top - 45} x2={x + 75} y2={padding.top - 45} stroke="#475569" strokeWidth="1"/>
                  <text x={x + 20} y={padding.top - 30} fill="#cbd5e1" fontSize="11" textAnchor="middle">
                    Total: <tspan fill="#fdba74">${total.toFixed(1)}M</tspan>
                  </text>
                  <text x={x + 20} y={padding.top - 16} fill="#cbd5e1" fontSize="11" textAnchor="middle">
                    BTC: <tspan fill="#93c5fd">${d.price.toLocaleString()}</tspan>
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {/* Área sob a linha */}
        <path
          d={`${pricePoints} L ${padding.left + chartWidth} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
          fill="url(#blueAreaGradient)"
          opacity="0.2"
        />
        {/* Linha de preço */}
        <path
          d={pricePoints}
          fill="none"
          stroke="url(#blueLineGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Pontos */}
        {liquidationData.map((d, i) => {
          const x = padding.left + (i * barWidth) + barWidth / 2;
          const y = padding.top + chartHeight - ((d.price - minPrice) / (maxPrice - minPrice)) * chartHeight;
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={hoveredIndex === i ? 8 : 5}
                fill="url(#bluePointGradient)"
                stroke="#1e293b"
                strokeWidth="2"
                style={{ transition: 'all 0.3s ease' }}
              />
            </g>
          );
        })}
      </>
    );
  };

  const renderDivergentBars = () => {
    const centerY = padding.top + chartHeight / 2;
    return liquidationData.map((d, i) => {
      const x = padding.left + (i * barWidth);
      const longHeight = (d.longLiq / maxTotal) * (chartHeight / 2.2);
      const shortHeight = (d.shortLiq / maxTotal) * (chartHeight / 2.2);
      const isHovered = hoveredIndex === i;

      return (
        <g key={i}>
          <rect
            x={x + barWidth * 0.15}
            y={centerY}
            width={barWidth * 0.7}
            height={longHeight}
            fill={isHovered ? "url(#longGradientHover)" : "url(#longGradient)"}
            rx="3"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
          />
          <rect
            x={x + barWidth * 0.15}
            y={centerY - shortHeight}
            width={barWidth * 0.7}
            height={shortHeight}
            fill={isHovered ? "url(#shortGradientHover)" : "url(#shortGradient)"}
            rx="3"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
          />
          {isHovered && (
            <g>
              <rect
                x={x - 45}
                y={centerY - 90}
                width={130}
                height={60}
                fill="#1e293b"
                stroke="#8b5cf6"
                strokeWidth="2"
                rx="8"
                filter="url(#tooltipShadow)"
              />
              <text x={x + 20} y={centerY - 67} fill="#e2e8f0" fontSize="13" textAnchor="middle" fontWeight="700">
                {d.time}
              </text>
              <line x1={x - 35} y1={centerY - 60} x2={x + 75} y2={centerY - 60} stroke="#475569" strokeWidth="1"/>
              <circle cx={x - 25} cy={centerY - 47} r={4} fill="#ef4444" />
              <text x={x - 15} y={centerY - 43} fill="#cbd5e1" fontSize="11" fontWeight="600">
                Long: <tspan fill="#fca5a5">${d.longLiq}M</tspan>
              </text>
              <circle cx={x - 25} cy={centerY - 33} r={4} fill="#22c55e" />
              <text x={x - 15} y={centerY - 29} fill="#cbd5e1" fontSize="11" fontWeight="600">
                Short: <tspan fill="#86efac">${d.shortLiq}M</tspan>
              </text>
            </g>
          )}
        </g>
      );
    });
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6 shadow-2xl">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-white mb-1">{title}</h2>
        <p className="text-sm text-slate-400">{description}</p>
      </div>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        <defs>
          {/* Gradientes para ApexCharts style */}
          <linearGradient id="longGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="longGradientHover" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <linearGradient id="shortGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="shortGradientHover" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="orangeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="orangeGradientHover" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fdba74" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <linearGradient id="blueLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="blueAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id="bluePointGradient">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b82f6" />
          </radialGradient>
        </defs>

        {/* Grid elegante */}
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
              strokeDasharray="4,4"
              opacity="0.5"
            />
          );
        })}

        {/* Linha central para divergente */}
        {type === 'divergent' && (
          <line
            x1={padding.left}
            y1={padding.top + chartHeight / 2}
            x2={padding.left + chartWidth}
            y2={padding.top + chartHeight / 2}
            stroke="#6366f1"
            strokeWidth="3"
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
            y={height - 25}
            fill="#94a3b8"
            fontSize="12"
            textAnchor="middle"
            fontWeight="500"
          >
            {d.time}
          </text>
        ))}

        {/* Y-axis label */}
        <text
          x={25}
          y={padding.top + chartHeight / 2}
          fill="#cbd5e1"
          fontSize="13"
          fontWeight="600"
          textAnchor="middle"
          transform={`rotate(-90, 25, ${padding.top + chartHeight / 2})`}
        >
          Volume (M USD)
        </text>
      </svg>
    </div>
  );
};

export default function ApexStyleVisual() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">ApexCharts (Estilo)</h1>
              <p className="text-slate-400">Gráficos modernos com gradientes e animações suaves</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <ApexStyleChart 
            type="stacked"
            title="Liquidações Long vs Short (Barras Empilhadas)"
            description="Volume de liquidações em milhões (USD) - BTC/USDT - Passe o mouse para detalhes"
          />

          <ApexStyleChart 
            type="mixed"
            title="Liquidações Totais + Preço BTC (Gráfico Misto)"
            description="Correlação entre volume de liquidações e movimento de preço"
          />

          <ApexStyleChart 
            type="divergent"
            title="Liquidações Divergentes (Long vs Short)"
            description="Visualização comparativa - Longs abaixo, Shorts acima da linha"
          />
        </div>

        <div className="mt-8 bg-slate-900/30 backdrop-blur border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">✨ Características do ApexCharts</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">✨</div>
              <h4 className="font-semibold text-white mb-1">Visual Premium</h4>
              <p className="text-sm text-slate-400">Gradientes, sombras e animações fluidas criam experiência profissional</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">📊</div>
              <h4 className="font-semibold text-white mb-1">30+ Tipos de Gráfico</h4>
              <p className="text-sm text-slate-400">Heatmaps, radial bars, treemaps, candlesticks e muito mais</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">🎨</div>
              <h4 className="font-semibold text-white mb-1">Temas Integrados</h4>
              <p className="text-sm text-slate-400">Dark/light mode, paletas prontas e customização total</p>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-purple-300 mb-3">💡 Como usar ApexCharts no seu projeto</h3>
          <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-slate-300">
{`// 1. Instalar
npm install apexcharts react-apexcharts

// 2. Importar e usar
import Chart from 'react-apexcharts';

const options = {
  series: [{
    name: 'Liquidações',
    data: [2.3, 3.1, 1.9]
  }],
  chart: { type: 'bar' },
  colors: ['#ef4444', '#22c55e'],
  theme: { mode: 'dark' }
};

<Chart options={options} series={options.series} />`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
