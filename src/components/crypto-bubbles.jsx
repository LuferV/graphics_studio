import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { RefreshCw } from 'lucide-react';

const STABLECOINS = ['usdt', 'usdc', 'dai', 'fdusd', 'usdd', 'frax', 'tusd', 'gusd', 'pyusd', 'usde'];

export default function CryptoBubbles() {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('24h');
  const [topCount, setTopCount] = useState(200);
  const [nextUpdate, setNextUpdate] = useState(300); // 5 mins in seconds

  const REFRESH_MS = 5 * 60 * 1000;

  const PERIOD_KEYS = {
    '1h': 'price_change_percentage_1h_in_currency',
    '24h': 'price_change_percentage_24h_in_currency',
    '7d': 'price_change_percentage_7d_in_currency',
    '30d': 'price_change_percentage_30d_in_currency'
  };

  const getActivePct = (d, p = period) => d[PERIOD_KEYS[p]] || 0;

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1&sparkline=false&price_change_percentage=1h,24h,7d,30d`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      let json = await res.json();
      
      // Filter out stablecoins
      json = json.filter(coin => !STABLECOINS.includes(coin.symbol.toLowerCase()));
      
      setData(json.slice(0, topCount));
      setNextUpdate(300);
    } catch (e) {
      console.error(e);
      setError('Erro ao carregar dados do CoinGecko. Limite de requisições excedido ou problema de conexão.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNextUpdate(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchData();
  }, [topCount]);

  useEffect(() => {
    if (!svgRef.current || data.length === 0 || loading) return;

    const width = containerRef.current.clientWidth;
    const height = Math.max(500, width * 0.65);
    
    const svg = d3.select(svgRef.current)
      .attr('viewBox', [0, 0, width, height])
      .attr('width', '100%')
      .attr('height', height);

    svg.selectAll('*').remove(); // Clear previous render

    // Add glow filter definitions
    const defs = svg.append('defs');
    
    // Green Glow
    const filterGreen = defs.append('filter').attr('id', 'glow-green').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
    filterGreen.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    filterGreen.append('feComposite').attr('in', 'SourceGraphic').attr('in2', 'blur').attr('operator', 'over');
    
    // Red Glow
    const filterRed = defs.append('filter').attr('id', 'glow-red').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
    filterRed.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    filterRed.append('feComposite').attr('in', 'SourceGraphic').attr('in2', 'blur').attr('operator', 'over');

    const maxPct = d3.max(data, d => Math.abs(getActivePct(d)));
    const minPct = 0; // Absolute variation minimum

    const rScale = d3.scaleSqrt()
      .domain([minPct, maxPct])
      .range([18, Math.min(width * 0.12, 80)]); // Min 18px, Max 80px based on variation

    const nodes = data.map(d => {
      const pct = getActivePct(d);
      return {
        ...d,
        r: rScale(Math.abs(pct)),
        x: width / 2 + (Math.random() - 0.5) * 200,
        y: height / 2 + (Math.random() - 0.5) * 200,
        pct: pct
      };
    });

    const getColor = (pct) => {
      const abs = Math.abs(pct);
      if (pct >= 0) {
        if (abs > 10) return '#16a34a'; // intense green
        if (abs > 5) return '#22c55e';
        return '#4ade80'; // soft green
      } else {
        if (abs > 10) return '#dc2626'; // intense red
        if (abs > 5) return '#ef4444';
        return '#f87171'; // soft red
      }
    };

    const simulation = d3.forceSimulation(nodes)
      .force('x', d3.forceX(width / 2).strength(0.03))
      .force('y', d3.forceY(height / 2).strength(0.03))
      .force('collide', d3.forceCollide(d => d.r + 3).strength(0.8).iterations(2))
      .alphaDecay(0.02)
      .on('tick', ticked);

    // Create a group for panning/zooming if wanted later, but for now just center
    const g = svg.append('g');

    const node = g.selectAll('.bubble')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'bubble')
      .style('cursor', 'pointer')
      .on('mouseenter', function (event, d) {
        // Floating hover effect
        d3.select(this).transition().duration(200).attr('transform', `translate(${d.x},${d.y - 10}) scale(1.05)`);
        d3.select(this).select('circle').attr('stroke', '#fff').attr('stroke-width', 2);
        
        // Show tooltip logic could go here or using state
        setTooltip({
          visible: true,
          x: event.clientX,
          y: event.clientY,
          data: d
        });
      })
      .on('mousemove', function (event) {
        setTooltip(prev => ({ ...prev, x: event.clientX, y: event.clientY }));
      })
      .on('mouseleave', function (event, d) {
        d3.select(this).transition().duration(200).attr('transform', `translate(${d.x},${d.y}) scale(1)`);
        d3.select(this).select('circle').attr('stroke', 'rgba(255,255,255,0.15)').attr('stroke-width', 1);
        setTooltip(prev => ({ ...prev, visible: false }));
      });

    node.append('circle')
      .attr('r', d => d.r)
      .attr('fill', d => getColor(d.pct))
      .attr('stroke', 'rgba(255,255,255,0.15)')
      .attr('stroke-width', 1)
      .attr('fill-opacity', 0.85)
      .attr('filter', d => d.pct >= 0 ? 'url(#glow-green)' : 'url(#glow-red)');

    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('dy', d => d.r > 25 ? '-0.4em' : '0')
      .attr('fill', '#fff')
      .attr('font-size', d => Math.min(d.r * 0.45, 14) + 'px')
      .attr('font-weight', 'bold')
      .attr('pointer-events', 'none')
      .style('text-shadow', '0px 2px 4px rgba(0,0,0,0.5)')
      .text(d => d.symbol.toUpperCase());

    node.filter(d => d.r > 28).append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('dy', '1em')
      .attr('fill', 'rgba(255,255,255,0.9)')
      .attr('font-size', d => Math.min(d.r * 0.3, 11) + 'px')
      .attr('pointer-events', 'none')
      .text(d => {
        if (d.pct === undefined || d.pct === null) return '';
        return `${d.pct >= 0 ? '+' : ''}${d.pct.toFixed(1)}%`;
      });

    function ticked() {
      // Keep nodes within bounds
      nodes.forEach(d => {
        d.x = Math.max(d.r, Math.min(width - d.r, d.x));
        d.y = Math.max(d.r, Math.min(height - d.r, d.y));
      });
      // Do not update transform if hovering to avoid jitter
      node.attr('transform', function(d) {
        // Only apply if not scaled via hover (rough check by looking at active transitions)
        const active = d3.active(this);
        if(!active) return `translate(${d.x},${d.y})`;
        return d3.select(this).attr('transform');
      });
    }

    return () => simulation.stop();
  }, [data, period, loading]);

  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, data: null });

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#0b0e14] border border-slate-800">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Crypto Bubbles <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">Live</span>
          </h2>
          <p className="text-xs text-slate-400">Excluindo stablecoins • Top {topCount} Volume</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Top Count Selector */}
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
            {[20, 50, 100, 200].map(c => (
              <button
                key={c}
                onClick={() => setTopCount(c)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  topCount === c 
                    ? 'bg-slate-700 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                Top {c}
              </button>
            ))}
          </div>

          {/* Period Selector */}
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
            {['1h', '24h', '7d', '30d'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  period === p 
                    ? 'bg-slate-700 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button 
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{Math.floor(nextUpdate / 60)}:{(nextUpdate % 60).toString().padStart(2, '0')}</span>
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div 
        ref={containerRef} 
        className="w-full rounded-2xl border border-slate-800 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-[#030712] to-black"
        style={{ minHeight: '500px' }}
      >
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
            <div className="bg-rose-500/10 border border-rose-500/50 text-rose-400 p-4 rounded-xl max-w-sm text-center">
              <p className="text-sm">{error}</p>
              <button onClick={fetchData} className="mt-3 px-4 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 rounded-lg text-xs font-bold">Tentar Novamente</button>
            </div>
          </div>
        )}

        {loading && !data.length && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] z-10">
            <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-300">Construindo Universo Cripto...</p>
          </div>
        )}

        <svg ref={svgRef} className="block w-full h-full" />

        {/* Custom Tooltip Centered */}
        {tooltip.visible && tooltip.data && (
          <div 
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none bg-slate-900/95 border border-slate-700 p-4 rounded-xl shadow-2xl shadow-black/80 backdrop-blur-md flex flex-col gap-3 min-w-[220px]"
          >
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <img src={tooltip.data.image} alt={tooltip.data.name} className="w-6 h-6 rounded-full" />
                <span className="font-bold text-slate-100 text-lg">{tooltip.data.name}</span>
              </div>
              <span className="text-xs text-slate-400 font-mono uppercase bg-slate-800 px-2 py-1 rounded">{tooltip.data.symbol}</span>
            </div>
            
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Preço</span>
                <span className="font-mono text-slate-100 font-medium">${tooltip.data.current_price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
              </div>
              <div className="flex justify-between items-center bg-slate-800/50 p-1.5 rounded">
                <span className="text-slate-400">Variação ({period})</span>
                <span className={`font-mono font-bold text-base ${getActivePct(tooltip.data) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {getActivePct(tooltip.data) > 0 ? '+' : ''}{getActivePct(tooltip.data)?.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-800/80 text-xs">
                <span className="text-slate-500">Market Cap</span>
                <span className="text-slate-300 font-mono">${(tooltip.data.market_cap / 1e9).toFixed(2)}B</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
