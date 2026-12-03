import React, { useState } from 'react';
import {
  Pause,
  Play,
  Square,
  Gauge,
  Navigation,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { ActiveRideState, ParkingZone, PricingConfig, Promotion, User } from '../types/zuum';
import { formatBRL, formatDurationMMSS } from '../utils/formatters';

interface ActiveRideViewProps {
  activeRide: ActiveRideState;
  user: User;
  pricing: PricingConfig;
  promotions: Promotion[];
  parkingZones: ParkingZone[];
  onTogglePause: () => void;
  onFinishRide: (endParkingZoneName: string) => void;
  onOpenSafetyHelp: () => void;
}

export const ActiveRideView: React.FC<ActiveRideViewProps> = ({
  activeRide,
  user,
  pricing,
  promotions,
  parkingZones,
  onTogglePause,
  onFinishRide,
  onOpenSafetyHelp,
}) => {
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [selectedZoneName, setSelectedZoneName] = useState(
    parkingZones[0]?.name || 'Estação Praça da Matriz'
  );

  const activeMinutes = activeRide.elapsedSeconds / 60;
  const pausedMinutes = activeRide.pausedSeconds / 60;
  const hasPass = Boolean(user.activePassName && user.activePassMinutesLeft > 0);
  const unlockFee = hasPass ? 0 : pricing.unlockFee;
  const ridingCost = hasPass ? 0 : activeMinutes * pricing.pricePerMinute + pausedMinutes * pricing.pauseFeePerMinute;

  let discount = activeRide.promoDiscountAmount;
  if (activeRide.promoCodeApplied) {
    const promo = promotions.find((p) => p.code === activeRide.promoCodeApplied);
    if (promo && promo.discountType === 'percent') {
      discount = (unlockFee + ridingCost) * (promo.discountValue / 100);
    }
  }
  const estimatedTotal = Math.max(0, unlockFee + ridingCost - discount);

  return (
    <div className="bg-zinc-950 text-white rounded-3xl border border-zinc-800 shadow-2xl p-5 sm:p-6 space-y-5">
      {/* Header Status */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-lime-400">
            {activeRide.isPaused ? 'Viagem pausada (patinete travado)' : 'Viagem em andamento'}
          </p>
          <h2 className="text-lg font-bold flex items-center gap-2 mt-0.5">
            <span className="font-mono text-white">{activeRide.scooterCode}</span>
            <span className="text-xs font-normal text-zinc-400">· {activeRide.startAddress}</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenSafetyHelp}
          className="min-h-[40px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-300 flex items-center gap-1.5 shrink-0"
        >
          <ShieldCheck className="w-4 h-4 text-lime-400" />
          Suporte
        </button>
      </div>

      {/* Live Stopwatch & Cost Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
          <p className="text-xs text-zinc-400">Cronômetro</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-lime-400 mt-1">
            {formatDurationMMSS(activeRide.elapsedSeconds)}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
          <p className="text-xs text-zinc-400">Valor estimado</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            {formatBRL(estimatedTotal)}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Navigation className="w-3.5 h-3.5" />
            <span>Distância</span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums text-white mt-1">
            {activeRide.distanceKm.toFixed(2).replace('.', ',')} km
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Gauge className="w-3.5 h-3.5" />
            <span>Velocidade</span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums text-white mt-1">
            {activeRide.isPaused ? '0' : activeRide.currentSpeedKmh} km/h
          </p>
        </div>
      </div>

      {/* Controls or End Ride Parking Confirmation */}
      {!confirmEndOpen ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onTogglePause}
            className="min-h-[52px] px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {activeRide.isPaused ? (
              <>
                <Play className="w-4 h-4 text-lime-400" />
                Retomar Viagem
              </>
            ) : (
              <>
                <Pause className="w-4 h-4 text-lime-400" />
                Pausar ({formatBRL(pricing.pauseFeePerMinute)}/min)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setConfirmEndOpen(true)}
            className="min-h-[52px] px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Square className="w-4 h-4 fill-current" />
            Finalizar Aluguel
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-700 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <MapPin className="w-4 h-4 text-lime-400" />
            Selecione o ponto de estacionamento para encerrar:
          </div>
          <select
            value={selectedZoneName}
            onChange={(e) => setSelectedZoneName(e.target.value)}
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
          >
            {parkingZones
              .filter((z) => z.active)
              .map((z) => (
                <option key={z.id} value={z.name}>
                  {z.name} — {z.address}
                </option>
              ))}
          </select>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmEndOpen(false)}
              className="flex-1 min-h-[46px] rounded-xl border border-zinc-700 text-zinc-300 text-sm font-semibold hover:bg-zinc-800"
            >
              Continuar rodando
            </button>
            <button
              type="button"
              onClick={() => onFinishRide(selectedZoneName)}
              className="flex-1 min-h-[46px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-bold"
            >
              Confirmar Encerramento
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
