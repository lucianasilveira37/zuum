import React, { useState } from 'react';
import {
  BatteryCharging,
  CreditCard,
  ShieldAlert,
  Tag,
  Wallet,
  X,
  Zap,
  QrCode,
  Check,
} from 'lucide-react';
import { PaymentMethod, PricingConfig, Promotion, Scooter, User } from '../types/zuum';
import { formatBRL } from '../utils/formatters';

interface RideConfirmationModalProps {
  scooter: Scooter | null;
  user: User;
  pricing: PricingConfig;
  promotions: Promotion[];
  onClose: () => void;
  onConfirmStartRide: (params: {
    scooter: Scooter;
    paymentMethod: PaymentMethod;
    promoCodeApplied: string | null;
    promoDiscountEstimate: number;
  }) => void;
}

export const RideConfirmationModal: React.FC<RideConfirmationModalProps> = ({
  scooter,
  user,
  pricing,
  promotions,
  onClose,
  onConfirmStartRide,
}) => {
  const [selectedPmId, setSelectedPmId] = useState<string>(
    user.paymentMethods.find((p) => p.isDefault)?.id || user.paymentMethods[0]?.id || 'pm-wallet'
  );
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  if (!scooter) return null;

  const chosenPm: PaymentMethod =
    user.paymentMethods.find((p) => p.id === selectedPmId) || {
      id: 'pm-wallet',
      type: 'wallet',
      label: 'Carteira ZUUM',
      detail: 'Saldo disponível',
      isDefault: true,
    };

  const hasActivePass = Boolean(user.activePassName && user.activePassMinutesLeft > 0);
  const effectiveUnlockFee = hasActivePass ? 0 : pricing.unlockFee;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const found = promotions.find((p) => p.code.toUpperCase() === code && p.active);
    if (!found) {
      setAppliedPromo(null);
      setPromoMsg('Cupom inválido ou expirado. Teste ZUUM10 ou PRIMEIRAVIAGEM.');
      return;
    }
    setAppliedPromo(found);
    setPromoMsg(`Cupom ${found.code} aplicado: ${found.title}`);
  };

  const handleConfirm = () => {
    setUnlocking(true);
    const discountEstimate = appliedPromo
      ? appliedPromo.discountType === 'fixed'
        ? appliedPromo.discountValue
        : 0
      : 0;

    window.setTimeout(() => {
      setUnlocking(false);
      onConfirmStartRide({
        scooter,
        paymentMethod: chosenPm,
        promoCodeApplied: appliedPromo ? appliedPromo.code : null,
        promoDiscountEstimate: discountEstimate,
      });
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/70 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-ride-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div>
            <p className="text-xs font-semibold text-lime-800">Confirmação do aluguel</p>
            <h2 id="confirm-ride-title" className="text-lg font-bold text-zinc-950">
              Desbloquear {scooter.code}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-zinc-500 hover:bg-zinc-100"
            aria-label="Cancelar desbloqueio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Scooter & Tariff Summary */}
          <div className="p-4 rounded-2xl bg-zinc-950 text-white flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-400">{scooter.model}</p>
              <p className="text-xl font-bold font-mono text-lime-400">{scooter.code}</p>
              <p className="text-xs text-zinc-300 mt-0.5 flex items-center gap-1.5">
                <BatteryCharging className="w-3.5 h-3.5 text-lime-400" />
                <span>{scooter.battery}% de carga disponível</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-400">Tarifa da viagem</p>
              <p className="text-base font-bold font-mono tabular-nums">
                {formatBRL(effectiveUnlockFee)} + {formatBRL(pricing.pricePerMinute)}/min
              </p>
              {hasActivePass && (
                <p className="text-[11px] text-lime-400 mt-0.5">
                  {user.activePassName} ({user.activePassMinutesLeft} min)
                </p>
              )}
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-zinc-700">Forma de pagamento (demonstrativa)</h3>
            <div className="grid grid-cols-1 gap-2">
              {user.paymentMethods.map((pm) => {
                const selected = pm.id === chosenPm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setSelectedPmId(pm.id)}
                    className={`min-h-[52px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      selected
                        ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900">
                        {pm.type === 'wallet' ? (
                          <Wallet className="w-4 h-4" />
                        ) : pm.type === 'pix' ? (
                          <QrCode className="w-4 h-4" />
                        ) : (
                          <CreditCard className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-950">{pm.label}</p>
                        <p className="text-xs text-zinc-500">
                          {pm.type === 'wallet'
                            ? `Saldo atual: ${formatBRL(user.walletBalance)}`
                            : pm.detail}
                        </p>
                      </div>
                    </div>
                    {selected && (
                      <div className="w-6 h-6 rounded-full bg-lime-400 text-zinc-950 flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Promo Code */}
          <div className="space-y-2">
            <label htmlFor="ride-promo" className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
              <Tag className="w-3.5 h-3.5" />
              Cupom promocional (opcional)
            </label>
            <div className="flex gap-2">
              <input
                id="ride-promo"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Ex: ZUUM10 ou PRIMEIRAVIAGEM"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-zinc-950"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="min-h-[44px] px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-semibold text-xs"
              >
                Aplicar
              </button>
            </div>
            {promoMsg && (
              <p className={`text-xs ${appliedPromo ? 'text-lime-800 font-semibold' : 'text-red-600'}`}>
                {promoMsg}
              </p>
            )}
          </div>

          {/* Safety Checklist Notice */}
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-start gap-2.5 text-xs text-zinc-700">
            <ShieldAlert className="w-4 h-4 text-zinc-950 shrink-0 mt-0.5" />
            <span>
              <strong>Lembrete de segurança:</strong> use capacete, prefira ciclovias, respeite 20 km/h e estacione em uma zona P ao finalizar. Nenhuma cobrança real será feita.
            </span>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-200 bg-white">
          <button
            type="button"
            disabled={unlocking}
            onClick={handleConfirm}
            className="w-full min-h-[52px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
          >
            <Zap className="w-4 h-4" />
            {unlocking ? 'Desbloqueando patinete...' : 'Confirmar e Iniciar Viagem'}
          </button>
        </div>
      </div>
    </div>
  );
};
