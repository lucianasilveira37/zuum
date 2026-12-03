import React, { useState } from 'react';
import {
  Wallet,
  Plus,
  CreditCard,
  QrCode,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft,
  Info,
} from 'lucide-react';
import { PaymentMethodType, PaymentTransaction, User } from '../types/zuum';
import { formatBRL, formatDateTimeBR } from '../utils/formatters';

interface WalletViewProps {
  user: User;
  transactions: PaymentTransaction[];
  onTopUpWallet: (amount: number, methodLabel: string) => void;
  onAddPaymentMethod: (type: PaymentMethodType, label: string, detail: string) => void;
  onSetDefaultPaymentMethod: (pmId: string) => void;
  onGoToTariffs: () => void;
}

export const WalletView: React.FC<WalletViewProps> = ({
  user,
  transactions,
  onTopUpWallet,
  onAddPaymentMethod,
  onSetDefaultPaymentMethod,
  onGoToTariffs,
}) => {
  const [topUpAmount, setTopUpAmount] = useState<number>(30);
  const [topUpMethod, setTopUpMethod] = useState<'PIX Instantâneo' | 'Cartão de Crédito' | 'Cartão de Débito'>('PIX Instantâneo');
  const [pixSimulatedCode, setPixSimulatedCode] = useState<string | null>(null);
  const [topUpFeedback, setTopUpFeedback] = useState<string | null>(null);

  const [showCardForm, setShowCardForm] = useState(false);
  const [cardType, setCardType] = useState<'credit' | 'debit'>('credit');
  const [cardLast4, setCardLast4] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  const handleTopUp = () => {
    if (topUpMethod === 'PIX Instantâneo' && !pixSimulatedCode) {
      setPixSimulatedCode(
        `00020126580014BR.GOV.BCB.PIX0136ZUUM-DEMO-${Math.floor(100000 + Math.random() * 900000)}`
      );
      return;
    }
    onTopUpWallet(topUpAmount, topUpMethod);
    setPixSimulatedCode(null);
    setTopUpFeedback(`Saldo demonstrativo de ${formatBRL(topUpAmount)} adicionado via ${topUpMethod}.`);
    window.setTimeout(() => setTopUpFeedback(null), 4000);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardLast4.replace(/\D/g, '');
    if (digits.length < 4 || !cardHolder.trim()) return;
    const label = cardType === 'credit' ? 'Cartão de Crédito' : 'Cartão de Débito';
    onAddPaymentMethod(cardType, label, `Final •••• ${digits.slice(-4)} (${cardHolder.trim()})`);
    setCardLast4('');
    setCardHolder('');
    setShowCardForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950">
          Carteira digital
        </h1>
        <p className="text-sm text-zinc-600">
          Gerencie seu saldo, cartões, PIX e acompanhe o extrato demonstrativo.
        </p>
      </div>

      {/* Demonstrative Notice */}
      <div className="p-4 rounded-2xl bg-zinc-100 border border-zinc-200 text-xs text-zinc-700 flex items-center gap-2.5">
        <Info className="w-4 h-4 text-zinc-950 shrink-0" />
        <span>
          Ambiente de protótipo: nenhuma transação bancária ou cobrança real é processada nesta carteira.
        </span>
      </div>

      {topUpFeedback && (
        <div className="p-4 rounded-2xl bg-lime-50 border border-lime-300 text-sm text-zinc-900 flex items-center gap-2.5 font-medium">
          <CheckCircle2 className="w-5 h-5 text-lime-800 shrink-0" />
          <span>{topUpFeedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Balance & Top-Up Card */}
        <div className="lg:col-span-6 space-y-5">
          <div className="p-6 rounded-3xl bg-zinc-950 text-white space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-zinc-400">Saldo disponível ZUUM</p>
                <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-lime-400 mt-1">
                  {formatBRL(user.walletBalance)}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lime-400">
                <Wallet className="w-5 h-5" />
              </div>
            </div>

            {user.activePassName && (
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs">
                <span>
                  Pacote ativo: <strong className="text-lime-400">{user.activePassName}</strong>
                </span>
                <span className="font-mono font-bold">
                  {user.activePassMinutesLeft} min restantes
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onGoToTariffs}
              className="w-full min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-white transition-colors"
            >
              Ver pacotes de minutos e promoções
            </button>
          </div>

          {/* Add Balance Controls */}
          <div className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-4">
            <h2 className="text-base font-bold text-zinc-950">Adicionar saldo demonstrativo</h2>

            <div className="grid grid-cols-3 gap-2">
              {[20, 30, 50].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setTopUpAmount(val);
                    setPixSimulatedCode(null);
                  }}
                  className={`min-h-[44px] rounded-xl border font-mono text-sm font-bold transition-colors ${
                    topUpAmount === val
                      ? 'bg-zinc-950 text-lime-400 border-zinc-950'
                      : 'bg-zinc-50 text-zinc-900 border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  {formatBRL(val)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['PIX Instantâneo', 'Cartão de Crédito', 'Cartão de Débito'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setTopUpMethod(m);
                    setPixSimulatedCode(null);
                  }}
                  className={`min-h-[42px] px-2 rounded-xl border text-xs font-semibold transition-colors ${
                    topUpMethod === m
                      ? 'bg-lime-400 text-zinc-950 border-zinc-950'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  {m.replace(' Instantâneo', '').replace('Cartão de ', '')}
                </button>
              ))}
            </div>

            {pixSimulatedCode && (
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2 text-center">
                <QrCode className="w-16 h-16 mx-auto text-zinc-950" />
                <p className="text-xs font-semibold text-zinc-900">
                  PIX Copia e Cola Demonstrativo
                </p>
                <p className="text-[11px] font-mono text-zinc-600 break-all bg-white p-2 rounded border border-zinc-200">
                  {pixSimulatedCode}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleTopUp}
              className="w-full min-h-[48px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {pixSimulatedCode
                ? `Simular Pagamento PIX (${formatBRL(topUpAmount)})`
                : `Recarregar ${formatBRL(topUpAmount)} via ${topUpMethod}`}
            </button>
          </div>
        </div>

        {/* Saved Payment Methods + Transactions */}
        <div className="lg:col-span-6 space-y-5">
          <div className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-950">Formas de pagamento</h2>
              <button
                type="button"
                onClick={() => setShowCardForm((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-950"
              >
                {showCardForm ? 'Cancelar' : '+ Novo cartão (Demo)'}
              </button>
            </div>

            {showCardForm && (
              <form
                onSubmit={handleSaveCard}
                className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCardType('credit')}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold border ${
                      cardType === 'credit'
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    Crédito
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardType('debit')}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold border ${
                      cardType === 'debit'
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    Débito
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  placeholder="Últimos 4 dígitos (ex: 9012)"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-zinc-300 bg-white text-sm font-mono"
                />
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Nome impresso no cartão"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-zinc-300 bg-white text-sm"
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-zinc-950 text-white text-xs font-bold"
                >
                  Salvar cartão demonstrativo
                </button>
              </form>
            )}

            <div className="divide-y divide-zinc-100">
              {user.paymentMethods.map((pm) => (
                <div key={pm.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-950">{pm.label}</p>
                      <p className="text-xs text-zinc-500">{pm.detail}</p>
                    </div>
                  </div>
                  {pm.isDefault ? (
                    <span className="text-xs font-semibold text-lime-800">Padrão</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetDefaultPaymentMethod(pm.id)}
                      className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 underline min-h-[40px] px-2"
                    >
                      Definir padrão
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Transaction Ledger */}
          <div className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-4">
            <h2 className="text-base font-bold text-zinc-950">Movimentações recentes</h2>
            <div className="divide-y divide-zinc-100">
              {transactions.map((tx) => {
                const isPositive = tx.amount >= 0;
                return (
                  <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isPositive ? 'bg-lime-100 text-lime-900' : 'bg-zinc-100 text-zinc-900'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-950">{tx.description}</p>
                        <p className="text-xs text-zinc-500">
                          {tx.methodLabel} · {formatDateTimeBR(tx.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        isPositive ? 'text-lime-800' : 'text-zinc-950'
                      }`}
                    >
                      {isPositive ? `+ ${formatBRL(tx.amount)}` : formatBRL(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
