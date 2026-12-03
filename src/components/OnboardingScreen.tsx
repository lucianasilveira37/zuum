import React, { useState } from 'react';
import {
  MapPin,
  QrCode,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  Zap,
} from 'lucide-react';
import { ZuumLogo } from './ZuumLogo';
import { ZUUM_ASSETS } from '../data/seedData';
import { PricingConfig } from '../types/zuum';
import { formatBRL } from '../utils/formatters';

interface OnboardingScreenProps {
  pricing: PricingConfig;
  onGoToRegister: () => void;
  onGoToLogin: () => void;
  onDemoLogin: () => void;
  onOpenAdmin: () => void;
}

const SLIDES = [
  {
    title: 'Localize o ZUUM mais próximo em segundos',
    description:
      'Visualize no mapa em tempo real a distância a pé, o nível exato de bateria e os pontos de estacionamento autorizados.',
    metric: '100% elétrico',
    metricDetail: 'Autonomia urbana de até 30 km por carga',
    icon: MapPin,
  },
  {
    title: 'Escaneie o QR Code e comece a rodar',
    description:
      'Aproxime a câmera do guidão ou digite o código do patinete. Desbloqueio instantâneo com cronômetro e custo transparente.',
    metric: 'Desbloqueio ágil',
    metricDetail: 'Integração preparada para PIX, Cartão e Carteira',
    icon: QrCode,
  },
  {
    title: 'Trajeto seguro com tarifa justa por minuto',
    description:
      'Velocidade controlada de até 20 km/h, manutenção preventiva contínua e estacionamento guiado ao final da corrida.',
    metric: 'Zero surpresas',
    metricDetail: 'Você acompanha o valor da corrida minuto a minuto',
    icon: ShieldCheck,
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  pricing,
  onGoToRegister,
  onGoToLogin,
  onDemoLogin,
  onOpenAdmin,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const current = SLIDES[slideIdx];
  const SlideIcon = current.icon;

  return (
    <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
      {/* Top Bar Contract: Brand — Links — Primary CTA */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <ZuumLogo variant="dark" size="sm" />

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <button
              onClick={() => setSlideIdx(0)}
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Como funciona
            </button>
            <button
              onClick={() => setSlideIdx(1)}
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Desbloqueio QR
            </button>
            <button
              onClick={() => setSlideIdx(2)}
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Segurança
            </button>
            <button
              onClick={onOpenAdmin}
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Painel Admin
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onGoToLogin}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-zinc-950 bg-lime-400 rounded-xl hover:bg-lime-300 transition-colors whitespace-nowrap shrink-0"
            >
              Entrar no App
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Presentation Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Column: Value Proposition & Interactive Slides */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            <p className="text-sm font-semibold text-lime-800">
              Sua cidade. Seu ritmo. Seu ZUUM.
            </p>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 leading-[1.1] [text-wrap:balance]">
              Mobilidade elétrica inteligente para ir mais longe em minutos.
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Conectamos você aos patinetes ZUUM disponíveis pela cidade com desbloqueio por QR Code, tarifas transparentes e gestão completa em tempo real.
            </p>
          </div>

          {/* Interactive 3-Step Feature Card */}
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="w-11 h-11 rounded-xl bg-zinc-950 text-lime-400 flex items-center justify-center shrink-0">
                <SlideIcon className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSlideIdx((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1))}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center text-zinc-700 transition-colors"
                  aria-label="Etapa anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSlideIdx((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1))}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center text-zinc-700 transition-colors"
                  aria-label="Próxima etapa"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                <span>Passo {slideIdx + 1} de {SLIDES.length}</span>
                <span aria-hidden="true">·</span>
                <span className="text-lime-800 font-semibold">{current.metric}</span>
              </div>
              <h2 className="text-xl font-bold text-zinc-950">{current.title}</h2>
              <p className="text-sm text-zinc-600 leading-relaxed">{current.description}</p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Ver passo ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === slideIdx ? 'w-8 bg-zinc-950' : 'w-2 bg-zinc-300 hover:bg-zinc-400'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={onDemoLogin}
                className="min-h-[52px] px-5 py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                <Zap className="w-4 h-4" />
                Testar App Agora (Demo)
              </button>
              <button
                onClick={onGoToRegister}
                className="min-h-[52px] px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                Criar Conta
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm">
              <button
                onClick={onGoToLogin}
                className="text-zinc-600 hover:text-zinc-950 font-medium underline underline-offset-4 min-h-[44px]"
              >
                Já tenho conta · Fazer login
              </button>
              <button
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-zinc-700 hover:text-zinc-950 font-semibold min-h-[44px]"
              >
                <Building2 className="w-4 h-4" />
                Acessar Painel Administrativo
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Visual Showcase + Transparent Pricing Strip */}
        <div className="lg:col-span-6 flex flex-col gap-5">
         <div className="relative rounded-3xl overflow-hidden bg-zinc-950 flex-1 min-h-[200px] lg:min-h-[420px] flex items-start">
            <img
              src={ZUUM_ASSETS.heroScooter}
              alt="Patinete elétrico ZUUM na Avenida Principal em frente à Praça da Matriz de Jaguaruana, CE"
              className="w-full h-auto object-contain object-top"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white space-y-2">
              <p className="text-xs font-medium text-lime-400">
                Jaguaruana — CE · Praça da Matriz e Centro
              </p>
              <p className="text-lg sm:text-xl font-bold leading-snug">
                Mobilidade elétrica pensada para conectar a Matriz, o comércio local e o campus do IFCE.
              </p>
            </div>
          </div>

          {/* 3-Column KPI & Pricing Summary Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-xs text-zinc-500">Desbloqueio</p>
              <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                {formatBRL(pricing.unlockFee)}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-xs text-zinc-500">Por minuto</p>
              <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                {formatBRL(pricing.pricePerMinute)}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-xs text-zinc-500">Velocidade máx.</p>
              <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                20 km/h
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
