import React, { useState } from 'react';
import { 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Layers, Flame, TrendingDown, TrendingUp, DollarSign, Activity } from 'lucide-react';

// Dataset de altíssima densidade simulando o mercado de derivativos (Open Interest e Funding Rates)
const derivativesData = [
  { time: '00:00', price: 91200, openInterest: 18.2, fundingRate: 0.010, longShort: 1.12 },
  { time: '02:00', price: 91800, openInterest: 18.5, fundingRate: 0.012, longShort: 1.15 },
  { time: '04:00', price: 92400, openInterest: 19.1, fundingRate: 0.018, longShort: 1.22 },
  { time: '06:00', price: 93500, openInterest: 19.8, fundingRate: 0.025, longShort: 1.35 },
  { time: '08:00', price: 95000, openInterest: 21.0, fundingRate: 0.045, longShort: 1.48 },
  { time: '10:00', price: 96800, openInterest: 22.4, fundingRate: 0.065, longShort: 1.60 },
  { time: '12:00', price: 98500, openInterest: 24.1, fundingRate: 0.085, longShort: 1.75 }, // Alavancagem extrema
  { time: '13:00', price: 99400, openInterest: 25.2, fundingRate: 0.098, longShort: 1.88 },
  { time: '14:00', price: 94000, openInterest: 19.5, fundingRate: -0.015, longShort: 0.85 }, // Liquidação em cascata (Longs)
  { time: '15:00', price: 92500, openInterest: 18.8, fundingRate: -0.025, longShort: 0.90 },
  { time: '16:00', price: 91000, openInterest: 18.0, fundingRate: -0.040, longShort: 0.82 },
  { time: '18:00', price: 93200, openInterest: 18.6, fundingRate: 0.005, longShort: 1.02 },
  { time: '20:00', price: 94500, openInterest: 19.2, fundingRate: 0.010, longShort: 1.08 },
  { time: '22:00', price: 95800, openInterest: 19.9, fundingRate: 0.015, longShort: 1.14 },
];

const CoinglassTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isFundingPositive = data.fundingRate >= 0;

    return (
      <div className="bg-[#0f141c]/95 backdrop-blur-md border border-[#262f3f] p-3 rounded-xl shadow-2xl max-w-xs font-sans">
        <div className="border-b border-[#1e2530] pb-2 mb-2 flex justify-between items-center gap-4">
          <span className="text-xs font-bold text-slate-300">Hora: {data.time}</span>
          <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
            isFundingPositive ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
          }`}>
            Funding: {isFundingPositive ? '+' : ''}{(data.fundingRate * 100).toFixed(3)}%
          </span>
        </div>
        <div className="space-y-1.5 font-mono text-xs">
          <div className="flex justify-between items-center gap-4">
            <span className="text-slate-400">Preço BTC:</span>
            <span className="text-white font-bold">${data.price.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center gap-4">
            <span className="text-cyan-400">Open Interest:</span>
            <span className="text-cyan-400 font-bold">${data.openInterest.toFixed(1)}B</span>
          </div>
          <div className="flex justify-between items-center gap-4">
            <span className="text-purple-400">Long/Short Ratio:</span>
            <span className="text-purple-400 font-bold">{data.longShort.toFixed(2)}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function CoinglassAnalytics() {
  const [selectedExchange, setSelectedExchange] = useState('Agregado');

  const exchanges = ['Agregado', 'Binance', 'Bybit', 'OKX'];

  return (
    <div className="bg-[#0b0f17] border border-[#1a2230] rounded-2xl p-6 shadow-2xl font-sans">
      {/* Topbar do Estudo Coinglass */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b border-[#1a2230]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Coinglass Pro Mode
            </span>
            <span className="text-xs text-slate-500">• Dados de Derivativos e Alavancagem</span>
          </div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Open Interest (OI) Agregado & Taxas de Financiamento
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitoramento do volume total de contratos futuros não liquidados cruzado com o viés dos traders (Funding Bias).
          </p>
        </div>

        {/* Seletor de Exchanges */}
        <div className="flex items-center gap-1 bg-[#121824] p-1 rounded-xl border border-[#1a2230] max-w-full overflow-x-auto">
          {exchanges.map(exch => (
            <button
              key={exch}
              onClick={() => setSelectedExchange(exch)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                selectedExchange === exch 
                  ? 'bg-[#1e293b] text-white shadow' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {exch}
            </button>
          ))}
        </div>
      </div>

      {/* Estatísticas Rápidas do Painel Coinglass */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 my-4 bg-[#0e141f] rounded-xl px-4 border border-[#161f2e]">
        <div>
          <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
            <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[10px] uppercase font-bold">OI Total ({selectedExchange})</span>
          </div>
          <span className="text-base font-mono font-bold text-white block">
            {selectedExchange === 'Agregado' ? '$25.2 Bilhões' : selectedExchange === 'Binance' ? '$11.4 Bilhões' : '$8.2 Bilhões'}
          </span>
          <span className="text-[10px] text-emerald-400 font-bold">+4.5% nas últimas 24h</span>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[10px] uppercase font-bold">Funding Rate Médio</span>
          </div>
          <span className="text-base font-mono font-bold text-amber-400 block">
            +0.0150%
          </span>
          <span className="text-[10px] text-slate-500">Pagamento a cada 8h</span>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
            <Activity className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-[10px] uppercase font-bold">Long/Short Ratio</span>
          </div>
          <span className="text-base font-mono font-bold text-purple-400 block">
            1.14
          </span>
          <span className="text-[10px] text-purple-500">53.2% Longs</span>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
            <Layers className="w-3.5 h-3.5 text-rose-500" />
            <span className="text-[10px] uppercase font-bold">Liquidações em 24h</span>
          </div>
          <span className="text-base font-mono font-bold text-rose-500 block">
            $482.5 Milhões
          </span>
          <span className="text-[10px] text-rose-400">Pico às 14:00</span>
        </div>
      </div>

      {/* Viewport Principal do Gráfico Coinglass */}
      <div className="h-[380px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={derivativesData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid stroke="#161f2e" strokeDasharray="3 3" vertical={false} />
            
            <XAxis 
              dataKey="time" 
              stroke="#475569" 
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#1e293b' }}
            />

            {/* Eixo Esquerdo: Open Interest */}
            <YAxis 
              yAxisId="oi" 
              orientation="left" 
              stroke="#22d3ee"
              tick={{ fill: '#22d3ee', fontSize: 11 }}
              axisLine={{ stroke: '#1e293b' }}
              label={{ value: 'Open Interest (B USD)', angle: -90, position: 'insideLeft', fill: '#22d3ee', fontSize: 10 }}
              domain={[10, 30]}
            />

            {/* Eixo Direito: Preço */}
            <YAxis 
              yAxisId="price" 
              orientation="right" 
              stroke="#f8fafc"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#1e293b' }}
              domain={[85000, 105000]}
              tickFormatter={(v) => `$${v / 1000}k`}
            />

            <Tooltip content={<CoinglassTooltip />} />

            {/* Série de Barras: Open Interest com cores baseadas no Funding Rate */}
            <Bar 
              yAxisId="oi" 
              dataKey="openInterest" 
              name="Open Interest" 
              radius={[4, 4, 0, 0]}
              maxBarSize={45}
            >
              {derivativesData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.fundingRate >= 0.04 ? '#f59e0b' : entry.fundingRate < 0 ? '#ef4444' : '#06b6d4'} 
                  fillOpacity={0.85}
                />
              ))}
            </Bar>

            {/* Série de Linha: Preço do BTC */}
            <Line 
              yAxisId="price"
              type="monotone" 
              dataKey="price" 
              stroke="#3b82f6" 
              strokeWidth={3} 
              dot={{ r: 3, fill: '#0b0f17', stroke: '#3b82f6', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
              name="Preço BTC" 
            />

            {/* Série de Linha Secundária: Long/Short Ratio */}
            <Line 
              yAxisId="oi"
              type="monotone" 
              dataKey="longShort" 
              stroke="#c084fc" 
              strokeWidth={2}
              strokeDasharray="4 4" 
              dot={false}
              name="Long/Short Ratio" 
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legenda Explicativa de Cores */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-6 pt-3 border-t border-[#1a2230] text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#06b6d4]" />
          <span>OI (Funding Estável)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#f59e0b]" />
          <span>OI (Alavancagem / Funding Alto)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#ef4444]" />
          <span>OI (Funding Negativo / Cascata)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-0.5 bg-[#c084fc]" />
          <span>Long/Short Ratio</span>
        </div>
      </div>
    </div>
  );
}
