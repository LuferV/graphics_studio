import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';

// Dados simulados de liquidações
const liquidationData = [
  { time: '00:00', longLiq: 2.3, shortLiq: 1.8, total: 4.1, price: 98500 },
  { time: '01:00', longLiq: 3.1, shortLiq: 2.2, total: 5.3, price: 98300 },
  { time: '02:00', longLiq: 1.9, shortLiq: 3.5, total: 5.4, price: 97800 },
  { time: '03:00', longLiq: 4.2, shortLiq: 1.6, total: 5.8, price: 97200 },
  { time: '04:00', longLiq: 5.8, shortLiq: 2.1, total: 7.9, price: 96800 },
  { time: '05:00', longLiq: 3.4, shortLiq: 4.8, total: 8.2, price: 97400 },
  { time: '06:00', longLiq: 2.1, shortLiq: 6.2, total: 8.3, price: 98200 },
  { time: '07:00', longLiq: 1.5, shortLiq: 3.9, total: 5.4, price: 98800 },
  { time: '08:00', longLiq: 2.8, shortLiq: 2.4, total: 5.2, price: 98600 },
  { time: '09:00', longLiq: 4.5, shortLiq: 1.9, total: 6.4, price: 98100 },
  { time: '10:00', longLiq: 6.2, shortLiq: 2.6, total: 8.8, price: 97500 },
  { time: '11:00', longLiq: 8.9, shortLiq: 3.2, total: 12.1, price: 96900 },
  { time: '12:00', longLiq: 12.4, shortLiq: 4.1, total: 16.5, price: 95800 },
  { time: '13:00', longLiq: 9.2, shortLiq: 5.8, total: 15.0, price: 96400 },
  { time: '14:00', longLiq: 5.6, shortLiq: 7.3, total: 12.9, price: 97600 },
  { time: '15:00', longLiq: 3.8, shortLiq: 9.8, total: 13.6, price: 98900 },
  { time: '16:00', longLiq: 2.4, shortLiq: 11.2, total: 13.6, price: 99800 },
  { time: '17:00', longLiq: 1.9, shortLiq: 8.5, total: 10.4, price: 99400 },
  { time: '18:00', longLiq: 2.6, shortLiq: 5.4, total: 8.0, price: 99100 },
  { time: '19:00', longLiq: 3.2, shortLiq: 3.9, total: 7.1, price: 98700 },
  { time: '20:00', longLiq: 2.8, shortLiq: 2.8, total: 5.6, price: 98500 },
  { time: '21:00', longLiq: 2.1, shortLiq: 2.2, total: 4.3, price: 98600 },
  { time: '22:00', longLiq: 1.8, shortLiq: 1.9, total: 3.7, price: 98800 },
  { time: '23:00', longLiq: 1.5, shortLiq: 1.6, total: 3.1, price: 99000 },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur border border-slate-700 rounded-lg p-3 shadow-xl">
        <p className="text-slate-300 text-sm font-medium mb-2">{payload[0].payload.time}</p>
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              <span className="font-semibold">{entry.name}:</span> ${entry.value}M
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function LiquidationsRecharts() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📊</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Recharts</h1>
              <p className="text-slate-400">Biblioteca React nativa de gráficos compostos</p>
            </div>
          </div>
        </div>

        {/* Grid de gráficos */}
        <div className="space-y-6">
          {/* Gráfico 1: Barras Empilhadas */}
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white mb-1">Liquidações Long vs Short (Barras Empilhadas)</h2>
              <p className="text-sm text-slate-400">Volume de liquidações em milhões (USD) - BTC/USDT</p>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={liquidationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  label={{ value: 'Volume (M USD)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Bar 
                  dataKey="longLiq" 
                  stackId="a" 
                  fill="#ef4444" 
                  name="Long Liquidations"
                  radius={[0, 0, 0, 0]}
                />
                <Bar 
                  dataKey="shortLiq" 
                  stackId="a" 
                  fill="#22c55e" 
                  name="Short Liquidations"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico 2: Área com Linha de Preço */}
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white mb-1">Liquidações Totais + Preço BTC</h2>
              <p className="text-sm text-slate-400">Correlação entre volume de liquidações e movimento de preço</p>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={liquidationData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  yAxisId="left"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  label={{ value: 'Liquidações (M USD)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  label={{ value: 'Preço BTC (USD)', angle: 90, position: 'insideRight', fill: '#94a3b8' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="total" 
                  stroke="#f97316" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                  name="Total Liquidations"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="price" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={false}
                  name="BTC Price"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico 3: Barras Divergentes */}
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white mb-1">Liquidações Divergentes (Long vs Short)</h2>
              <p className="text-sm text-slate-400">Visualização comparativa - valores positivos (Longs) e negativos (Shorts)</p>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={liquidationData.map(d => ({
                ...d,
                longLiqNeg: -d.longLiq
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  label={{ value: 'Volume (M USD)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="square" />
                <Bar 
                  dataKey="longLiqNeg" 
                  fill="#ef4444" 
                  name="Long Liquidations"
                  radius={[4, 4, 4, 4]}
                />
                <Bar 
                  dataKey="shortLiq" 
                  fill="#22c55e" 
                  name="Short Liquidations"
                  radius={[4, 4, 4, 4]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 bg-slate-900/30 backdrop-blur border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">✨ Características do Recharts</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">⚛️</div>
              <h4 className="font-semibold text-white mb-1">React Nativo</h4>
              <p className="text-sm text-slate-400">Construído especificamente para React, componentes totalmente declarativos</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">🎨</div>
              <h4 className="font-semibold text-white mb-1">Composição Flexível</h4>
              <p className="text-sm text-slate-400">Combine diferentes tipos de gráficos facilmente (área + linha, barras + linha, etc.)</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-2xl mb-2">📱</div>
              <h4 className="font-semibold text-white mb-1">Responsivo</h4>
              <p className="text-sm text-slate-400">ResponsiveContainer se adapta automaticamente ao tamanho do container</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
