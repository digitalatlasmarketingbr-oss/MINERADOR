import React, { useState } from 'react';
import { AdCreative } from '../types';
import { Info, Flame, Layers, Facebook, Instagram, Target, Users, Heart } from 'lucide-react';

interface AdCardProps {
  ad: AdCreative;
  isFavorite: boolean;
  onToggleFavorite: (ad: AdCreative) => void;
}

const AdCard: React.FC<AdCardProps> = ({ ad, isFavorite, onToggleFavorite }) => {
  const [expanded, setExpanded] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  // Truncate logic
  const shouldTruncate = ad.copy.length > 150;
  const displayCopy = expanded ? ad.copy : ad.copy.slice(0, 150) + (shouldTruncate ? '...' : '');

  // Format formatter
  const formatIcon = ad.format === 'VIDEO' ? '▶ Vídeo' : '📷 Imagem';

  // Region Flag logic
  const getFlag = (region: string) => {
      if (region === 'BR') return '🇧🇷';
      if (region === 'LATAM_ES') return '🌎';
      if (region === 'US') return '🇺🇸';
      return '🌐';
  };

  return (
    <div className="bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.08)] border border-gray-200 overflow-hidden flex flex-col h-full hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all duration-300 transform hover:-translate-y-1">
      {/* Header mimics FB Ad Library but cleaner */}
      <div className="p-4 pb-3">
        <div className="flex justify-between items-start">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex-shrink-0 overflow-hidden relative">
               <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${ad.advertiserName}`} alt="Avatar" className="w-full h-full object-cover" />
               <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm leading-tight hover:underline cursor-pointer flex items-center gap-1">
                {ad.advertiserName}
                <span className="text-sm" title="Região">{getFlag(ad.region || 'BR')}</span>
              </h3>
              <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[10px] text-gray-500 font-medium bg-gray-100 px-1.5 rounded">
                    ID: {ad.id.split('-')[1]}
                  </span>
                  <span className="text-[10px] text-gray-400">•</span>
                  <span className="text-[10px] text-gray-500">Patrocinado</span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => onToggleFavorite(ad)}
            className={`p-2 rounded-full transition-all duration-200 group ${isFavorite ? 'bg-red-50 text-red-500' : 'text-gray-400 hover:bg-gray-100 hover:text-red-400'}`}
            title={isFavorite ? "Remover dos favoritos" : "Salvar anúncio"}
          >
            <Heart size={20} fill={isFavorite ? "currentColor" : "none"} strokeWidth={isFavorite ? 0 : 2} className={isFavorite ? "scale-110" : "group-hover:scale-110 transition-transform"} />
          </button>
        </div>
        
        {/* SCALING METRICS */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
           <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1 rounded-md border border-red-100 text-xs font-bold">
               <Flame size={12} fill="currentColor" />
               {ad.activeAdSets} sets ativos
           </div>
           <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md border border-blue-100 text-xs font-semibold">
               <Layers size={12} />
               Escalado
           </div>
        </div>
      </div>

      {/* Ad Copy */}
      <div className="px-4 py-2 text-sm text-gray-800 whitespace-pre-wrap flex-grow leading-relaxed font-normal">
        {displayCopy}
        {shouldTruncate && (
          <button 
            onClick={() => setExpanded(!expanded)} 
            className="text-gray-500 font-semibold hover:text-gray-800 ml-1 transition-colors"
          >
            {expanded ? "Ver menos" : "...Ver mais"}
          </button>
        )}
      </div>

      {/* Media */}
      <div className="mt-3 relative group cursor-pointer bg-gray-100">
        <img 
          src={ad.imageUrl} 
          alt="Ad Creative" 
          className="w-full h-64 object-cover object-center"
          loading="lazy"
        />
        {/* Platforms Overlay */}
        <div className="absolute top-2 right-2 flex gap-1">
            {ad.platforms.includes('Facebook') && <div className="bg-white/90 p-1 rounded-full text-[#1877F2]"><Facebook size={12} fill="currentColor" /></div>}
            {ad.platforms.includes('Instagram') && <div className="bg-white/90 p-1 rounded-full text-[#E1306C]"><Instagram size={12} /></div>}
        </div>
        
        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded font-medium backdrop-blur-sm">
            {formatIcon}
        </div>
      </div>

      {/* UNIQUE FEATURE: TARGETING X-RAY */}
      <div className="bg-gray-800 p-3 text-white">
        <div className="flex items-center gap-1.5 mb-2 border-b border-gray-700 pb-2">
            <Target size={14} className="text-green-400" />
            <h5 className="text-xs font-bold uppercase tracking-wide text-gray-300">Raio-X de Segmentação</h5>
        </div>
        <div className="space-y-1.5">
            <div className="flex flex-wrap gap-1">
                {ad.targeting?.interests.map((interest, i) => (
                    <span key={i} className="text-[10px] bg-gray-700 px-2 py-0.5 rounded text-gray-200">
                        {interest}
                    </span>
                ))}
            </div>
            <div className="flex items-center gap-3 text-[10px] text-gray-400 mt-1">
                <span className="flex items-center gap-1"><Users size={10} /> {ad.targeting?.gender === 'All' ? 'Homens e Mulheres' : ad.targeting?.gender}</span>
                <span>•</span>
                <span>Idade: {ad.targeting?.ageRange}</span>
            </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
        <div className="flex-1 min-w-0 pr-4">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide truncate">
                {ad.advertiserName.toLowerCase().replace(/\s/g, '')}.com
            </p>
            <h4 className="font-bold text-gray-900 text-sm truncate">{ad.headline}</h4>
        </div>
        <button className="bg-gray-200 hover:bg-gray-300 text-gray-900 text-xs font-bold px-4 py-2 rounded shadow-sm transition-all whitespace-nowrap active:scale-95">
          {ad.ctaType}
        </button>
      </div>
      
      {/* AI Analysis Footer */}
      <div className="bg-indigo-50/50 border-t border-indigo-50">
        {!showAnalysis ? (
            <button 
                onClick={() => setShowAnalysis(true)}
                className="w-full py-2.5 flex items-center justify-center gap-2 text-indigo-600 text-xs font-semibold hover:bg-indigo-50 transition-colors"
            >
                <Info size={14} />
                Por que este anúncio está escalando?
            </button>
        ) : (
            <div className="p-3 bg-indigo-50 animate-fadeIn">
                <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-indigo-900 text-xs">🔍 Algoritmo Insights:</p>
                    <button onClick={() => setShowAnalysis(false)} className="text-indigo-400 hover:text-indigo-700">×</button>
                </div>
                <p className="text-xs text-indigo-800 leading-relaxed">
                    {ad.explanation}
                </p>
                <div className="mt-2 flex items-center gap-2 text-[10px] text-indigo-600 font-medium">
                    <span>Saturação:</span>
                    <div className="w-20 h-1.5 bg-indigo-200 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: `${ad.saturationScore}%` }}></div>
                    </div>
                    <span>{ad.saturationScore}%</span>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AdCard;