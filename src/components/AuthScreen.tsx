import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Zap,
  Building2,
} from 'lucide-react';
import { ZuumLogo } from './ZuumLogo';
import { AuthMode } from '../types/zuum';
import { formatCPFInput, formatPhoneInput } from '../utils/formatters';
import { LegalDocType } from './LegalSafetyModal';

interface AuthScreenProps {
  mode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  onBackToOnboarding: () => void;
  onLoginSubmit: (email: string, password: string) => { ok: boolean; error?: string };
  onRegisterSubmit: (data: {
    name: string;
    email: string;
    phone: string;
    cpf: string;
  }) => { ok: boolean; error?: string };
  onDemoLogin: () => void;
  onOpenAdmin: () => void;
  onOpenLegalDoc: (doc: LegalDocType) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  mode,
  onChangeMode,
  onBackToOnboarding,
  onLoginSubmit,
  onRegisterSubmit,
  onDemoLogin,
  onOpenAdmin,
  onOpenLegalDoc,
}) => {
  // Login state
  const [loginEmail, setLoginEmail] = useState('lucas@zuum.com.br');
  const [loginPassword, setLoginPassword] = useState('zuum123');
  const [showPassword, setShowPassword] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCpf, setRegCpf] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedSafety, setAcceptedSafety] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<'email' | 'code' | 'done'>('email');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError('Preencha seu e-mail e senha para entrar.');
      return;
    }
    const res = onLoginSubmit(loginEmail.trim(), loginPassword);
    if (!res.ok) {
      setError(res.error || 'Não foi possível validar seu acesso.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regCpf.trim() || !regPassword.trim()) {
      setError('Preencha todos os campos obrigatórios para criar sua conta.');
      return;
    }
    if (regCpf.replace(/\D/g, '').length < 11) {
      setError('Informe um CPF válido com 11 dígitos.');
      return;
    }
    if (regPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (!acceptedTerms || !acceptedSafety) {
      setError('Aceite os Termos de Uso, Política de Privacidade e Orientações de Segurança.');
      return;
    }
    const res = onRegisterSubmit({
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      cpf: regCpf.trim(),
    });
    if (!res.ok) {
      setError(res.error || 'Erro ao criar cadastro.');
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (forgotStep === 'email') {
      if (!forgotEmail.includes('@')) {
        setError('Informe um endereço de e-mail válido.');
        return;
      }
      setForgotStep('code');
    } else if (forgotStep === 'code') {
      if (recoveryCode.trim().length < 4 || newPassword.length < 6) {
        setError('Informe o código demonstrativo (ex: 4820) e uma nova senha com 6+ caracteres.');
        return;
      }
      setForgotStep('done');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 flex flex-col">
      <header className="bg-white border-b border-zinc-200 px-4 sm:px-8 h-16 flex items-center justify-between">
        <button
          onClick={onBackToOnboarding}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
        <ZuumLogo variant="dark" size="sm" />
        <button
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 min-h-[44px]"
        >
          <Building2 className="w-4 h-4" />
          Admin
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Mode Switch Tabs */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onChangeMode('login');
                }}
                className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
                  mode === 'login' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onChangeMode('register');
                }}
                className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
                  mode === 'register' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Criar Conta
              </button>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* LOGIN FORM (Screen 4) */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-zinc-950">
                  Bem-vindo de volta
                </h1>
                <p className="text-sm text-zinc-600">
                  Acesse sua conta ZUUM para localizar e desbloquear patinetes.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    E-mail
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-pass" className="block text-xs font-semibold text-zinc-700">
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setForgotStep('email');
                        onChangeMode('forgot');
                      }}
                      className="text-xs font-semibold text-lime-800 hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Digite sua senha"
                      className="w-full min-h-[48px] pl-4 pr-12 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-1 top-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-500 hover:text-zinc-950"
                      aria-label="Mostrar ou ocultar senha"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors"
              >
                Entrar na Plataforma
              </button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-zinc-500">Acesso rápido de demonstração</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onDemoLogin}
                className="w-full min-h-[48px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Zap className="w-4 h-4" />
                Entrar como Cliente Demo (Lucas Mendes)
              </button>

              <p className="text-xs text-center text-zinc-500">
                Ambiente demonstrativo. Nenhum dado bancário ou cobrança real é efetuada.
              </p>
            </form>
          )}

          {/* REGISTER FORM (Screen 3) */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-zinc-950">
                  Crie sua conta ZUUM
                </h1>
                <p className="text-sm text-zinc-600">
                  Cadastro rápido e seguro para começar a rodar pela cidade.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Nome completo
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ex: Ana Paula Silva"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-zinc-700 mb-1">
                    E-mail
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ana@exemplo.com.br"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Celular
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(formatPhoneInput(e.target.value))}
                      placeholder="(88) 99999-9999"
                      className="w-full min-h-[46px] px-4 rounded-xl border border-zinc-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-zinc-950"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-cpf" className="block text-xs font-semibold text-zinc-700 mb-1">
                      CPF
                    </label>
                    <input
                      id="reg-cpf"
                      type="text"
                      value={regCpf}
                      onChange={(e) => setRegCpf(formatCPFInput(e.target.value))}
                      placeholder="000.000.000-00"
                      className="w-full min-h-[46px] px-4 rounded-xl border border-zinc-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-zinc-950"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-pass" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Crie uma senha
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>
              </div>

              {/* Mandatory Terms, Privacy & Safety Agreements */}
              <div className="space-y-2.5 pt-1 text-xs text-zinc-600">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-zinc-950 rounded"
                  />
                  <span>
                    Concordo com os{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegalDoc('terms')}
                      className="font-semibold text-zinc-950 underline"
                    >
                      Termos de Uso
                    </button>{' '}
                    e a{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegalDoc('privacy')}
                      className="font-semibold text-zinc-950 underline"
                    >
                      Política de Privacidade (LGPD)
                    </button>
                    .
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedSafety}
                    onChange={(e) => setAcceptedSafety(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-zinc-950 rounded"
                  />
                  <span>
                    Li as{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegalDoc('safety')}
                      className="font-semibold text-zinc-950 underline"
                    >
                      Orientações de Segurança
                    </button>{' '}
                    para condução urbana (maior de 18 anos, 1 ocupante por patinete).
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm transition-colors"
              >
                Finalizar Cadastro (R$ 20,00 Bônus Demo)
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD (Screen 5) */}
          {mode === 'forgot' && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-zinc-950">
                  Recuperar senha
                </h1>
                <p className="text-sm text-zinc-600">
                  Fluxo demonstrativo para redefinição segura da sua senha ZUUM.
                </p>
              </div>

              {forgotStep === 'done' ? (
                <div className="space-y-4 py-2">
                  <div className="p-4 rounded-2xl bg-lime-50 border border-lime-300 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-lime-800 shrink-0 mt-0.5" />
                    <div className="text-sm text-zinc-800">
                      <p className="font-semibold">Senha redefinida com sucesso!</p>
                      <p className="text-zinc-600 mt-0.5">
                        Você já pode entrar na plataforma com sua nova senha.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeMode('login')}
                    className="w-full min-h-[48px] rounded-xl bg-zinc-950 text-white font-semibold text-sm"
                  >
                    Voltar para o Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  {forgotStep === 'email' ? (
                    <div>
                      <label htmlFor="forgot-email" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        E-mail cadastrado
                      </label>
                      <input
                        id="forgot-email"
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="seu@email.com"
                        className="w-full min-h-[48px] px-4 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="p-3 rounded-xl bg-zinc-100 text-xs text-zinc-700">
                        Código de verificação enviado para <strong>{forgotEmail}</strong>. (Use qualquer código de 4 dígitos, ex: <strong>4820</strong>)
                      </div>
                      <div>
                        <label htmlFor="rec-code" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Código de verificação
                        </label>
                        <input
                          id="rec-code"
                          type="text"
                          value={recoveryCode}
                          onChange={(e) => setRecoveryCode(e.target.value)}
                          placeholder="4820"
                          className="w-full min-h-[48px] px-4 rounded-xl border border-zinc-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-zinc-950"
                        />
                      </div>
                      <div>
                        <label htmlFor="rec-pass" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Nova senha
                        </label>
                        <input
                          id="rec-pass"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="w-full min-h-[48px] px-4 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-950"
                        />
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm"
                  >
                    {forgotStep === 'email' ? 'Enviar código de verificação' : 'Redefinir senha'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeMode('login')}
                    className="w-full min-h-[44px] text-sm font-medium text-zinc-600 hover:text-zinc-950"
                  >
                    Cancelar e voltar ao login
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
