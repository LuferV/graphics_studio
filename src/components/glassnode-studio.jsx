import React, { useState } from 'react';
import { 
  ComposedChart, 
  Line, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceArea,
  ReferenceLine
} from 'recharts';
import { Sliders, Eye, EyeOff, Info, TrendingUp, AlertTriangle } from 'lucide-react';

// Dataset denso simulando um ciclo macro de estudo on-chain (2023 - 2026)
const macroCycleData = [
  { date: 'Jan 23', price: 16500, zScore: -0.15, nupl: -0.10, label: 'Capitulação' },
  { date: 'Fev 23', price: 23400, zScore: 0.45, nupl: 0.15, label: 'Recuperação' },
  { date: 'Mar 23', price: 28000, zScore: 0.85, nupl: 0.28, label: 'Otimismo' },
  { date: 'Mai 23', price: 27200, zScore: 0.72, nupl: 0.25, label: 'Consolidação' },
  { date: 'Jul 23', price: 31000, zScore: 1.10, nupl: 0.35, label: 'Expansão' },
  { date: 'Set 23', price: 26800, zScore: 0.65, nupl: 0.20, label: 'Re-acumulação' },
  { date: 'Nov 23', price: 37500, zScore: 1.45, nupl: 0.42, label: 'Aceleração' },
  { date: 'Jan 24', price: 42500, zScore: 1.85, nupl: 0.50, label: 'Pré-Halving' },
  { date: 'Mar 24', price: 73000, zScore: 3.20, nupl: 0.68, label: 'Euforia Inicial' },
  { date: 'Mai 24', price: 61000, zScore: 2.10, nupl: 0.52, label: 'Correção' },
  { date: 'Jul 24', price: 67500, zScore: 2.45, nupl: 0.58, label: 'Rebote' },
  { date: 'Set 24', price: 58000, zScore: 1.70, nupl: 0.45, label: 'Suporte Macro' },
  { date: 'Nov 24', price: 82000, zScore: 3.50, nupl: 0.72, label: 'Rompimento' },
  { date: 'Jan 25', price: 95000, zScore: 4.10, nupl: 0.78, label: 'Sobrecompra' },
  { date: 'Mar 25', price: 104000, zScore: 4.85, nupl: 0.83, label: 'Pico de Ciclo' },
  { date: 'Mai 25', price: 89000, zScore: 3.40, nupl: 0.65, label: 'Distribuição' },
  { date: 'Jul 25', price: 93500, zScore: 3.75, nupl: 0.69, label: 'Topo Duplo' },
  { date: 'Set 25', price: 76000, zScore: 2.20, nupl: 0.48, label: 'Fase Urso' },
  { date: 'Nov 25', price: 64000, zScore: 1.30, nupl: 0.32, label: 'Desalavancagem' },
  { date: 'Jan 26', price: 52000, zScore: 0.40, nupl: 0.12, label: 'Capitulação Secundária' },
  { date: 'Mar 26', price: 59000, zScore: 0.65, nupl: 0.22, label: 'Acumulação' },
  { date: 'Mai 26', price: 84000, zScore: 2.10, nupl: 0.55, label: 'Novo Ciclo' },
];

const GlassnodeTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#0b0e14]/95 backdrop-blur-md border border-[#232a3b] p-3 rounded-xl shadow-2xl max-w-xs">
        <div className="flex items-center justify-between gap-4 border-b border-[#1e2430] pb-2 mb-2">
          <span className="text-xs font-bold text-slate-300">{data.date}</span>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
            {data.label}
          </span>
        </div>
        <div className="space-y-1.5 font-mono text-xs">
          <div className="flex justify-between items-center gap-4">
            <span className="text-slate-400">Preço BTC:</span>
            <span className="text-white font-bold">${data.price.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center gap-4">
            <span className="text-[#f7931a]">MVRV Z-Score:</span>
            <span className={`font-bold ${data.zScore > 4 ? 'text-rose-500 animate-pulse' : data.zScore < 0 ? 'text-emerald-400' : 'text-[#f7931a]'}`}>
              {data.zScore.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between items-center gap-4">
            <span className="text-blue-400">NUPL:</span>
            <span className="text-blue-400 font-bold">
              {(data.nupl * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function GlassnodeStudio() {
  const [showZScore, setShowZScore] = useState(true);
  const [showNUPL, setShowNUPL] = useState(true);
  const [showBands, setShowBands] = useState(true);

  return (
    <div className="bg-[#0b0e14] border border-[#1e2430] rounded-2xl p-6 shadow-2xl font-sans">
      {/* Cabeçalho Analítico Glassnode */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#1e2430]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#f7931a]/10 text-[#f7931a] border border-[#f7931a]/20">
              Glassnode Pro Tier
            </span>
            <span className="text-xs text-slate-500">• Estudo de Ciclo Macro</span>
          </div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Bitcoin: MVRV Z-Score & NUPL Overlays
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Identificação institucional de extremos de mercado medindo o desvio entre valor de mercado e valor realizado.
          </p>
        </div>

        {/* Toggles Interativos de Estudo */}
        <div className="flex items-center gap-2 bg-[#121620] p-1.5 rounded-xl border border-[#1e2430] self-stretch md:self-auto justify-end">
          <button 
            onClick={() => setShowZScore(!showZScore)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              showZScore ? 'bg-[#f7931a]/15 text-[#f7931a] border border-[#f7931a]/30' : 'text-slate-500 hover:text-slate-400'
            }`}
          >
            {showZScore ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Z-Score
          </button>
          <button 
            onClick={() => setShowNUPL(!showNUPL)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              showNUPL ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' : 'text-slate-500 hover:text-slate-400'
            }`}
          >
            {showNUPL ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            NUPL
          </button>
          <button 
            onClick={() => setShowBands(!showBands)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              showBands ? 'bg-slate-800 text-slate-300' : 'text-slate-500 hover:text-slate-400'
            }`}
            title="Mostrar Zonas de Risco"
          >
            <Sliders className="w-3.5 h-3.5" />
            Zonas
          </button>
        </div>
      </div>

      {/* Grid de Informações de Estudo em Tempo Real */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 bg-[#0e1219] rounded-xl px-4 my-4 border border-[#161b26]">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Z-Score Atual</span>
          <span className="text-sm font-mono font-bold text-[#f7931a]">2.10 (Neutro/Bull)</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 block">NUPL do Mercado</span>
          <span className="text-sm font-mono font-bold text-blue-400">55.0% (Otimismo)</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Risco de Extremo</span>
          <span className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-1">
            Baixo (Longe do Pico)
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Média Histórica Topo</span>
          <span className="text-sm font-mono font-bold text-rose-500">Z-Score &gt; 4.5</span>
        </div>
      </div>

      {/* Viewport de Gráfico de Estudo Composto */}
      <div className="h-[400px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={macroCycleData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid stroke="#161b26" strokeDasharray="3 3" vertical={false} />
            
            {/* Eixo X */}
            <XAxis 
              dataKey="date" 
              stroke="#4b5563" 
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#1e2430' }}
            />

            {/* Eixo Esquerdo: Preço BTC */}
            <YAxis 
              yAxisId="price" 
              orientation="left" 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#1e2430' }}
              tickFormatter={(v) => `$${v / 1000}k`}
              domain={[10000, 115000]}
            />

            {/* Eixo Direito: Z-Score e NUPL */}
            <YAxis 
              yAxisId="metric" 
              orientation="right" 
              stroke="#f7931a"
              tick={{ fill: '#f7931a', fontSize: 11 }}
              axisLine={{ stroke: '#1e2430' }}
              domain={[-1, 6]}
            />

            {/* Shaded Areas (Zonas de Risco Glassnode) */}
            {showBands && (
              <>
                {/* Zona Vermelha: Euforia/Pico */}
                <ReferenceArea 
                  yAxisId="metric" 
                  y1={4.0} 
                  y2={6.0} 
                  fill="#ef4444" 
                  fillOpacity={0.08}
                  label={{ value: 'Zona de Topo Macro (Risco Crítico)', position: 'insideTopLeft', fill: '#fca5a5', fontSize: 10, fontWeight: 'bold' }}
                />
                {/* Zona Verde: Acumulação/Fundo */}
                <ReferenceArea 
                  yAxisId="metric" 
                  y1={-1.0} 
                  y2={0.1} 
                  fill="#22c55e" 
                  fillOpacity={0.08}
                  label={{ value: 'Zona de Acumulação / Subvalorizado', position: 'insideBottomLeft', fill: '#86efac', fontSize: 10, fontWeight: 'bold' }}
                />
                {/* Linha Neutra */}
                <ReferenceLine yAxisId="metric" y={0} stroke="#4b5563" strokeDasharray="4 4" />
              </>
            )}

            <Tooltip content={<GlassnodeTooltip />} />

            {/* Série 1: Área de NUPL sob a curva */}
            {showNUPL && (
              <Area 
                yAxisId="metric"
                type="monotone" 
                dataKey="nupl" 
                fill="#3b82f6" 
                fillOpacity={0.15} 
                stroke="#3b82f6" 
                strokeWidth={1.5}
                strokeDasharray="5 5"
                name="NUPL" 
              />
            )}

            {/* Série 2: Linha do MVRV Z-Score */}
            {showZScore && (
              <Line 
                yAxisId="metric"
                type="monotone" 
                dataKey="zScore" 
                stroke="#f7931a" 
                strokeWidth={3} 
                dot={{ r: 3, fill: '#0b0e14', stroke: '#f7931a', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#f7931a', stroke: '#fff', strokeWidth: 2 }}
                name="MVRV Z-Score" 
              />
            )}

            {/* Série 3: Preço do BTC */}
            <Line 
              yAxisId="price"
              type="monotone" 
              dataKey="price" 
              stroke="#e2e8f0" 
              strokeWidth={2} 
              dot={false}
              name="Preço BTC" 
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Nota Explicativa de Estudo */}
      <div className="mt-4 bg-[#121620] border border-[#1e2430] rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 leading-relaxed">
          <strong>Guia de Leitura On-Chain:</strong> O <span className="text-[#f7931a]">MVRV Z-Score</span> avalia quando o Bitcoin está sobrevalorizado ou subvalorizado em relação ao seu "valor justo" (realized cap). Historicamente, valores acima de <strong>4.0</strong> indicam topos de ciclo iminentes, enquanto quedas abaixo de <strong>0.1</strong> representam excelentes oportunidades geracionais de compra.
        </p>
      </div>
    </div>
  );
}
