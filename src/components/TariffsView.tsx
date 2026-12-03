import React, { useState } from 'react';
import { Tag, Calculator, CheckCircle2, Zap } from 'lucide-react';
import { PricingConfig, Promotion, RidePass, User } from '../types/zuum';
import { formatBRL } from '../utils/formatters';

interface TariffsViewProps {
  pricing: PricingConfig;
  passes: RidePass[];
  promotions: Promotion[];
  user: User;
  onBuyPass: (pass: RidePass) => void;
}

export const TariffsView: React.FC<TariffsViewProps> = ({
  pricing,
  passes,
  promotions,
  user,
  onBuyPass,
}) => {
  const [simMinutes, setSimMinutes] = useState(12);
  const simulatedTotal = pricing.unlockFee + simMinutes * pricing.pricePerMinute;

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950">
          Preços, pacotes e promoções
        </h1>
        <p className="text-sm text-zinc-600">
          Tarifas transparentes atualizadas em tempo real pela gestão ZUUM. Protótipo sem cobranças reais.
        </p>
      </div>

      {/* Base Rates + Interactive Fare Estimator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
            <p className="text-xs font-semibold text-zinc-500">Taxa de desbloqueio</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-2">
              {formatBRL(pricing.unlockFee)}
            </p>
            <p className="text-xs text-zinc-600 mt-1">Cobrada uma única vez por corrida</p>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
            <p className="text-xs font-semibold text-zinc-500">Minuto em movimento</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-2">
              {formatBRL(pricing.pricePerMinute)}
            </p>
            <p className="text-xs text-zinc-600 mt-1">Calculado proporcionalmente</p>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
            <p className="text-xs font-semibold text-zinc-500">Minuto em pausa</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-2">
              {formatBRL(pricing.pauseFeePerMinute)}
            </p>
            <p className="text-xs text-zinc-600 mt-1">Mantenha seu patinete reservado</p>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-zinc-950 text-white space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              <Calculator className="w-4 h-4 text-lime-400" />
              Simulador de viagem
            </span>
            <span className="font-mono text-sm font-bold text-lime-400 tabular-nums">
              {simMinutes} min
            </span>
          </div>
          <input
            type="range"
            min={3}
            max={45}
            value={simMinutes}
            onChange={(e) => setSimMinutes(Number(e.target.value))}
            className="w-full accent-lime-400"
            aria-label="Simular duração da viagem em minutos"
          />
          <div className="flex items-baseline justify-between pt-1 border-t border-zinc-800">
            <span className="text-xs text-zinc-400">Estimativa total</span>
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              {formatBRL(simulatedTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Packages */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-zinc-950">
          Pacotes de utilização
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {passes.map((pass) => {
            const isActive = user.activePassName === pass.name;
            return (
              <div
                key={pass.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between space-y-5 ${
                  isActive ? 'border-zinc-950 bg-lime-50/40' : 'border-zinc-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
                    <span>{pass.validityLabel}</span>
                    <span className="font-mono font-semibold text-lime-800">
                      {pass.minutesIncluded} min inclusos
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-zinc-950">{pass.name}</h3>
                  <p className="text-sm text-zinc-600">{pass.description}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-zinc-100">
                  <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950">
                    {formatBRL(pass.price)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onBuyPass(pass)}
                    className={`w-full min-h-[46px] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
                      isActive
                        ? 'bg-zinc-950 text-lime-400'
                        : 'bg-lime-400 hover:bg-lime-300 text-zinc-950'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Pacote Ativo ({user.activePassMinutesLeft} min)
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        Ativar Pacote (Demo)
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Promotions */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-zinc-950">
          Cupons promocionais disponíveis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promotions
            .filter((p) => p.active)
            .map((promo) => (
              <div
                key={promo.id}
                className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-zinc-950">
                    <Tag className="w-4 h-4 text-lime-700" />
                    {promo.code}
                  </span>
                  <span className="text-xs font-mono text-zinc-500">Até {promo.expiresAt}</span>
                </div>
                <p className="text-sm font-bold text-zinc-900">{promo.title}</p>
                <p className="text-xs text-zinc-600">{promo.description}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
