import React, { useState } from 'react';
import { CheckCircle2, Leaf, Star, X, MapPin } from 'lucide-react';
import { Trip } from '../types/zuum';
import { formatBRL, formatDurationMMSS } from '../utils/formatters';

interface TripSummaryAndRatingModalProps {
  trip: Trip | null;
  onClose: () => void;
  onSubmitRating: (tripId: string, rating: number, tags: string[], comment: string) => void;
}

const FEEDBACK_TAGS = [
  'Fácil desbloqueio',
  'Bateria ótima',
  'Condução suave',
  'Patinete limpo',
  'Estacionamento prático',
];

export const TripSummaryAndRatingModal: React.FC<TripSummaryAndRatingModalProps> = ({
  trip,
  onClose,
  onSubmitRating,
}) => {
  const [rating, setRating] = useState<number>(trip?.rating || 5);
  const [selectedTags, setSelectedTags] = useState<string[]>(trip?.reviewTags || []);
  const [comment, setComment] = useState<string>(trip?.reviewComment || '');
  const [submitted, setSubmitted] = useState<boolean>(Boolean(trip?.rating));

  if (!trip) return null;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitRating(trip.id, rating, selectedTags, comment.trim());
    setSubmitted(true);
  };

  const co2SavedGrams = Math.round(trip.distanceKm * 180);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-summary-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Receipt Banner */}
        <div className="bg-zinc-950 text-white px-6 py-5 flex items-start justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-400">
              <CheckCircle2 className="w-4 h-4" />
              Viagem finalizada com segurança
            </div>
            <h2 id="trip-summary-title" className="text-xl font-bold">
              Resumo da viagem · {trip.scooterCode}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-300"
            aria-label="Fechar resumo da viagem"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Route Info */}
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-zinc-700">
              <MapPin className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
              <span>
                <strong>Início:</strong> {trip.startAddress}
              </span>
            </div>
            <div className="flex items-center gap-2 text-zinc-700">
              <MapPin className="w-3.5 h-3.5 text-lime-700 shrink-0" />
              <span>
                <strong>Destino:</strong> {trip.endAddress}
              </span>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl border border-zinc-200">
              <p className="text-xs text-zinc-500">Duração</p>
              <p className="text-base font-bold font-mono tabular-nums text-zinc-950 mt-0.5">
                {formatDurationMMSS(trip.durationSeconds)}
              </p>
            </div>
            <div className="p-3 rounded-xl border border-zinc-200">
              <p className="text-xs text-zinc-500">Distância</p>
              <p className="text-base font-bold font-mono tabular-nums text-zinc-950 mt-0.5">
                {trip.distanceKm.toFixed(2).replace('.', ',')} km
              </p>
            </div>
            <div className="p-3 rounded-xl border border-zinc-200">
              <p className="text-xs text-zinc-500">CO₂ evitado</p>
              <p className="text-base font-bold font-mono tabular-nums text-lime-800 mt-0.5 flex items-center justify-center gap-1">
                <Leaf className="w-3.5 h-3.5" />
                {co2SavedGrams} g
              </p>
            </div>
          </div>

          {/* Itemized Financial Breakdown */}
          <div className="space-y-2 border-t border-b border-zinc-200 py-4 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Taxa de desbloqueio</span>
              <span className="font-mono tabular-nums">{formatBRL(trip.unlockFee)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Tempo de utilização</span>
              <span className="font-mono tabular-nums">{formatBRL(trip.minuteCost)}</span>
            </div>
            {trip.discountApplied > 0 && (
              <div className="flex justify-between text-lime-800 font-medium">
                <span>Desconto promocional</span>
                <span className="font-mono tabular-nums">- {formatBRL(trip.discountApplied)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-zinc-100">
              <div>
                <span className="font-bold text-zinc-950">Total demonstrativo</span>
                <p className="text-xs text-zinc-500">{trip.paymentMethodLabel}</p>
              </div>
              <span className="text-2xl font-bold font-mono tabular-nums text-zinc-950">
                {formatBRL(trip.totalCost)}
              </span>
            </div>
          </div>

          {/* Screen 22: Experience Rating */}
          {submitted ? (
            <div className="p-4 rounded-2xl bg-lime-50 border border-lime-300 text-center space-y-1">
              <p className="text-sm font-bold text-zinc-950">
                Obrigado pela sua avaliação ({rating}/5 estrelas)!
              </p>
              <p className="text-xs text-zinc-600">
                Seu feedback ajuda a manter a frota ZUUM sempre pronta.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSaveReview} className="space-y-4">
              <div className="space-y-2 text-center">
                <h3 className="text-sm font-bold text-zinc-950">
                  Como foi sua experiência com o ZUUM?
                </h3>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-zinc-100 transition-colors"
                      aria-label={`Avaliar com ${star} estrelas`}
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating
                            ? 'fill-lime-400 text-zinc-950'
                            : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {FEEDBACK_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-zinc-950 text-lime-400 border-zinc-950'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Comentário opcional sobre o patinete ou trajeto..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
              />

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm"
              >
                Enviar Avaliação
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
