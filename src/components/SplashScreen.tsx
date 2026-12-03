import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { ZuumLogo } from './ZuumLogo';
import { ZUUM_ASSETS } from '../data/seedData';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-white flex flex-col items-center justify-between px-6 py-12 relative overflow-hidden">
      <div className="w-full max-w-5xl flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-400">Mobilidade Urbana Elétrica</span>
        <button
          onClick={onComplete}
          className="text-xs font-medium text-lime-400 hover:text-lime-300 transition-colors min-h-[44px] px-3 flex items-center gap-1"
        >
          Pular abertura
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex flex-col items-center text-center max-w-md space-y-6 my-auto">
        <div className="relative">
          <img
            src={ZUUM_ASSETS.appIcon}
            alt="Ícone do aplicativo ZUUM"
            className="w-28 h-28 rounded-3xl object-cover shadow-2xl border border-zinc-800"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="space-y-3">
          <div className="flex justify-center">
            <ZuumLogo variant="light" size="lg" />
          </div>
          <p className="text-lg sm:text-xl font-medium text-zinc-200 tracking-tight">
            Sua cidade. Seu ritmo. Seu ZUUM.
          </p>
        </div>

        <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div className="h-full bg-lime-400 rounded-full w-2/3 animate-pulse" />
        </div>
      </div>

      <div className="text-center space-y-1">
        <p className="text-xs text-zinc-500">
          Patinetes elétricos compartilhados · Zero emissões locais
        </p>
      </div>
    </div>
  );
};
