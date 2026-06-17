import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { RefreshCw, TrendingUp } from 'lucide-react';

const ASSETS = [
  { id: 'BTC-USD', name: 'Bitcoin', color: '#f97316' }, // Orange
  { id: '^GSPC', name: 'S&P 500', color: '#22c55e' }, // Green
  { id: '^IXIC', name: 'Nasdaq', color: '#3b82f6' }, // Blue
  { id: 'GC=F', name: 'Ouro', color: '#eab308' } // Yellow
];

const PERIODS = [
  { id: '1W', label: 'Semanal', range: '7d', interval: '1h' },
  { id: '1M', label: 'Mensal', range: '1mo', interval: '1d' },
  { id: '1Y', label: 'Anual', range: '1y', interval: '1d' }
];

export default function MarketCorrelation() {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCachedData, setIsCachedData] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('1Y');

  const fetchHistory = async (symbol, range, interval) => {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=${interval}&range=${range}`;
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    
    const res = await fetch(proxyUrl);
    if (!res.ok) throw new Error(`Proxy error for ${symbol}`);
    const json = await res.json();
    const yahooData = JSON.parse(json.contents);
    
    if (!yahooData.chart.result) return [];
    
    const result = yahooData.chart.result[0];
    const timestamps = result.timestamp || [];
    const closes = result.indicators.quote[0].close || [];
    
    const series = [];
    for (let i = 0; i < timestamps.length; i++) {
      if (closes[i] !== null && closes[i] !== undefined) {
        series.push({
          time: timestamps[i] * 1000,
          price: closes[i]
        });
      }
    }
    return series;
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    setIsCachedData(false);

    const periodConfig = PERIODS.find(p => p.id === selectedPeriod);
    const cacheKey = `market_performance_cache_${selectedPeriod}`;

    try {
      const promises = ASSETS.map(asset => fetchHistory(asset.id, periodConfig.range, periodConfig.interval));
      const results = await Promise.all(promises);

      const btcSeries = results[0];
      const sp500Series = results[1];
      const nasdaqSeries = results[2];
      const goldSeries = results[3];

      if (btcSeries.length === 0) throw new Error("Dados do Bitcoin vazios.");

      const merged = [];
      let idxs = [0, 0, 0, 0]; 
      let lastKnown = [
        btcSeries[0].price,
        sp500Series[0]?.price || 1,
        nasdaqSeries[0]?.price || 1,
        goldSeries[0]?.price || 1
      ];

      for (let i = 0; i < btcSeries.length; i++) {
        const btcPoint = btcSeries[i];
        const currentTime = btcPoint.time;

        for (let j = 1; j < 4; j++) {
          const series = results[j];
          if (!series || series.length === 0) continue;
          while (idxs[j] < series.length - 1 && series[idxs[j] + 1].time <= currentTime) {
            idxs[j]++;
          }
          if (series[idxs[j]].time <= currentTime || merged.length === 0) {
             lastKnown[j] = series[idxs[j]].price;
          }
        }

        merged.push({
          date: new Date(currentTime),
          btc: btcPoint.price,
          sp500: lastKnown[1],
          nasdaq: lastKnown[2],
          gold: lastKnown[3]
        });
      }

      const firstData = merged[0];
      const finalData = merged.map(d => ({
        date: d.date,
        prices: {
          btc: d.btc,
          sp500: d.sp500,
          nasdaq: d.nasdaq,
          gold: d.gold
        },
        pct: {
          btc: ((d.btc - firstData.btc) / firstData.btc) * 100,
          sp500: ((d.sp500 - firstData.sp500) / firstData.sp500) * 100,
          nasdaq: ((d.nasdaq - firstData.nasdaq) / firstData.nasdaq) * 100,
          gold: ((d.gold - firstData.gold) / firstData.gold) * 100
        }
      }));

      setData(finalData);
      
      try {
        localStorage.setItem(cacheKey, JSON.stringify(finalData));
      } catch (e) {
        console.warn('LocalStorage falhou:', e);
      }

    } catch (e) {
      console.error('Falha na API. Tentando fallback local.', e);
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.forEach(d => d.date = new Date(d.date));
          setData(parsed);
          setIsCachedData(true);
        } else {
          setError('Falha na conexão e não há dados salvos (cache) para este período.');
        }
      } catch (err) {
        setError('Falha crítica ao buscar dados.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15 * 60 * 1000); 
    return () => clearInterval(interval);
  }, [selectedPeriod]);

  useEffect(() => {
    if (!svgRef.current || data.length === 0 || loading) return;

    const width = containerRef.current.clientWidth;
    const height = Math.max(450, width * 0.5);
    const margin = { top: 40, right: 60, bottom: 40, left: 60 };

    const svg = d3.select(svgRef.current)
      .attr('viewBox', [0, 0, width, height])
      .attr('width', '100%')
      .attr('height', height);

    svg.selectAll('*').remove();

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleTime()
      .domain(d3.extent(data, d => d.date))
      .range([0, innerWidth]);

    const minPct = d3.min(data, d => Math.min(d.pct.btc, d.pct.sp500, d.pct.nasdaq, d.pct.gold));
    const maxPct = d3.max(data, d => Math.max(d.pct.btc, d.pct.sp500, d.pct.nasdaq, d.pct.gold));
    
    const yExt = Math.max(Math.abs(minPct), Math.abs(maxPct)) * 1.1;

    const y = d3.scaleLinear()
      .domain([-yExt, yExt])
      .range([innerHeight, 0]);

    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(6).tickSize(-innerHeight).tickFormat(''))
      .selectAll('line').attr('stroke', '#f1f5f9').attr('stroke-dasharray', '4,4');

    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(y).ticks(8).tickSize(-innerWidth).tickFormat(''))
      .selectAll('line').attr('stroke', '#f1f5f9').attr('stroke-dasharray', '4,4');

    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', y(0))
      .attr('y2', y(0))
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5,5');

    const xAxis = g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(d3.timeFormat(selectedPeriod === '1W' ? '%d %b' : '%b %Y')));
    
    xAxis.selectAll('text').attr('fill', '#64748b').attr('font-size', '10px').attr('font-family', 'sans-serif');
    xAxis.selectAll('path, line').attr('stroke', '#cbd5e1');

    const yAxisLeft = g.append('g')
      .call(d3.axisLeft(y).ticks(8).tickFormat(d => d > 0 ? `+${d.toFixed(0)}%` : `${d.toFixed(0)}%`));
    yAxisLeft.selectAll('text').attr('fill', d => d > 0 ? '#10b981' : d < 0 ? '#ef4444' : '#64748b').attr('font-size', '10px').attr('font-weight', 'bold');
    yAxisLeft.selectAll('path, line').attr('stroke', '#cbd5e1');

    const drawLine = (key, color) => {
      const lineGen = d3.line()
        .x(d => x(d.date))
        .y(d => y(d.pct[key]));

      g.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 2)
        .attr('d', lineGen);
    };

    drawLine('btc', ASSETS[0].color);
    drawLine('sp500', ASSETS[1].color);
    drawLine('nasdaq', ASSETS[2].color);
    drawLine('gold', ASSETS[3].color);

    const legend = svg.append('g').attr('transform', `translate(${width/2 - 160}, 15)`);
    
    ASSETS.forEach((asset, idx) => {
      legend.append('rect').attr('x', idx * 80).attr('y', 0).attr('width', 10).attr('height', 10).attr('fill', asset.color).attr('rx', 2);
      legend.append('text').attr('x', idx * 80 + 15).attr('y', 9).attr('fill', '#475569').attr('font-size', '11px').attr('font-family', 'sans-serif').attr('font-weight', '600').text(asset.name);
    });

    const focus = g.append('g').style('display', 'none');
    
    focus.append('line').attr('class', 'x-hover-line hover-line').attr('y1', 0).attr('y2', innerHeight).attr('stroke', '#94a3b8').attr('stroke-dasharray', '3,3');
    
    const tooltipBg = focus.append('rect')
      .attr('width', 180)
      .attr('height', 100)
      .attr('fill', 'white')
      .attr('stroke', '#e2e8f0')
      .attr('rx', 8)
      .attr('pointer-events', 'none')
      .style('filter', 'drop-shadow(0 10px 15px rgba(0,0,0,0.1))');
      
    const tooltipDate = focus.append('text').attr('x', 10).attr('y', 20).attr('font-size', '11px').attr('fill', '#64748b').attr('font-family', 'sans-serif').attr('font-weight', 'bold');
    
    const tooltipGroups = {};
    ASSETS.forEach((a, i) => {
      tooltipGroups[a.id] = {
        label: focus.append('text').attr('x', 10).attr('y', 40 + i * 15).attr('font-size', '11px').attr('fill', a.color).attr('font-family', 'sans-serif').attr('font-weight', 'bold'),
        val: focus.append('text').attr('x', 170).attr('y', 40 + i * 15).attr('text-anchor', 'end').attr('font-size', '11px').attr('fill', '#1e293b').attr('font-family', 'sans-serif').attr('font-weight', 'bold')
      };
    });

    svg.append('rect')
      .attr('transform', `translate(${margin.left},${margin.top})`)
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .on('mouseover', () => focus.style('display', null))
      .on('mouseout', () => focus.style('display', 'none'))
      .on('mousemove', mousemove);

    const bisectDate = d3.bisector(d => d.date).left;

    function mousemove(event) {
      const x0 = x.invert(d3.pointer(event)[0]);
      let i = bisectDate(data, x0, 1);
      if (i >= data.length) i = data.length - 1;
      const d0 = data[i - 1];
      const d1 = data[i];
      const d = x0 - d0.date > d1.date - x0 ? d1 : d0;
      
      const xPos = x(d.date);
      focus.attr('transform', `translate(${xPos},0)`);
      
      let tooltipX = 10;
      if (xPos > innerWidth - 200) tooltipX = -190; 
      
      tooltipBg.attr('x', tooltipX).attr('y', 10);
      tooltipDate.attr('x', tooltipX + 10).attr('y', 25).text(d3.timeFormat('%d %b, %H:%M')(d.date));
      
      const keys = ['btc', 'sp500', 'nasdaq', 'gold'];
      ASSETS.forEach((a, idx) => {
        const k = keys[idx];
        const pctStr = (d.pct[k] > 0 ? '+' : '') + d.pct[k].toFixed(1) + '%';
        tooltipGroups[a.id].label.attr('x', tooltipX + 10).text(a.name);
        tooltipGroups[a.id].val.attr('x', tooltipX + 170).text(pctStr);
      });
    }

  }, [data, loading]);

  return (
    <div className="w-full flex flex-col space-y-4 bg-slate-900 p-2 md:p-6 rounded-2xl border border-slate-800 shadow-2xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-400" />
            Market Performance
            {isCachedData && (
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">Offline Cache</span>
            )}
          </h2>
          <p className="text-sm text-slate-400">Comparação percentual de variação de preços (Normalizada em 0%)</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Period Selector */}
          <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
            {PERIODS.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPeriod(p.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  selectedPeriod === p.id 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button 
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-all disabled:opacity-50 border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Chart Container - Pure White */}
      <div 
        ref={containerRef} 
        className="w-full bg-white rounded-xl relative overflow-hidden shadow-inner border border-slate-300"
        style={{ minHeight: '400px' }}
      >
        {loading && !data.length && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10 backdrop-blur-[1px]">
            <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-600">Buscando e alinhando dados históricos...</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
            <div className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-xl max-w-sm text-center">
              <p className="text-sm">{error}</p>
              <button onClick={loadData} className="mt-3 px-4 py-1.5 bg-rose-100 hover:bg-rose-200 rounded-lg text-xs font-bold text-rose-700">
                Tentar Novamente
              </button>
            </div>
          </div>
        )}

        <svg ref={svgRef} className="block w-full h-full" />
      </div>
    </div>
  );
}
