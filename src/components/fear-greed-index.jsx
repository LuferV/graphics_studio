import React, { useEffect, useState } from 'react';
import { RefreshCw, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';

// Piecewise linear interpolation for VIX -> Fear & Greed Index
function getFearGreedFromVix(vix) {
  // Mapping based on user provided table:
  // <= 15: 75-95
  // 15-20: 55-65 (will map 15->75 to connect, or just 15->65? Let's connect continuously)
  // Let's build a continuous mapping inspired by the table:
  if (vix <= 10) return 95;
  if (vix <= 15) return 95 - ((vix - 10) / 5) * 20; // 10->95, 15->75
  if (vix <= 20) return 75 - ((vix - 15) / 5) * 20; // 15->75, 20->55
  if (vix <= 25) return 55 - ((vix - 20) / 5) * 17; // 20->55, 25->38
  if (vix <= 35) return 38 - ((vix - 25) / 10) * 20; // 25->38, 35->18
  if (vix <= 40) return 18 - ((vix - 35) / 5) * 8; // 35->18, 40->10
  return Math.max(0, 10 - ((vix - 40) / 10) * 5); // 40->10, 50->5
}

function getZone(val) {
  if (val < 25) return { label: 'Extremo Medo', color: '#c0392b' };
  if (val < 45) return { label: 'Medo', color: '#e67e22' };
  if (val < 55) return { label: 'Neutro', color: '#95a5a6' };
  if (val < 75) return { label: 'Ganância', color: '#27ae60' };
  return { label: 'Extrema Ganância', color: '#1a6b3c' };
}

export default function FearGreedIndex() {
  const [data, setData] = useState({
    fgIndex: 50,
    vixCurrent: 0,
    vixChange: 0,
    sp500Current: 0,
    sp500Change: 0,
    updatedAt: new Date()
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchYahooFinance = async (symbol) => {
    // We use allOrigins as a public CORS proxy to call Yahoo Finance directly from frontend
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=2d`;
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    
    const res = await fetch(proxyUrl);
    if (!res.ok) throw new Error('Proxy network response was not ok');
    
    const proxyData = await res.json();
    const yahooData = JSON.parse(proxyData.contents);
    
    const result = yahooData.chart.result[0];
    const meta = result.meta;
    const closes = result.indicators.quote[0].close;
    
    const current = meta.regularMarketPrice;
    const previousClose = meta.chartPreviousClose;
    const change = current && previousClose ? ((current - previousClose) / previousClose) * 100 : 0;
    
    return { current, change };
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Tentar buscar da Vercel Serverless Function Oficial da CNN
      try {
        const cnnRes = await fetch('/api/cnn-fear-greed');
        if (cnnRes.ok) {
          const cnnData = await cnnRes.json();
          // CNN Data returns { score, previous_close, ... }
          setData({
            fgIndex: Math.round(cnnData.score),
            vixCurrent: cnnData.previous_close || 0, // Fallback fields
            vixChange: 0,
            sp500Current: 0, 
            sp500Change: 0,
            updatedAt: new Date(),
            isOfficial: true
          });
          setLoading(false);
          return; // Sucesso, sai da função
        }
      } catch (err) {
        console.warn('Vercel API falhou (provavelmente rodando em Vite puro local). Usando fallback sintético.');
      }

      // 2. Fallback: Buscar VIX e GSPC via proxy público se a API Vercel não responder
      const [vixData, spData] = await Promise.all([
        fetchYahooFinance('^VIX'),
        fetchYahooFinance('^GSPC')
      ]);

      const fgIndexValue = Math.round(getFearGreedFromVix(vixData.current));

      setData({
        fgIndex: fgIndexValue,
        vixCurrent: vixData.current,
        vixChange: vixData.change,
        sp500Current: spData.current,
        sp500Change: spData.change,
        updatedAt: new Date(),
        isOfficial: false
      });
    } catch (e) {
      console.error('Error fetching market data:', e);
      setError('Falha ao obter dados do Yahoo Finance. O proxy pode estar indisponível.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5 * 60 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, []);

  const val = data.fgIndex;
  const zone = getZone(val);

  // Gauge SVG math
  const polar = (deg, r) => {
    const a = (deg - 90) * Math.PI / 180;
    return [190 + r * Math.cos(a), 185 + r * Math.sin(a)];
  };

  const arcPath = (s, e) => {
    const a1 = (s / 100) * 180 - 180, a2 = (e / 100) * 180 - 180;
    const [ox1, oy1] = polar(a1, 158), [ox2, oy2] = polar(a2, 158);
    const [ix1, iy1] = polar(a1, 100), [ix2, iy2] = polar(a2, 100);
    const lg = (a2 - a1) > 90 ? 1 : 0;
    return `M${ox1},${oy1} A158,158 0 ${lg} 1 ${ox2},${oy2} L${ix2},${iy2} A100,100 0 ${lg} 0 ${ix1},${iy1} Z`;
  };

  // Pre-calculate ticks
  const ticks = [];
  for (let v = 0; v <= 100; v += 5) {
    const ang = (v / 100) * 180 - 180;
    const maj = v % 25 === 0;
    const [x1, y1] = polar(ang, 98);
    const [x2, y2] = polar(ang, maj ? 90 : 94);
    ticks.push({ x1, y1, x2, y2, maj, val: v });
  }

  // Pre-calculate labels
  const labels = [0, 25, 45, 55, 75, 100].map(v => {
    const ang = (v / 100) * 180 - 180;
    const [x, y] = polar(ang, 86);
    return { x, y, v };
  });

  const needleAngle = (val / 100) * 180 - 180 + 90;

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#0b0e14] p-6 text-slate-100 rounded-2xl border border-slate-800 relative">
      
      {/* Absolute top controls */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <h2 className="text-lg font-bold flex items-center gap-2">
          Fear & Greed Index
          {data.isOfficial ? (
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">Oficial CNN</span>
          ) : (
            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">VIX Synthetic (Fallback)</span>
          )}
        </h2>
        <button 
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-all disabled:opacity-50 border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </button>
      </div>

      <div className="flex flex-col items-center w-full max-w-lg mt-12">
        {/* Gauge Chart */}
        <div className="w-full max-w-[420px] relative">
          <svg viewBox="0 0 380 210" className="w-full overflow-visible">
            {/* Zones */}
            <path d={arcPath(0, 25)} fill="#c0392b" />
            <path d={arcPath(25, 45)} fill="#e67e22" />
            <path d={arcPath(45, 55)} fill="#95a5a6" />
            <path d={arcPath(55, 75)} fill="#27ae60" />
            <path d={arcPath(75, 100)} fill="#1a6b3c" />
            
            {/* Active highlight trail */}
            <path d={arcPath(0, val)} fill="rgba(255,255,255,0.12)" style={{ transition: 'all 1s ease' }} />

            {/* Ticks */}
            {ticks.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="rgba(255,255,255,0.3)" strokeWidth={t.maj ? 1.5 : 0.8} />
            ))}

            {/* Labels */}
            {labels.map((l, i) => (
              <text key={i} x={l.x} y={l.y} textAnchor="middle" fill="#64748b" fontSize="9" dominantBaseline="middle">
                {l.v}
              </text>
            ))}

            {/* Needle */}
            <g style={{ transform: `rotate(${needleAngle}deg)`, transformOrigin: '190px 185px', transition: 'transform 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
              <line x1="190" y1="185" x2="190" y2="34" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="190" cy="185" r="7" fill="#f8fafc" />
              <circle cx="190" cy="185" r="4" fill="#0b0e14" />
            </g>
          </svg>
        </div>

        {/* Index Value */}
        <div className="text-center mt-4 mb-10">
          <div className="text-6xl font-bold font-mono tracking-tighter" style={{ color: zone.color }}>
            {val}
          </div>
        </div>

        {/* Index Reference Legend */}
        <div className="w-full mt-6 flex flex-col gap-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-xs text-slate-400 font-bold uppercase mb-1 text-center tracking-wider">Referência do Índice</span>
          <div className="flex flex-col sm:flex-row w-full rounded-lg overflow-hidden h-6 text-[10px] font-bold text-white/90 shadow-inner">
            <div className="flex-1 bg-[#c0392b] flex items-center justify-center" title="0-25">0-25</div>
            <div className="flex-1 bg-[#e67e22] flex items-center justify-center" title="25-45">25-45</div>
            <div className="flex-1 bg-[#95a5a6] flex items-center justify-center" title="45-55">45-55</div>
            <div className="flex-1 bg-[#27ae60] flex items-center justify-center" title="55-75">55-75</div>
            <div className="flex-1 bg-[#1a6b3c] flex items-center justify-center" title="75-100">75-100</div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 px-1">
            <div className="w-1/5 text-center leading-tight">Extremo<br/>Medo</div>
            <div className="w-1/5 text-center leading-tight">Medo</div>
            <div className="w-1/5 text-center leading-tight">Neutro</div>
            <div className="w-1/5 text-center leading-tight">Ganância</div>
            <div className="w-1/5 text-center leading-tight">Extrema<br/>Ganância</div>
          </div>
        </div>
        
        {error && (
          <div className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2 rounded w-full text-center">
            {error}
          </div>
        )}

      </div>
    </div>
  );
}
