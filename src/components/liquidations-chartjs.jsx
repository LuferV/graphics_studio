import React, { useEffect, useRef } from 'react';
import * as Chart from 'chart.js';

// Registrar todos os componentes necessários do Chart.js
const { Chart: ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, BarController, LineController, Title, Tooltip, Legend, Filler } = Chart;
ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, BarController, LineController, Title, Tooltip, Legend, Filler);

// Dados simulados de liquidações
const liquidationData = {
  labels: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'],
  longLiq: [2.3, 3.1, 1.9, 4.2, 5.8, 3.4, 2.1, 1.5, 2.8, 4.5, 6.2, 8.9, 12.4, 9.2, 5.6, 3.8, 2.4, 1.9, 2.6, 3.2, 2.8, 2.1, 1.8, 1.5],
  shortLiq: [1.8, 2.2, 3.5, 1.6, 2.1, 4.8, 6.2, 3.9, 2.4, 1.9, 2.6, 3.2, 4.1, 5.8, 7.3, 9.8, 11.2, 8.5, 5.4, 3.9, 2.8, 2.2, 1.9, 1.6],
  price: [98500, 98300, 97800, 97200, 96800, 97400, 98200, 98800, 98600, 98100, 97500, 96900, 95800, 96400, 97600, 98900, 99800, 99400, 99100, 98700, 98500, 98600, 98800, 99000]
};

const ChartComponent = ({ type, title, description }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');
      
      // Destruir gráfico anterior se existir
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      let config;

      if (type === 'stacked') {
        config = {
          type: 'bar',
          data: {
            labels: liquidationData.labels,
            datasets: [
              {
                label: 'Long Liquidations',
                data: liquidationData.longLiq,
                backgroundColor: 'rgba(239, 68, 68, 0.8)',
                borderColor: 'rgba(239, 68, 68, 1)',
                borderWidth: 1
              },
              {
                label: 'Short Liquidations',
                data: liquidationData.shortLiq,
                backgroundColor: 'rgba(34, 197, 94, 0.8)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 1
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                stacked: true,
                grid: { color: 'rgba(51, 65, 85, 0.3)' },
                ticks: { color: '#94a3b8' }
              },
              y: {
                stacked: true,
                grid: { color: 'rgba(51, 65, 85, 0.3)' },
                ticks: { color: '#94a3b8' },
                title: { display: true, text: 'Volume (M USD)', color: '#94a3b8' }
              }
            },
            plugins: {
              legend: { labels: { color: '#94a3b8' } },
              tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#e2e8f0',
                bodyColor: '#cbd5e1',
                borderColor: '#475569',
                borderWidth: 1
              }
            }
          }
        };
      } else if (type === 'mixed') {
        const totalLiq = liquidationData.longLiq.map((v, i) => v + liquidationData.shortLiq[i]);
        
        config = {
          type: 'bar',
          data: {
            labels: liquidationData.labels,
            datasets: [
              {
                type: 'bar',
                label: 'Total Liquidations',
                data: totalLiq,
                backgroundColor: 'rgba(249, 115, 22, 0.6)',
                borderColor: 'rgba(249, 115, 22, 1)',
                borderWidth: 1,
                yAxisID: 'y'
              },
              {
                type: 'line',
                label: 'BTC Price',
                data: liquidationData.price,
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4,
                yAxisID: 'y1'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
              mode: 'index',
              intersect: false
            },
            scales: {
              x: {
                grid: { color: 'rgba(51, 65, 85, 0.3)' },
                ticks: { color: '#94a3b8' }
              },
              y: {
                type: 'linear',
                display: true,
                position: 'left',
                grid: { color: 'rgba(51, 65, 85, 0.3)' },
                ticks: { color: '#94a3b8' },
                title: { display: true, text: 'Liquidações (M USD)', color: '#94a3b8' }
              },
              y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: { color: '#94a3b8' },
                title: { display: true, text: 'Preço BTC (USD)', color: '#94a3b8' }
              }
            },
            plugins: {
              legend: { labels: { color: '#94a3b8' } },
              tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#e2e8f0',
                bodyColor: '#cbd5e1',
                borderColor: '#475569',
                borderWidth: 1
              }
            }
          }
        };
      } else if (type === 'divergent') {
        config = {
          type: 'bar',
          data: {
            labels: liquidationData.labels,
            datasets: [
              {
                label: 'Long Liquidations',
                data: liquidationData.longLiq.map(v => -v),
                backgroundColor: 'rgba(239, 68, 68, 0.8)',
                borderColor: 'rgba(239, 68, 68, 1)',
                borderWidth: 1
              },
              {
                label: 'Short Liquidations',
                data: liquidationData.shortLiq,
                backgroundColor: 'rgba(34, 197, 94, 0.8)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 1
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                grid: { color: 'rgba(51, 65, 85, 0.3)' },
                ticks: { color: '#94a3b8' }
              },
              y: {
                grid: { color: 'rgba(51, 65, 85, 0.3)' },
                ticks: { color: '#94a3b8' },
                title: { display: true, text: 'Volume (M USD)', color: '#94a3b8' }
              }
            },
            plugins: {
              legend: { labels: { color: '#94a3b8' } },
              tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#e2e8f0',
                bodyColor: '#cbd5e1',
                borderColor: '#475569',
                borderWidth: 1,
                callbacks: {
                  label: function(context) {
                    let label = context.dataset.label || '';
                    if (label) {
                      label += ': ';
                    }
                    label += Math.abs(context.parsed.y).toFixed(1) + 'M USD';
                    return label;
                  }
                }
              }
            }
          }
        };
      }

      chartInstance.current = new ChartJS(ctx, config);
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [type]);

  return (
    <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-white mb-1">{title}</h2>
        <p className="text-sm text-slate-400">{description}</p>
      </div>
      <div style={{ height: '350px' }}>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};

export default function LiquidationsChartJS() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📈</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Chart.js</h1>
              <p className="text-slate-400">Biblioteca JavaScript mais popular para gráficos</p>
            </div>
          </div>
        </div>

        {/* Grid de gráficos */}
        <div className="space-y-6">
          <ChartComponent 
            type="stacked"
            title="Liquidações Long vs Short (Barras Empilhadas)"
            description="Volume de liquidações em milhões (USD) - BTC/USDT"
          />

          <ChartComponent 
            type="mixed"
            title="Liquidações Totais + Preço BTC (Gráfico Misto)"
            description="Correlação entre volume de liquidações e movimento de preço"
          />

          <ChartComponent 
            type="divergent"
            title="Liquidações Divergentes (Long vs Short)"
            description="Visualização comparativa - valores positivos (Shorts) e negativos (Longs)"
          />
        </div>

        {/* Features */}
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
              <p className="text-sm text-slate-400">Funciona com qualquer framework (React, Vue, Angular) ou JavaScript puro</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
