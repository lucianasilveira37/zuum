import React, { useState } from 'react';
import { Clock, MapPin, Star, ChevronRight, Leaf } from 'lucide-react';
import { Trip } from '../types/zuum';
import { formatBRL, formatDateTimeBR, formatDurationMMSS } from '../utils/formatters';

interface HistoryViewProps {
  trips: Trip[];
  onSelectTrip: (trip: Trip) => void;
  onGoToMap: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  trips,
  onSelectTrip,
  onGoToMap,
}) => {
  const [filterRating, setFilterRating] = useState<'all' | 'unrated'>('all');

  const filteredTrips = trips.filter((t) => {
    if (filterRating === 'unrated') return t.rating === null;
    return true;
  });

  const totalKm = trips.reduce((acc, t) => acc + t.distanceKm, 0);
  const totalSpent = trips.reduce((acc, t) => acc + t.totalCost, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950">
            Histórico de aluguéis
          </h1>
          <p className="text-sm text-zinc-600">
            Consulte trajetos concluídos, recibos detalhados e avaliações enviadas.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-xl">
          <button
            type="button"
            onClick={() => setFilterRating('all')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
              filterRating === 'all' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
            }`}
          >
            Todas ({trips.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRating('unrated')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
              filterRating === 'unrated' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
            }`}
          >
            Sem avaliação
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl border border-zinc-200 bg-white">
          <p className="text-xs text-zinc-500">Viagens realizadas</p>
          <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
            {trips.length}
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-zinc-200 bg-white">
          <p className="text-xs text-zinc-500">Distância total</p>
          <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
            {totalKm.toFixed(1).replace('.', ',')} km
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-zinc-200 bg-white">
          <p className="text-xs text-zinc-500">Total em corridas</p>
          <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
            {formatBRL(totalSpent)}
          </p>
        </div>
      </div>

      {/* Trip Rows */}
      {filteredTrips.length === 0 ? (
        <div className="p-10 rounded-2xl border border-zinc-200 bg-zinc-50 text-center space-y-3">
          <p className="text-base font-bold text-zinc-950">Nenhuma viagem encontrada neste filtro</p>
          <p className="text-sm text-zinc-600">
            Inicie uma nova corrida pelo mapa interativo para registrar seu próximo trajeto.
          </p>
          <button
            type="button"
            onClick={onGoToMap}
            className="min-h-[44px] px-5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm"
          >
            Explorar mapa agora
          </button>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white overflow-hidden">
          {filteredTrips.map((trip) => (
            <button
              key={trip.id}
              type="button"
              onClick={() => onSelectTrip(trip)}
              className="w-full p-4 sm:p-5 text-left hover:bg-zinc-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono font-bold text-zinc-950">{trip.scooterCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateTimeBR(trip.startedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{trip.paymentMethodLabel}</span>
                </div>

                <p className="text-sm font-semibold text-zinc-950 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-lime-700 shrink-0" />
                  <span>
                    {trip.startAddress} → {trip.endAddress}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDurationMMSS(trip.durationSeconds)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {trip.distanceKm.toFixed(2).replace('.', ',')} km
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-lime-800 font-medium">
                    <Leaf className="w-3.5 h-3.5" />
                    {Math.round(trip.distanceKm * 180)} g CO₂ evitado
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="text-left sm:text-right">
                  <p className="text-lg font-bold font-mono tabular-nums text-zinc-950">
                    {formatBRL(trip.totalCost)}
                  </p>
                  <p className="text-xs text-zinc-500 inline-flex items-center gap-1">
                    {trip.rating ? (
                      <>
                        <Star className="w-3.5 h-3.5 fill-lime-400 text-zinc-950" />
                        <span>Avaliada ({trip.rating}/5)</span>
                      </>
                    ) : (
                      <span className="text-lime-800 font-semibold">Avaliar corrida</span>
                    )}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-zinc-400" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
