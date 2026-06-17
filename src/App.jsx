import React, { useState } from 'react';
import { 
  BarChart3, 
  LineChart, 
  Layers, 
  Sparkles, 
  Code, 
  Monitor, 
  TrendingUp,
  Zap,
  Database,
  Flame,
  Activity
} from 'lucide-react';

// Importação das 9 amostras de gráficos (Estudo Institucional + Demonstrações Web)
import GlassnodeStudio from './components/glassnode-studio';
import CoinglassAnalytics from './components/coinglass-analytics';
import ApexStyleVisual from './components/apexcharts-visual';
import ChartJSDemo from './components/chartjs-demo';
import ChartJSVisual from './components/chartjs-visual';
import LiquidationsApexStyle from './components/liquidations-apexstyle';
import LiquidationsChartJS from './components/liquidations-chartjs';
import LiquidationsRecharts from './components/liquidations-recharts';
import RechartsDemo from './components/recharts-demo';
import FearGreedIndex from './components/fear-greed-index';
import CryptoBubbles from './components/crypto-bubbles';
import MarketCorrelation from './components/market-correlation';

export default function App() {
  const demos = [
    {
      id: 'market-correlation',
      name: 'Market Performance',
      category: 'Market Overview',
      icon: <LineChart className="w-5 h-5 text-indigo-400" />,
      component: <MarketCorrelation />,
      badge: 'Estudo Premium',
      description: 'Comparativo de performance percentual exibindo múltiplos ativos simultaneamente (BTC, S&P500, Nasdaq, Ouro) com sistema autônomo de cache offline.'
    },
    {
      id: 'crypto-bubbles',
      name: 'Crypto Bubble Chart',
      category: 'Market Overview',
      icon: <Database className="w-5 h-5 text-indigo-400" />,
      component: <CryptoBubbles />,
      badge: 'Estudo Premium',
      description: 'Mapa interativo do mercado de criptomoedas através de bolhas flutuantes proporcionais ao Market Cap, filtrando stablecoins e renderizando mais de 200 ativos.'
    },
    {
      id: 'fear-greed',
      name: 'Fear & Greed Index',
      category: 'Market Sentiment',
      icon: <Flame className="w-5 h-5 text-rose-500" />,
      component: <FearGreedIndex />,
      badge: 'Estudo Premium',
      description: 'Índice de sentimento macroeconômico sintético alimentado em tempo real pelo VIX e S&P500 através do Yahoo Finance.'
    },
    {
      id: 'glassnode-studio',
      name: 'Glassnode Studio (On-Chain)',
      category: 'Estudo de Ciclo Macro',
      icon: <Database className="w-5 h-5 text-[#f7931a]" />,
      component: <GlassnodeStudio />,
      badge: 'Estudo Premium',
      description: 'Gráfico institucional avançado de inteligência on-chain cruzando o Preço do Bitcoin com MVRV Z-Score e NUPL. Apresenta faixas dinâmicas sinalizando zonas críticas de euforia e capitulação.'
    },
    {
      id: 'coinglass-analytics',
      name: 'Coinglass Pro (Derivativos)',
      category: 'Alavancagem & Derivativos',
      icon: <Flame className="w-5 h-5 text-amber-500" />,
      component: <CoinglassAnalytics />,
      badge: 'Estudo Premium',
      description: 'Painel analítico denso focado em derivativos. Mostra a evolução do Open Interest (OI) agregado cruzado com o Preço, barras reativas às variações de Funding Rates e Long/Short Ratio.'
    },
    {
      id: 'recharts-demo',
      name: 'Recharts Demo (Completo)',
      category: 'Recharts Nativo',
      icon: <BarChart3 className="w-5 h-5 text-cyan-400" />,
      component: <RechartsDemo />,
      badge: 'Oficial',
      description: 'Demonstração nativa em Recharts com gráficos de barras empilhadas, área combinada com linha de preço e barras divergentes.'
    },
    {
      id: 'liquidations-recharts',
      name: 'Liquidações - Recharts',
      category: 'Recharts Nativo',
      icon: <LineChart className="w-5 h-5 text-blue-400" />,
      component: <LiquidationsRecharts />,
      badge: 'Variação',
      description: 'Estrutura institucional para volume de liquidações utilizando os componentes flexíveis nativos do Recharts.'
    },
    {
      id: 'chartjs-demo',
      name: 'Chart.js Demo Oficial',
      category: 'Chart.js Canvas',
      icon: <TrendingUp className="w-5 h-5 text-pink-400" />,
      component: <ChartJSDemo />,
      badge: 'Popular',
      description: 'Renderização em Canvas via Chart.js, ideal para alta performance com dezenas de milhares de pontos de dados.'
    },
    {
      id: 'liquidations-chartjs',
      name: 'Liquidações - Chart.js',
      category: 'Chart.js Canvas',
      icon: <Layers className="w-5 h-5 text-rose-400" />,
      component: <LiquidationsChartJS />,
      badge: 'Variação',
      description: 'Visualização clássica e robusta de liquidações no formato misto e empilhado via Chart.js.'
    },
    {
      id: 'apexcharts-visual',
      name: 'ApexCharts Estilo Premium',
      category: 'Apex Style SVG',
      icon: <Zap className="w-5 h-5 text-purple-400" />,
      component: <ApexStyleVisual />,
      badge: 'Visual Luxo',
      description: 'Simulação de altíssima fidelidade do ApexCharts usando SVG declarativo com gradientes avançados, tooltips interativos e sombras.'
    },
    {
      id: 'liquidations-apexstyle',
      name: 'Liquidações - ApexStyle',
      category: 'Apex Style SVG',
      icon: <Sparkles className="w-5 h-5 text-indigo-400" />,
      component: <LiquidationsApexStyle />,
      badge: 'Vibrant',
      description: 'Foco na interatividade visual, barras com efeitos em glassmorphism e sombras projetadas (drop-shadows).'
    },
    {
      id: 'chartjs-visual',
      name: 'Chart.js Estilo Declarativo',
      category: 'SVG Declarativo',
      icon: <Monitor className="w-5 h-5 text-amber-400" />,
      component: <ChartJSVisual />,
      badge: 'Custom SVG',
      description: 'Amostra de inserção no estilo Chart.js, implementada com nós customizados de renderização limpa e responsiva.'
    }
  ];

  const [activeDemoId, setActiveDemoId] = useState(demos[0].id);

  const activeDemo = demos.find(d => d.id === activeDemoId) || demos[0];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white">
      {/* Topbar Premium */}
      <header className="bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-50 px-6 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20 shrink-0">
              <Activity className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
                GraphShowcase Studio <span className="text-xs font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded">v2.0</span>
              </h1>
              <p className="text-xs text-amber-400/90 font-medium tracking-wide">
                Amostras Web &amp; Gráficos Analíticos de Estudo Institucional
              </p>
            </div>
          </div>

          {/* Top Pill Navigation */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800/60 max-w-full overflow-x-auto custom-scrollbar">
            {demos.map(demo => {
              const isActive = demo.id === activeDemoId;
              const isPremium = demo.badge === 'Estudo Premium';
              return (
                <button
                  key={demo.id}
                  onClick={() => setActiveDemoId(demo.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive 
                      ? isPremium
                        ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-orange-950/50'
                        : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-950/50' 
                      : isPremium
                        ? 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-500/10'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  {demo.icon}
                  <span className="hidden sm:inline">{demo.name.split(' ')[0]}</span>
                  {isPremium && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sidebar Seletor e Informações */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 shadow-xl">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2 flex items-center justify-between">
              <span>Catálogo de Amostras</span>
              <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full text-[10px]">
                {demos.length} Modelos
              </span>
            </h2>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {demos.map(demo => {
                const isActive = demo.id === activeDemoId;
                const isPremium = demo.badge === 'Estudo Premium';
                return (
                  <button
                    key={demo.id}
                    onClick={() => setActiveDemoId(demo.id)}
                    className={`w-full text-left p-3 rounded-xl transition-all flex items-start justify-between gap-3 group relative overflow-hidden ${
                      isActive 
                        ? isPremium
                          ? 'bg-gradient-to-r from-slate-800/90 to-slate-800/40 border-l-4 border-amber-500 shadow-lg'
                          : 'bg-gradient-to-r from-slate-800/90 to-slate-800/40 border-l-4 border-purple-500 shadow-lg' 
                        : 'hover:bg-slate-800/30 border-l-4 border-transparent'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`p-2 rounded-lg mt-0.5 shrink-0 ${
                        isActive 
                          ? isPremium ? 'bg-amber-500/10' : 'bg-purple-500/10' 
                          : 'bg-slate-800/50'
                      }`}>
                        {demo.icon}
                      </div>
                      <div className="min-w-0">
                        <h3 className={`text-sm font-bold truncate transition-colors ${
                          isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                        }`}>
                          {demo.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {demo.category}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border shrink-0 ${
                      isActive 
                        ? isPremium
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-purple-500/20 text-purple-300 border-purple-500/30' 
                        : isPremium
                          ? 'bg-amber-500/5 text-amber-500/80 border-amber-500/20'
                          : 'bg-slate-800 text-slate-400 border-slate-700/50'
                    }`}>
                      {demo.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detalhes da amostra ativa */}
          <div className={`backdrop-blur-md border rounded-2xl p-5 shadow-xl relative overflow-hidden transition-all ${
            activeDemo.badge === 'Estudo Premium'
              ? 'bg-gradient-to-br from-[#0f141f]/90 to-[#0b0e14]/90 border-amber-500/30'
              : 'bg-gradient-to-br from-slate-900/80 to-slate-950/80 border-slate-800/80'
          }`}>
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl -mr-10 -mt-10 ${
              activeDemo.badge === 'Estudo Premium' ? 'bg-amber-500/10' : 'bg-purple-500/5'
            }`} />
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 ${
              activeDemo.badge === 'Estudo Premium' ? 'text-amber-400' : 'text-purple-400'
            }`}>
              <Code className="w-3.5 h-3.5" /> Ficha Técnica
            </h3>
            <h4 className="text-base font-bold text-white mb-2">
              {activeDemo.name}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              {activeDemo.description}
            </p>
            <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono text-slate-500">
              <span>{activeDemo.id}.jsx</span>
              <span className={`font-bold ${
                activeDemo.badge === 'Estudo Premium' ? 'text-amber-500' : 'text-purple-400'
              }`}>
                {activeDemo.badge === 'Estudo Premium' ? 'Estudo Integrado' : 'Inserção Pronta'}
              </span>
            </div>
          </div>
        </aside>

        {/* Viewport Principal do Gráfico */}
        <main className="lg:col-span-8 flex flex-col">
          <div className={`flex-1 backdrop-blur-md border rounded-2xl shadow-2xl overflow-hidden relative flex flex-col transition-all ${
            activeDemo.badge === 'Estudo Premium' 
              ? 'bg-[#0b0e14] border-[#1e2530]' 
              : 'bg-slate-950/40 border-slate-800/80'
          }`}>
            {/* Viewport Header */}
            <div className={`px-6 py-3 border-b flex items-center justify-between gap-4 ${
              activeDemo.badge === 'Estudo Premium'
                ? 'bg-[#0f141c] border-[#1e2530]'
                : 'bg-slate-900/60 border-slate-800/60'
            }`}>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs font-mono text-slate-400 ml-2 font-bold">
                  {activeDemo.badge === 'Estudo Premium' ? 'Interface Analítica de Estudo' : 'Viewport de Demonstração Web'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`px-2.5 py-1 rounded-md font-mono border text-[11px] font-bold ${
                  activeDemo.badge === 'Estudo Premium'
                    ? 'bg-[#121824] text-amber-400 border-amber-500/20'
                    : 'bg-slate-950 text-purple-400 border-slate-800'
                }`}>
                  {activeDemo.category}
                </span>
              </div>
            </div>

            {/* Viewport Content */}
            <div className="flex-1 p-0 overflow-y-auto max-h-[85vh] relative">
              {activeDemo.component}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
