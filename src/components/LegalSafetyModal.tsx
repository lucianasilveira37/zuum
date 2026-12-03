import React from 'react';
import { X, ShieldCheck, FileText, Lock } from 'lucide-react';

export type LegalDocType = 'terms' | 'privacy' | 'safety';

interface LegalSafetyModalProps {
  docType: LegalDocType | null;
  onClose: () => void;
}

export const LegalSafetyModal: React.FC<LegalSafetyModalProps> = ({ docType, onClose }) => {
  if (!docType) return null;

  const content = {
    terms: {
      title: 'Termos de Uso — ZUUM Mobilidade',
      icon: <FileText className="w-5 h-5 text-zinc-950" />,
      sections: [
        {
          heading: '1. Objeto e Natureza do Serviço',
          text: 'A ZUUM disponibiliza uma plataforma digital para localização, desbloqueio e aluguel temporário de patinetes elétricos compartilhados em áreas urbanas autorizadas. Neste ambiente demonstrativo, todas as operações financeiras e trajetos são simulações para validação comercial.',
        },
        {
          heading: '2. Elegibilidade e Cadastro',
          text: 'O uso dos veículos é exclusivo para maiores de 18 anos com cadastro válido. O usuário compromete-se a fornecer dados verdadeiros e manter suas credenciais de acesso sob sigilo.',
        },
        {
          heading: '3. Tarifas e Estacionamento',
          text: 'As corridas são calculadas pela soma da taxa de desbloqueio e do valor por minuto utilizado, conforme tabela vigente exibida antes do início de cada viagem. O veículo deve ser devolvido exclusivamente em pontos de estacionamento autorizados no mapa.',
        },
      ],
    },
    privacy: {
      title: 'Política de Privacidade e Proteção de Dados (LGPD)',
      icon: <Lock className="w-5 h-5 text-zinc-950" />,
      sections: [
        {
          heading: '1. Coleta e Finalidade dos Dados',
          text: 'Coletamos nome, e-mail, telefone, CPF e geolocalização exclusivamente para autenticação segura, prevenção a fraudes, exibição de patinetes próximos e registro operacional de viagens.',
        },
        {
          heading: '2. Armazenamento e Segurança',
          text: 'Dados sensíveis e tokens de sessão seguem boas práticas de criptografia e controle de acesso por perfil (cliente vs. operador administrativo). Nenhum dado bancário real é processado neste protótipo.',
        },
        {
          heading: '3. Direitos do Titular',
          text: 'Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode consultar, corrigir ou solicitar a exclusão da sua conta diretamente nas configurações do perfil ou pela Central de Ajuda.',
        },
      ],
    },
    safety: {
      title: 'Orientações de Segurança no Trânsito',
      icon: <ShieldCheck className="w-5 h-5 text-zinc-950" />,
      sections: [
        {
          heading: '1. Equipamento e Velocidade',
          text: 'Recomendamos fortemente o uso de capacete. Os patinetes ZUUM possuem limitador eletrônico de 20 km/h. Respeite sempre a sinalização viária e reduza em cruzamentos.',
        },
        {
          heading: '2. Onde Circular',
          text: 'Dê preferência absoluta a ciclovias, ciclofaixas e vias com limite de até 40 km/h. Nunca trafegue em calçadas destinadas exclusivamente a pedestres ou rodovias expressas.',
        },
        {
          heading: '3. Conduta de Uso',
          text: 'Apenas 1 condutor por patinete. Proibido conduzir sob efeito de álcool, utilizando fones de ouvido com cancelamento total ou manuseando o celular durante o deslocamento.',
        },
      ],
    },
  }[docType];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-zinc-200 shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-lime-400 flex items-center justify-center shrink-0">
              {content.icon}
            </div>
            <h2 id="legal-modal-title" className="text-base sm:text-lg font-bold text-zinc-950">
              {content.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
            aria-label="Fechar janela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-zinc-600 leading-relaxed">
          {content.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h3 className="font-semibold text-zinc-950">{sec.heading}</h3>
              <p>{sec.text}</p>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-200 bg-zinc-50">
          <button
            onClick={onClose}
            className="w-full min-h-[48px] rounded-xl bg-zinc-950 text-white font-semibold text-sm hover:bg-zinc-800 transition-colors"
          >
            Entendi e fechar
          </button>
        </div>
      </div>
    </div>
  );
};
