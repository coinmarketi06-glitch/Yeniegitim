"use client";

import Link from "next/link";
import { Map, Shield, Star } from "lucide-react";

interface MapSectionProps {
  regions: any[];
}

export function MapSection({ regions }: MapSectionProps) {
  return (
    <div className="flex flex-col gap-12 w-full max-w-3xl mx-auto pb-20">
      {regions.map((region, regionIdx) => {
        const isRegionLocked = region.status === 'locked';
        
        return (
          <div key={region.id} className="relative">
            {/* Region Header */}
            <div className="sticky top-20 z-20 flex items-center justify-between bg-slate-900/80 backdrop-blur-md border border-white/10 px-6 py-4 rounded-3xl mb-8 shadow-xl">
              <h3 className="text-xl font-black text-slate-200 uppercase tracking-widest flex items-center gap-3">
                <Map className={`w-6 h-6 ${isRegionLocked ? 'text-slate-500' : 'text-cyan-500'}`} /> {region.name}
              </h3>
              {isRegionLocked ? (
                <span className="text-xs font-bold text-slate-500 bg-slate-800 px-3 py-1.5 rounded-full border border-white/5">
                  {region.unlockXp} XP GEREKİR
                </span>
              ) : (
                <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
                  {region.status === 'completed' ? 'TAMAMLANDI' : 'AKTİF'}
                </span>
              )}
            </div>

            {/* Region Nodes */}
            <div className={`relative flex flex-col items-center py-10 transition-all ${isRegionLocked ? 'opacity-40 grayscale blur-sm' : ''}`}>
              
              {/* Path Line for Region */}
              <div className="absolute top-0 bottom-0 w-1.5 bg-slate-800 rounded-full z-0">
                  {!isRegionLocked && (
                    <div className={`w-full bg-cyan-500 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.5)] ${region.status === 'completed' ? 'h-full' : 'h-1/2'}`} />
                  )}
              </div>

              <div className="flex flex-col gap-16 w-full relative z-10">
                {region.nodes.map((node: any, nodeIdx: number) => {
                  const isLeft = nodeIdx % 2 === 0;
                  const isCurrent = node.status === 'current';
                  const isLocked = node.status === 'locked' || isRegionLocked;
                  const isCompleted = node.status === 'completed';
                  const isEvent = node.type === 'event';
                  
                  let nodeColor = 'bg-slate-800 border-slate-700 text-slate-500';
                  let ringColor = '';
                  
                  if (isEvent) {
                      nodeColor = 'bg-amber-500/20 border-amber-400 text-amber-400 animate-pulse';
                  } else if (isCompleted) {
                    nodeColor = 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400';
                  } else if (isCurrent) {
                    nodeColor = 'bg-cyan-500/20 border-cyan-400 text-cyan-400 scale-110';
                    ringColor = 'ring-4 ring-cyan-500/20 ring-offset-4 ring-offset-[#0f1524]';
                  }

                  return (
                    <div key={node.id} className={`w-full flex ${isLeft ? 'justify-start' : 'justify-end'} z-10 relative`}>
                      <div className={`w-1/2 flex ${isLeft ? 'justify-end pr-8 sm:pr-16' : 'justify-start pl-8 sm:pl-16'}`}>
                        
                        <Link 
                          href={isLocked ? '#' : '/ogrenci/savas'}
                          className={`relative group outline-none focus:ring-2 focus:ring-cyan-500 rounded-full ${isLocked ? 'cursor-not-allowed' : ''}`}
                        >
                          {isCurrent && (
                            <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-xl border border-white/20 px-5 py-2.5 rounded-xl whitespace-nowrap text-sm font-bold text-white mb-4 animate-bounce shadow-2xl">
                              {node.title}
                              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-t-8 border-l-8 border-r-8 border-transparent border-t-white/20" />
                            </div>
                          )}

                          {isEvent && (
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-2">
                              Haftalık Etkinlik
                            </div>
                          )}
                          
                          <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 flex items-center justify-center transition-all duration-300 backdrop-blur-md ${nodeColor} ${ringColor} ${!isLocked ? 'hover:scale-105 hover:bg-slate-700/50 active:scale-95 shadow-xl' : 'opacity-40'}`}>
                            {node.type === 'boss' ? (
                              <Shield className="w-10 h-10 sm:w-12 sm:h-12" />
                            ) : isEvent ? (
                              <Star className="w-10 h-10 sm:w-12 sm:h-12" />
                            ) : (
                              <span className="text-3xl sm:text-4xl font-black">{node.id}</span>
                            )}
                          </div>
                          
                          {isCompleted && (
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 bg-slate-900 px-3 py-1.5 rounded-full border border-white/10 shadow-lg">
                              {[...Array(3)].map((_, i) => (
                                <Star key={i} className={`w-4 h-4 sm:w-5 sm:h-5 ${i < node.stars ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]' : 'text-slate-700'}`} />
                              ))}
                            </div>
                          )}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
