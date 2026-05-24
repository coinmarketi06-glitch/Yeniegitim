"use client";

import { useState } from "react";
import { Loader2, PlayCircle } from "lucide-react";

interface VideoPlayerProps {
  videoId: string;
  title?: string;
  posterUrl?: string; // Thumbnail
}

export function VideoPlayer({ videoId, title, posterUrl }: VideoPlayerProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Ortam değişkenlerinden Bunny Library ID çekilir (Yoksa mock id kullanılır)
  const libraryId = process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID || "123456"; 
  
  // Güvenli Bunny Stream Iframe URL'si
  const embedUrl = `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=true&loop=false&muted=false&preload=true&responsive=true`;

  return (
    <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group border border-slate-800">
      
      {/* Play Overlay (Eğer kullanıcı henüz basmadıysa kapak fotoğrafını göster) */}
      {!hasStarted && (
        <div 
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/80 cursor-pointer"
          onClick={() => setHasStarted(true)}
          style={posterUrl ? { backgroundImage: `url(${posterUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
        >
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-300" />
          <PlayCircle className="w-20 h-20 text-cyan-400 opacity-90 group-hover:scale-110 transition-transform duration-300 z-10 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
          {title && <span className="mt-4 text-lg font-bold text-white z-10 bg-black/60 px-4 py-1.5 rounded-full backdrop-blur-md">{title}</span>}
        </div>
      )}

      {/* Loading Spinner */}
      {hasStarted && !isLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950">
          <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
        </div>
      )}

      {/* Bunny Stream Iframe */}
      {hasStarted && (
        <iframe
          src={embedUrl}
          loading="lazy"
          className="w-full h-full border-0 absolute top-0 left-0"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
          onLoad={() => setIsLoaded(true)}
        />
      )}
    </div>
  );
}
