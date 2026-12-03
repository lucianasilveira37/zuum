import React, { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Wrench,
  PhoneCall,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { Scooter } from '../types/zuum';
import { LegalDocType } from './LegalSafetyModal';

interface HelpCenterViewProps {
  scooters: Scooter[];
  onReportIssue: (scooterId: string, issue: string, priority: 'high' | 'medium' | 'low') => void;
  onOpenLegalDoc: (doc: LegalDocType) => void;
}

const FAQS = [
  {
    q: 'Como faço para desbloquear um patinete ZUUM?',
    a: 'Abra o mapa, toque em um patinete disponível (verde-limão) ou clique no botão "Escanear QR". Aponte para o código no guidão ou digite o código (ex: ZUM-101) e confirme sua forma de pagamento.',
  },
  {
    q: 'Onde posso estacionar ao finalizar a viagem?',
    a: 'Ao encerrar o aluguel, estacione em um dos pontos marcados com "P" no mapa. Isso garante organização urbana, livre circulação de pedestres e recarga eficiente da frota.',
  },
  {
    q: 'Como funciona a cobrança por minuto e os pacotes?',
    a: 'Você paga uma taxa fixa de desbloqueio mais o valor proporcional por minuto utilizado. Com pacotes de minutos ativos, o desbloqueio sai grátis enquanto houver saldo de minutos.',
  },
  {
    q: 'O que fazer se o patinete apresentar falha mecânica ou bateria baixa?',
    a: 'Encerre a viagem com segurança e registre uma ocorrência pelo formulário ao lado. Nossa equipe de manutenção recebe o chamado imediatamente no Painel Operacional.',
  },
];

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({
  scooters,
  onReportIssue,
  onOpenLegalDoc,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedScooterId, setSelectedScooterId] = useState<string>(scooters[0]?.id || '');
  const [issueText, setIssueText] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScooterId || !issueText.trim()) return;
    onReportIssue(selectedScooterId, issueText.trim(), priority);
    setIssueText('');
    setSentSuccess(true);
    window.setTimeout(() => setSentSuccess(false), 4000);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950">
          Central de ajuda e suporte
        </h1>
        <p className="text-sm text-zinc-600">
          Tire dúvidas sobre o funcionamento do ZUUM, reporte ocorrências ou consulte regras de segurança.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* FAQ Accordion */}
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-bold text-zinc-950 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-lime-700" />
            Perguntas frequentes
          </h2>

          <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white overflow-hidden">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 min-h-[56px] text-left flex items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
                  >
                    <span className="text-sm font-semibold text-zinc-950">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-zinc-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-zinc-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Emergency & Safety Quick Card */}
          <div className="p-5 rounded-2xl bg-zinc-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-lime-400">Atendimento e emergência 24h</p>
              <p className="text-sm text-zinc-300">
                Em acidentes ou situações de risco na via, acione o suporte imediato ou consulte o guia de segurança.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenLegalDoc('safety')}
                className="min-h-[44px] px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-lime-400" />
                Guia de Segurança
              </button>
              <a
                href="tel:08000000000"
                className="min-h-[44px] px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-bold flex items-center gap-1.5"
              >
                <PhoneCall className="w-4 h-4" />
                0800 ZUUM (Demo)
              </a>
            </div>
          </div>
        </div>

        {/* Report Scooter Issue Form (Connected directly to Admin Maintenance Queue) */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleReport}
            className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-lime-400 text-zinc-950 flex items-center justify-center">
                <Wrench className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-950">Reportar problema técnico</h2>
                <p className="text-xs text-zinc-500">Envia chamado direto ao Painel Administrativo</p>
              </div>
            </div>

            {sentSuccess && (
              <div className="p-3.5 rounded-xl bg-lime-50 border border-lime-300 text-xs font-semibold text-lime-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Chamado registrado! A equipe técnica já visualiza esta ocorrência no Painel Admin.
              </div>
            )}

            <div>
              <label htmlFor="help-scooter" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Patinete envolvido
              </label>
              <select
                id="help-scooter"
                value={selectedScooterId}
                onChange={(e) => setSelectedScooterId(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 text-sm bg-white"
              >
                {scooters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.address}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="help-priority" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Gravidade
              </label>
              <select
                id="help-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 text-sm bg-white"
              >
                <option value="low">Baixa — Ajuste leve ou limpeza</option>
                <option value="medium">Média — Bateria, painel ou campainha</option>
                <option value="high">Alta — Freio, acelerador ou pneu</option>
              </select>
            </div>

            <div>
              <label htmlFor="help-issue" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Descrição da ocorrência
              </label>
              <textarea
                id="help-issue"
                rows={3}
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder="Descreva o que foi observado no veículo..."
                className="w-full p-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors"
            >
              Enviar chamado técnico
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
