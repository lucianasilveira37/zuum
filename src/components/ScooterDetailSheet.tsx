import React from 'react';
import {
  BatteryCharging,
  MapPin,
  QrCode,
  Volume2,
  X,
  Gauge,
  AlertTriangle,
} from 'lucide-react';
import { ParkingZone, PricingConfig, Scooter } from '../types/zuum';
import { ZUUM_ASSETS } from '../data/seedData';
import { calculateMapDistanceMeters, formatBRL, formatDistance } from '../utils/formatters';

interface ScooterDetailSheetProps {
  scooter: Scooter | null;
  parkingZone: ParkingZone | null;
  userPos: { x: number; y: number };
  pricing: PricingConfig;
  onClose: () => void;
  onScanAndUnlock: (scooter: Scooter) => void;
  onRingBell: (scooterCode: string) => void;
}

export const ScooterDetailSheet: React.FC<ScooterDetailSheetProps> = ({
  scooter,
  parkingZone,
  userPos,
  pricing,
  onClose,
  onScanAndUnlock,
  onRingBell,
}) => {
  if (!scooter && !parkingZone) return null;

  if (parkingZone && !scooter) {
    const freeSlots = Math.max(0, parkingZone.capacity - parkingZone.occupied);
    return (
      <div className="bg-white rounded-t-3xl lg:rounded-2xl border border-zinc-200 shadow-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-lime-800">Ponto de estacionamento autorizado</p>
            <h3 className="text-lg font-bold text-zinc-950 mt-0.5">{parkingZone.name}</h3>
            <p className="text-sm text-zinc-600">{parkingZone.address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-zinc-500 hover:bg-zinc-100"
            aria-label="Fechar detalhes do estacionamento"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
            <p className="text-xs text-zinc-500">Vagas disponíveis</p>
            <p className="text-lg font-bold font-mono tabular-nums text-zinc-950">
              {freeSlots} de {parkingZone.capacity}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
            <p className="text-xs text-zinc-500">Status da zona</p>
            <p className="text-sm font-semibold text-lime-800 mt-1">Ativa 24h</p>
          </div>
        </div>
      </div>
    );
  }

  if (!scooter) return null;

  const distMeters = calculateMapDistanceMeters(
    userPos.x,
    userPos.y,
    scooter.mapX,
    scooter.mapY
  );
  const walkMinutes = Math.max(1, Math.round(distMeters / 75));
  const estRangeKm = Math.round((scooter.battery / 100) * 32);
  const isAvailable = scooter.status === 'available';

  return (
    <div className="bg-white rounded-t-3xl lg:rounded-2xl border border-zinc-200 shadow-xl p-5 space-y-4">
      <div className="w-10 h-1 bg-zinc-300 rounded-full mx-auto lg:hidden" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={ZUUM_ASSETS.scooterModelS}
            alt={`Patinete elétrico ${scooter.model}`}
            className="w-16 h-16 rounded-xl object-cover border border-zinc-200 bg-zinc-100 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
              <span className="font-mono font-bold text-zinc-950">{scooter.code}</span>
              <span aria-hidden="true">·</span>
              <span>{scooter.model}</span>
            </div>
            <h3 className="text-base font-bold text-zinc-950 mt-0.5">
              {isAvailable
                ? 'Disponível para aluguel'
                : scooter.status === 'in_use'
                ? 'Em utilização no momento'
                : scooter.status === 'low_battery'
                ? 'Bateria baixa (recolhimento)'
                : 'Em manutenção técnica'}
            </h3>
            <p className="text-xs text-zinc-600 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[230px]">{scooter.address}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-zinc-500 hover:bg-zinc-100 shrink-0"
          aria-label="Fechar detalhes do patinete"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Battery, Distance & Speed Metrics */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
          <div className="flex items-center gap-1 text-xs text-zinc-500">
            <BatteryCharging className="w-3.5 h-3.5" />
            <span>Bateria</span>
          </div>
          <p className="text-base font-bold font-mono tabular-nums text-zinc-950 mt-1">
            {scooter.battery}%
          </p>
          <p className="text-[11px] text-zinc-500 font-mono">~{estRangeKm} km</p>
        </div>

        <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
          <div className="flex items-center gap-1 text-xs text-zinc-500">
            <MapPin className="w-3.5 h-3.5" />
            <span>Distância</span>
          </div>
          <p className="text-base font-bold font-mono tabular-nums text-zinc-950 mt-1">
            {formatDistance(distMeters)}
          </p>
          <p className="text-[11px] text-zinc-500">{walkMinutes} min a pé</p>
        </div>

        <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
          <div className="flex items-center gap-1 text-xs text-zinc-500">
            <Gauge className="w-3.5 h-3.5" />
            <span>Limite</span>
          </div>
          <p className="text-base font-bold font-mono tabular-nums text-zinc-950 mt-1">
            {scooter.maxSpeedKmh} km/h
          </p>
          <p className="text-[11px] text-zinc-500">Modo urbano</p>
        </div>
      </div>

      {/* Transparent Tariff Line */}
      <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs sm:text-sm">
        <span className="text-zinc-600">Tarifa aplicada</span>
        <span className="font-mono font-bold tabular-nums text-zinc-950">
          {formatBRL(pricing.unlockFee)} desbloqueio + {formatBRL(pricing.pricePerMinute)}/min
        </span>
      </div>

      {!isAvailable ? (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Este veículo não está disponível para desbloqueio agora. Selecione um patinete verde-limão no mapa.
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onRingBell(scooter.code)}
            className="min-h-[48px] px-4 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 shrink-0 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            Sinal sonoro
          </button>
          <button
            type="button"
            onClick={() => onScanAndUnlock(scooter)}
            className="flex-1 min-h-[48px] px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
          >
            <QrCode className="w-4 h-4" />
            Escanear QR e Alugar
          </button>
        </div>
      )}
    </div>
  );
};
