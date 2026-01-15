import React, { useState, useMemo, useEffect } from 'react';
import { Search, Zap, BarChart3, Filter, Loader2, AlertCircle, TrendingUp, Layers, Database, Globe2, Target, Users, Smartphone, MousePointerClick, ArrowUpDown, Heart, Bookmark } from 'lucide-react';
import { Tab, MiningReport, AnalysisResult, Region, SortOption, AdCreative } from './types';
import * as geminiService from './services/geminiService';
import AdCard from './components/AdCard';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.MINER);
  
  // Miner State
  const [searchTerm, setSearchTerm] = useState('');
  const [region, setRegion] = useState<Region>('BR'); // Default Brazil
  const [miningReport, setMiningReport] = useState<MiningReport | null>(null);
  const [isMining, setIsMining] = useState(false);
  const [miningError, setMiningError] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('activeAdSets');

  // Favorites State (Persisted)
  const [favorites, setFavorites] = useState<AdCreative[]>(() => {
    try {
        const saved = localStorage.getItem('mined-ads-favorites');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
  });

  // Analyzer State
  const [offerText, setOfferText] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleMine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsMining(true);
    setMiningError('');
    setMiningReport(null);
    setSortBy('activeAdSets'); // Reset sort on new search

    try {
      const report = await geminiService.mineScaledAds(searchTerm, region);
      setMiningReport(report);
    } catch (err) {
      setMiningError('Falha ao conectar com o algoritmo de mineração. Tente novamente.');
    } finally {
      setIsMining(false);
    }
  };

  const handleAnalyze = async () => {
    if (!offerText.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await geminiService.analyzeOffer(offerText);
      setAnalysisResult(result);
    } catch (err) {
      alert("Erro na análise. Tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleFavorite = (ad: AdCreative) => {
      setFavorites(prev => {
          const exists = prev.find(fav => fav.id === ad.id);
          let newFavorites;
          if (exists) {
              newFavorites = prev.filter(fav => fav.id !== ad.id);
          } else {
              newFavorites = [ad, ...prev];
          }
          localStorage.setItem('mined-ads-favorites', JSON.stringify(newFavorites));
          return newFavorites;
      });
  };

  // Sorting Logic
  const sortedAds = useMemo(() => {
    if (!miningReport) return [];
    return [...miningReport.ads].sort((a, b) => {
        // Descending order for all metrics
        return b[sortBy] - a[sortBy];
    });
  }, [miningReport, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F2F5]">
      {/* Top Navigation Bar */}
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="bg-[#1877F2] text-white p-1.5 rounded-lg">
                    <Database size={20} strokeWidth={2.5} />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight leading-none">
                        Mineradora<span className="text-[#1877F2]">Pro</span>
                    </h1>
                    <p className="text-[10px] text-gray-500 font-medium tracking-wide">ALGORITHM MATCHING ENGINE</p>
                </div>
            </div>

            <nav className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
                <button 
                    onClick={() => setActiveTab(Tab.MINER)}
                    className={`flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                        activeTab === Tab.MINER 
                        ? 'bg-white text-[#1877F2] shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <Search size={16} />
                    Minerador
                    {miningReport && (
                        <span className="bg-[#1877F2] text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                            {miningReport.ads.length}
                        </span>
                    )}
                </button>
                <button 
                    onClick={() => setActiveTab(Tab.FAVORITES)}
                    className={`flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                        activeTab === Tab.FAVORITES 
                        ? 'bg-white text-[#1877F2] shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <Bookmark size={16} />
                    Favoritos
                    {favorites.length > 0 && (
                        <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                            {favorites.length}
                        </span>
                    )}
                </button>
                <button 
                    onClick={() => setActiveTab(Tab.ANALYZER)}
                    className={`flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                        activeTab === Tab.ANALYZER 
                        ? 'bg-white text-[#1877F2] shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <BarChart3 size={16} />
                    Analisador
                </button>
            </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW: MINER */}
        {activeTab === Tab.MINER && (
            <div className="space-y-6">
                {/* Search Header */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-1">Central de Inteligência de Anúncios</h2>
                            <p className="text-gray-500 text-sm">Nosso algoritmo varre padrões de alta conversão para encontrar ofertas que já estão escalando.</p>
                        </div>
                        {/* REGION FILTER */}
                        <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-lg border border-gray-200">
                            <Globe2 size={16} className="text-gray-500 ml-2" />
                            <select 
                                value={region} 
                                onChange={(e) => setRegion(e.target.value as Region)}
                                className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"
                            >
                                <option value="BR">Brasil 🇧🇷</option>
                                <option value="LATAM_ES">LATAM (Español) 🌎</option>
                                <option value="US">Estados Unidos 🇺🇸</option>
                                <option value="GLOBAL">Global 🌐</option>
                            </select>
                        </div>
                    </div>
                    
                    <form onSubmit={handleMine} className="flex gap-4">
                        <div className="relative flex-grow">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={`Pesquisar ofertas escaladas em ${region === 'BR' ? 'Português' : region === 'LATAM_ES' ? 'Espanhol' : 'Inglês'} (ex: Dropshipping, Colágeno)...`}
                                className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1877F2] focus:border-[#1877F2] outline-none transition-all shadow-sm text-gray-900 placeholder-gray-400"
                            />
                        </div>
                        <button 
                            type="submit"
                            disabled={isMining || !searchTerm.trim()}
                            className="bg-[#1877F2] hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-lg flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform active:scale-95"
                        >
                            {isMining ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} fill="currentColor" />}
                            Rastrear Escala
                        </button>
                    </form>
                    
                    {/* Advanced Filters Bar */}
                    <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap gap-3 items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Filtros Ativos:</span>
                        
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-full text-sm font-medium">
                            <Globe2 size={14} />
                            Região: {region === 'BR' ? 'Brasil' : region === 'LATAM_ES' ? 'LATAM' : region === 'US' ? 'USA' : 'Global'}
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                            <Layers size={14} />
                            Escalados (>3 ads)
                         </div>
                    </div>
                </div>

                {/* Intelligence Dashboard */}
                {miningReport && !isMining && (
                    <div className="space-y-6 animate-fadeIn">
                        {/* Metrics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 text-white p-5 rounded-xl shadow-lg">
                                <div className="flex items-center gap-2 mb-2 opacity-90">
                                    <TrendingUp size={20} />
                                    <span className="text-sm font-medium">Gatilho de Escala Detectado</span>
                                </div>
                                <p className="text-xl font-bold">{miningReport.nicheInsights.scalingTrigger}</p>
                            </div>
                            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                                <div className="text-gray-500 text-sm font-medium mb-1">Ângulo Dominante ({region})</div>
                                <p className="text-lg font-bold text-gray-800">{miningReport.nicheInsights.dominantAngle}</p>
                            </div>
                            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                                <div className="text-gray-500 text-sm font-medium mb-1">Tempo Médio de Veiculação</div>
                                <p className="text-xl font-bold text-gray-800">{miningReport.nicheInsights.avgDaysRunning} dias</p>
                            </div>
                        </div>

                        {/* Targeting Strategy Panel */}
                        {miningReport.nicheInsights.targetingStrategy && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-gray-50 p-4 border-b border-gray-200 flex items-center gap-2">
                                    <Target className="text-[#1877F2]" size={20} />
                                    <h3 className="font-bold text-gray-800">Estratégia de Segmentação Vencedora</h3>
                                    <span className="bg-[#1877F2] text-white text-[10px] px-2 py-0.5 rounded-full ml-auto">Recomendação da IA</span>
                                </div>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                        <div className="space-y-2">
                                            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <MousePointerClick size={14} />
                                                Interesses (Stack)
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {miningReport.nicheInsights.targetingStrategy.topInterests.map((interest, idx) => (
                                                    <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded text-xs font-medium">
                                                        {interest}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <Zap size={14} />
                                                Comportamentos
                                            </h4>
                                            <ul className="space-y-1">
                                                {miningReport.nicheInsights.targetingStrategy.behaviors.map((behavior, idx) => (
                                                    <li key={idx} className="text-xs text-gray-700 flex items-start gap-1.5">
                                                        <span className="text-green-500 font-bold">✓</span> {behavior}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <Users size={14} />
                                                Demografia Ideal
                                            </h4>
                                            <p className="text-sm font-semibold text-gray-800">
                                                {miningReport.nicheInsights.targetingStrategy.demographics}
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <Smartphone size={14} />
                                                Posicionamento
                                            </h4>
                                            <p className="text-sm font-semibold text-gray-800">
                                                {miningReport.nicheInsights.targetingStrategy.bestPlacement}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Results Grid */}
                {miningError && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2 border border-red-200">
                        <AlertCircle size={20} />
                        {miningError}
                    </div>
                )}

                {isMining && (
                    <div className="text-center py-32">
                         <div className="relative inline-block">
                            <div className="absolute inset-0 bg-blue-200 rounded-full animate-ping opacity-20"></div>
                            <Loader2 className="relative animate-spin h-16 w-16 text-[#1877F2] mx-auto mb-6" />
                         </div>
                         <h3 className="text-xl font-semibold text-gray-900">Minerando Biblioteca de Anúncios...</h3>
                         <p className="text-gray-500 mt-2 max-w-md mx-auto">
                            O algoritmo está cruzando dados de <strong>{searchTerm}</strong> na região <strong>{region}</strong> para identificar criativos e estruturar o público ideal.
                         </p>
                    </div>
                )}

                {!isMining && miningReport && miningReport.ads.length > 0 && (
                    <div className="space-y-4 pt-4">
                        {/* SORTING CONTROLS */}
                        <div className="flex items-center justify-between px-2">
                             <h3 className="text-gray-700 font-semibold flex items-center gap-2">
                                Resultados da Mineração
                                <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">{miningReport.ads.length} encontrados</span>
                             </h3>
                             
                             <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500 flex items-center gap-1">
                                    <ArrowUpDown size={14} /> Ordenar por:
                                </span>
                                <select 
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                                    className="bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#1877F2] cursor-pointer hover:border-gray-300 transition-colors shadow-sm"
                                >
                                    <option value="activeAdSets">Maior Escala (Sets Ativos)</option>
                                    <option value="daysRunning">Mais Antigos (Validado)</option>
                                    <option value="saturationScore">Maior Saturação</option>
                                </select>
                             </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {sortedAds.map((ad) => (
                                <AdCard 
                                    key={ad.id} 
                                    ad={ad} 
                                    isFavorite={favorites.some(fav => fav.id === ad.id)}
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            ))}
                        </div>
                    </div>
                )}
                
                {!isMining && !miningReport && !miningError && (
                    <div className="text-center py-24 bg-white rounded-xl border border-dashed border-gray-300">
                        <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search className="text-[#1877F2]" size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">Aguardando Parâmetros</h3>
                        <p className="text-gray-500 mt-2 max-w-lg mx-auto">
                            Digite uma palavra-chave acima para ativar o algoritmo de correspondência. Ele buscará padrões validados e ofertas escaladas.
                        </p>
                    </div>
                )}
            </div>
        )}

        {/* VIEW: FAVORITES */}
        {activeTab === Tab.FAVORITES && (
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-50 p-2 rounded-lg">
                            <Heart className="text-red-500" size={24} fill="currentColor" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Meus Anúncios Salvos</h2>
                            <p className="text-gray-500 text-sm">Coleção pessoal de criativos e ofertas vencedoras.</p>
                        </div>
                    </div>
                </div>

                {favorites.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-xl border border-dashed border-gray-300">
                        <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Heart className="text-gray-300" size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">Nenhum favorito ainda</h3>
                        <p className="text-gray-500 mt-2 max-w-lg mx-auto">
                            Marque ofertas como favoritas no minerador para construir seu banco de dados pessoal de referências.
                        </p>
                        <button 
                            onClick={() => setActiveTab(Tab.MINER)}
                            className="mt-6 text-[#1877F2] font-semibold hover:underline"
                        >
                            Voltar para o Minerador
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {favorites.map((ad) => (
                            <AdCard 
                                key={ad.id} 
                                ad={ad} 
                                isFavorite={true}
                                onToggleFavorite={handleToggleFavorite}
                            />
                        ))}
                    </div>
                )}
            </div>
        )}

        {/* VIEW: ANALYZER */}
        {activeTab === Tab.ANALYZER && (
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-indigo-100 p-2 rounded-lg">
                            <BarChart3 className="text-indigo-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Analisador de Copywriting</h2>
                            <p className="text-gray-500 text-sm">Simulação de pontuação do algoritmo de leilão</p>
                        </div>
                    </div>
                    
                    <div className="relative">
                        <textarea
                            value={offerText}
                            onChange={(e) => setOfferText(e.target.value)}
                            placeholder="Cole o texto principal (Primary Text) aqui..."
                            className="w-full h-64 p-5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#1877F2] focus:border-[#1877F2] outline-none resize-none font-mono text-sm leading-relaxed"
                        ></textarea>
                        <div className="absolute bottom-4 right-4 text-xs text-gray-400">
                            {offerText.length} caracteres
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing || !offerText.trim()}
                            className="bg-[#1877F2] hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg flex items-center gap-2 disabled:opacity-70 transition-all shadow-md"
                        >
                            {isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} />}
                            Executar Diagnóstico
                        </button>
                    </div>
                </div>

                {analysisResult && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-slideUp">
                        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">Relatório de Performance</h3>
                            <div className={`px-4 py-2 rounded-full font-bold text-lg border ${
                                analysisResult.score >= 80 ? 'bg-green-50 text-green-700 border-green-200' :
                                analysisResult.score >= 50 ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                'bg-red-50 text-red-700 border-red-200'
                            }`}>
                                Score Potencial: {analysisResult.score}/100
                            </div>
                        </div>
                        <div className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">
                                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                        Pontos Fortes
                                    </h4>
                                    <ul className="space-y-3">
                                        {analysisResult.strengths.map((s, i) => (
                                            <li key={i} className="text-sm text-gray-600 flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                                                <span className="font-bold text-green-600">✓</span> {s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">
                                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                        Pontos Críticos
                                    </h4>
                                    <ul className="space-y-3">
                                        {analysisResult.weaknesses.map((w, i) => (
                                            <li key={i} className="text-sm text-gray-600 flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                                                <span className="font-bold text-red-600">⚠</span> {w}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                            
                            <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                                <h4 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                                    <Zap size={18} fill="currentColor" />
                                    Ação Recomendada pelo Algoritmo:
                                </h4>
                                <p className="text-indigo-800 text-sm leading-relaxed font-medium">
                                    {analysisResult.scalingAdvice}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}

      </main>
    </div>
  );
}

export default App;