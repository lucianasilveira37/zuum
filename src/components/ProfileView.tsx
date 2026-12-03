import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Lock,
  LogOut,
  Building2,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { User } from '../types/zuum';
import { LegalDocType } from './LegalSafetyModal';
import { formatPhoneInput } from '../utils/formatters';

interface ProfileViewProps {
  user: User;
  onUpdateProfile: (updates: { name: string; phone: string }) => void;
  onOpenLegalDoc: (doc: LegalDocType) => void;
  onOpenAdmin: () => void;
  onResetDemoData: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateProfile,
  onOpenLegalDoc,
  onOpenAdmin,
  onResetDemoData,
  onLogout,
}) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateProfile({ name: name.trim(), phone: phone.trim() });
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950">
          Perfil do usuário
        </h1>
        <p className="text-sm text-zinc-600">
          Gerencie seus dados pessoais, preferências de privacidade e acesso ao sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Profile Info & Stats */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-2xl border border-zinc-200 bg-white flex flex-col sm:flex-row sm:items-center gap-5">
            <img
              src={user.avatarUrl}
              alt={`Foto de ${user.name}`}
              className="w-20 h-20 rounded-2xl object-cover border border-zinc-200 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="space-y-1 flex-1">
              <h2 className="text-xl font-bold text-zinc-950">{user.name}</h2>
              <p className="text-sm text-zinc-600">{user.email}</p>
              <p className="text-xs text-zinc-500 font-mono">CPF: {user.cpf}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl border border-zinc-200 bg-white">
              <p className="text-xs text-zinc-500">Corridas</p>
              <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                {user.totalTrips}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-zinc-200 bg-white">
              <p className="text-xs text-zinc-500">Distância</p>
              <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                {user.totalKm.toFixed(1).replace('.', ',')} km
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-zinc-200 bg-white">
              <p className="text-xs text-zinc-500">CO₂ evitado</p>
              <p className="text-xl font-bold font-mono tabular-nums text-lime-800 mt-1">
                {user.co2SavedKg.toFixed(1).replace('.', ',')} kg
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-4"
          >
            <h3 className="text-base font-bold text-zinc-950">Editar dados cadastrais</h3>
            {savedMsg && (
              <div className="p-3 rounded-xl bg-lime-50 border border-lime-300 text-xs font-semibold text-lime-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Dados atualizados com sucesso.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Nome completo
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Telefone celular
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 text-sm font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="min-h-[46px] px-5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors"
            >
              Salvar alterações
            </button>
          </form>
        </div>

        {/* Right: Security, Legal, Admin Switch & Logout */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-3">
            <h3 className="text-base font-bold text-zinc-950">Segurança e conformidade (LGPD)</h3>
            <div className="divide-y divide-zinc-100">
              <button
                type="button"
                onClick={() => onOpenLegalDoc('safety')}
                className="w-full min-h-[48px] py-2 flex items-center gap-3 text-left text-sm font-medium text-zinc-800 hover:text-zinc-950"
              >
                <ShieldCheck className="w-4 h-4 text-lime-700 shrink-0" />
                Orientações de Segurança no Trânsito
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalDoc('terms')}
                className="w-full min-h-[48px] py-2 flex items-center gap-3 text-left text-sm font-medium text-zinc-800 hover:text-zinc-950"
              >
                <FileText className="w-4 h-4 text-zinc-700 shrink-0" />
                Termos de Uso da Plataforma
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalDoc('privacy')}
                className="w-full min-h-[48px] py-2 flex items-center gap-3 text-left text-sm font-medium text-zinc-800 hover:text-zinc-950"
              >
                <Lock className="w-4 h-4 text-zinc-700 shrink-0" />
                Política de Privacidade e Dados
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-3">
            <h3 className="text-base font-bold text-zinc-950">Controles de apresentação</h3>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="w-full min-h-[48px] px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-lime-400 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Building2 className="w-4 h-4" />
              Acessar Painel Administrativo
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="w-full min-h-[46px] px-4 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar dados iniciais da demo
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[46px] px-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
