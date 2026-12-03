import React, { useState } from 'react';
import {
  LayoutDashboard,
  Bike,
  Route,
  Users,
  DollarSign,
  BarChart3,
  ParkingSquare,
  Wrench,
  Tag,
  LogOut,
  ArrowLeft,
  Plus,
  Download,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertCircle,
  Lock,
  Menu,
  X,
} from 'lucide-react';
import {
  MaintenanceTicket,
  ParkingZone,
  PricingConfig,
  Promotion,
  Scooter,
  ScooterStatus,
  ZuumDatabaseState,
} from '../types/zuum';
import { ZuumLogo } from './ZuumLogo';
import {
  downloadCSV,
  formatBRL,
  formatDateTimeBR,
  formatDurationMMSS,
} from '../utils/formatters';

type AdminTab =
  | 'overview'
  | 'fleet'
  | 'trips'
  | 'users'
  | 'pricing'
  | 'reports'
  | 'parking'
  | 'maintenance'
  | 'promotions';

interface AdminPortalProps {
  db: ZuumDatabaseState;
  adminAuthenticated: boolean;
  onAdminLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onAdminLogout: () => void;
  onBackToCustomerApp: () => void;
  onAddScooter: (scooter: Omit<Scooter, 'id' | 'qrCode' | 'totalKm' | 'lastMaintenanceAt'>) => void;
  onUpdateScooterStatus: (scooterId: string, status: ScooterStatus, battery?: number) => void;
  onToggleUserBlock: (userId: string) => void;
  onUpdatePricing: (pricing: PricingConfig) => void;
  onAddParkingZone: (zone: Omit<ParkingZone, 'id' | 'occupied' | 'active'>) => void;
  onToggleParkingZone: (zoneId: string) => void;
  onAdvanceTicketStatus: (ticketId: string) => void;
  onCreatePromotion: (promo: Omit<Promotion, 'id' | 'usageCount' | 'active'>) => void;
  onTogglePromotion: (promoId: string) => void;
}

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Dashboard Geral',
  fleet: 'Frota de Patinetes',
  trips: 'Histórico de Viagens',
  users: 'Usuários',
  pricing: 'Controle de Preços',
  reports: 'Relatórios Financeiros',
  parking: 'Áreas de Estacionamento',
  maintenance: 'Manutenção',
  promotions: 'Promoções e Cupons',
};

const STATUS_LABELS: Record<ScooterStatus, string> = {
  available: 'Disponível',
  in_use: 'Alugado',
  maintenance: 'Em manutenção',
  low_battery: 'Bateria baixa',
};

export const AdminPortal: React.FC<AdminPortalProps> = ({
  db,
  adminAuthenticated,
  onAdminLogin,
  onAdminLogout,
  onBackToCustomerApp,
  onAddScooter,
  onUpdateScooterStatus,
  onToggleUserBlock,
  onUpdatePricing,
  onAddParkingZone,
  onToggleParkingZone,
  onAdvanceTicketStatus,
  onCreatePromotion,
  onTogglePromotion,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin Login Gate State
  const [email, setEmail] = useState('admin@zuum.com.br');
  const [password, setPassword] = useState('zuum2026');
  const [authError, setAuthError] = useState<string | null>(null);

  // Fleet Filters & Add Scooter Form
  const [fleetSearch, setFleetSearch] = useState('');
  const [fleetFilter, setFleetFilter] = useState<'all' | ScooterStatus>('all');
  const [showNewScooter, setShowNewScooter] = useState(false);
  const [newCode, setNewCode] = useState(`ZUM-${111 + db.scooters.length}`);
  const [newModel, setNewModel] = useState('ZUUM S2 Pro');
  const [newBattery, setNewBattery] = useState(100);
  const [newAddress, setNewAddress] = useState('Av. Simão de Góis, 450 — Centro, Jaguaruana');

  // Pricing Form
  const [priceForm, setPriceForm] = useState<PricingConfig>(db.pricing);
  const [priceSaved, setPriceSaved] = useState(false);

  // Parking Form
  const [pkName, setPkName] = useState('');
  const [pkAddress, setPkAddress] = useState('');
  const [pkCapacity, setPkCapacity] = useState(12);

  // Promotion Form
  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoVal, setPromoVal] = useState(15);

  if (!adminAuthenticated) {
    const handleAuth = (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      const res = onAdminLogin(email.trim(), password);
      if (!res.ok) setAuthError(res.error || 'Credenciais administrativas inválidas.');
    };

    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
        <header className="border-b border-zinc-800 px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToCustomerApp}
            className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao App do Cliente
          </button>
          <ZuumLogo variant="light" size="sm" />
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-lime-400 text-zinc-950 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-lime-400">Acesso restrito de operações</p>
                <h1 className="font-display text-xl font-bold">Painel Administrativo ZUUM</h1>
              </div>
            </div>

            {authError && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label htmlFor="adm-email" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  E-mail administrativo
                </label>
                <input
                  id="adm-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                />
              </div>
              <div>
                <label htmlFor="adm-pass" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Senha de operador
                </label>
                <input
                  id="adm-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm transition-colors"
              >
                Autenticar no Painel
              </button>
            </form>

            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-400 space-y-1">
              <p className="font-semibold text-zinc-200">Credenciais de demonstração pré-preenchidas:</p>
              <p className="font-mono">E-mail: admin@zuum.com.br · Senha: zuum2026</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Computed KPIs
  const totalScooters = db.scooters.length;
  const availableCount = db.scooters.filter((s) => s.status === 'available').length;
  const inUseCount = db.scooters.filter((s) => s.status === 'in_use').length;
  const maintenanceCount = db.scooters.filter(
    (s) => s.status === 'maintenance' || s.status === 'low_battery'
  ).length;
  const completedTrips = db.trips.filter((t) => t.status === 'completed');
  const totalRevenue = completedTrips.reduce((sum, t) => sum + t.totalCost, 0);
  const avgTicket = completedTrips.length > 0 ? totalRevenue / completedTrips.length : 0;
  const openTicketsCount = db.maintenanceTickets.filter((t) => t.status !== 'resolved').length;

  const filteredFleet = db.scooters.filter((s) => {
    const matchesStatus = fleetFilter === 'all' || s.status === fleetFilter;
    const q = fleetSearch.trim().toLowerCase();
    const matchesQuery =
      !q || s.code.toLowerCase().includes(q) || s.address.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleCreateScooter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newAddress.trim()) return;
    onAddScooter({
      code: newCode.trim().toUpperCase(),
      model: newModel,
      battery: Math.min(100, Math.max(10, newBattery)),
      status: 'available',
      mapX: Math.floor(22 + Math.random() * 58),
      mapY: Math.floor(24 + Math.random() * 52),
      lat: -23.56 + (Math.random() - 0.5) * 0.01,
      lng: -46.65 + (Math.random() - 0.5) * 0.01,
      address: newAddress.trim(),
      maxSpeedKmh: 20,
    });
    setNewCode(`ZUM-${112 + db.scooters.length}`);
    setShowNewScooter(false);
  };

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePricing(priceForm);
    setPriceSaved(true);
    window.setTimeout(() => setPriceSaved(false), 3000);
  };

  const handleCreateParking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkName.trim() || !pkAddress.trim()) return;
    onAddParkingZone({
      name: pkName.trim(),
      address: pkAddress.trim(),
      mapX: Math.floor(20 + Math.random() * 60),
      mapY: Math.floor(25 + Math.random() * 50),
      capacity: pkCapacity,
    });
    setPkName('');
    setPkAddress('');
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim() || !promoTitle.trim()) return;
    onCreatePromotion({
      code: promoCode.trim().toUpperCase(),
      title: promoTitle.trim(),
      description: promoDesc.trim() || 'Promoção demonstrativa criada pelo administrador.',
      discountType: promoType,
      discountValue: promoVal,
      expiresAt: '2026-12-31',
    });
    setPromoCode('');
    setPromoTitle('');
    setPromoDesc('');
  };

  const handleExportCSV = () => {
    const rows: string[][] = [
      ['ID Viagem', 'Cliente', 'Patinete', 'Início', 'Duração (s)', 'Distância (km)', 'Pagamento', 'Valor (R$)'],
      ...completedTrips.map((t) => [
        t.id,
        t.userName,
        t.scooterCode,
        formatDateTimeBR(t.startedAt),
        String(t.durationSeconds),
        t.distanceKm.toFixed(2),
        t.paymentMethodLabel,
        t.totalCost.toFixed(2),
      ]),
    ];
    downloadCSV('zuum-relatorio-viagens-demo.csv', rows);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Dashboard Geral', icon: LayoutDashboard },
    { id: 'fleet', label: 'Patinetes & Frota', icon: Bike },
    { id: 'trips', label: 'Histórico de Viagens', icon: Route },
    { id: 'users', label: 'Usuários', icon: Users },
    { id: 'pricing', label: 'Controle de Preços', icon: DollarSign },
    { id: 'reports', label: 'Relatórios', icon: BarChart3 },
    { id: 'parking', label: 'Estacionamentos', icon: ParkingSquare },
    { id: 'maintenance', label: 'Manutenção', icon: Wrench },
    { id: 'promotions', label: 'Promoções', icon: Tag },
  ];

  // Weekly Utilization Chart Data (Demonstrative)
  const weeklyChart = [
    { day: 'Seg', rides: 64, rev: 580 },
    { day: 'Ter', rides: 78, rev: 710 },
    { day: 'Qua', rides: 92, rev: 840 },
    { day: 'Qui', rides: 85, rev: 790 },
    { day: 'Sex', rides: 118, rev: 1120 },
    { day: 'Sáb', rides: 142, rev: 1380 },
    { day: 'Dom', rides: 126, rev: 1210 },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 flex">
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden lg:flex w-64 bg-zinc-950 text-white flex-col justify-between shrink-0 border-r border-zinc-800">
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <ZuumLogo variant="light" size="sm" />
            <span className="text-[11px] font-semibold text-lime-400">Admin</span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[42px] px-3.5 rounded-xl flex items-center justify-between text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-lime-400 text-zinc-950'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'maintenance' && openTicketsCount > 0 && (
                    <span
                      className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${
                        active ? 'bg-zinc-950 text-lime-400' : 'bg-zinc-800 text-lime-400'
                      }`}
                    >
                      {openTicketsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800 space-y-2">
          <button
            type="button"
            onClick={onBackToCustomerApp}
            className="w-full min-h-[42px] px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-zinc-200 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            App do Cliente
          </button>
          <button
            type="button"
            onClick={onAdminLogout}
            className="w-full min-h-[42px] px-3 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Encerrar sessão Admin
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-zinc-950/60 backdrop-blur-sm flex">
          <div className="w-72 bg-zinc-950 text-white h-full p-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <ZuumLogo variant="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400"
                  aria-label="Fechar menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-2.5 text-sm font-semibold ${
                        active ? 'bg-lime-400 text-zinc-950' : 'text-zinc-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={onBackToCustomerApp}
              className="w-full min-h-[44px] rounded-xl bg-zinc-900 text-sm font-semibold text-white flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao App do Cliente
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract */}
        <header className="h-16 bg-white border-b border-zinc-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-zinc-200 flex items-center justify-center"
              aria-label="Abrir navegação administrativa"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-zinc-500 hidden sm:inline">Operações ZUUM</span>
              <span className="text-zinc-400 hidden sm:inline">/</span>
              <span className="font-bold text-zinc-950 truncate">{TAB_LABELS[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToCustomerApp}
              className="min-h-[40px] px-3.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-950 whitespace-nowrap"
            >
              Ver App do Cliente
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs font-medium text-zinc-500">Patinetes cadastrados</p>
                  <p className="text-3xl font-bold font-mono tabular-nums text-zinc-950 mt-2">
                    {totalScooters}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">Frota urbana ativa</p>
                </div>
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs font-medium text-zinc-500">Disponíveis agora</p>
                  <p className="text-3xl font-bold font-mono tabular-nums text-lime-800 mt-2">
                    {availableCount}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">Prontos para desbloqueio</p>
                </div>
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs font-medium text-zinc-500">Patinetes alugados</p>
                  <p className="text-3xl font-bold font-mono tabular-nums text-zinc-950 mt-2">
                    {inUseCount}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">Em viagem neste momento</p>
                </div>
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs font-medium text-zinc-500">Em manutenção / alerta</p>
                  <p className="text-3xl font-bold font-mono tabular-nums text-amber-700 mt-2">
                    {maintenanceCount}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">{openTicketsCount} chamados abertos</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Weekly Rides SVG Bar Chart */}
                <div className="lg:col-span-8 p-6 rounded-2xl border border-zinc-200 bg-white space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-zinc-950">
                        Utilização semanal da frota (dados demonstrativos)
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Volume diário de corridas e receita bruta estimada
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-lime-800">
                      Receita acumulada: {formatBRL(totalRevenue + 6630)}
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-52 pt-4 border-b border-zinc-100 pb-2">
                    {weeklyChart.map((d) => {
                      const heightPct = Math.round((d.rides / 150) * 100);
                      return (
                        <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                          <span className="font-mono text-[11px] font-semibold text-zinc-600 tabular-nums">
                            {d.rides}
                          </span>
                          <div className="w-full max-w-[44px] bg-zinc-100 rounded-t-xl h-36 flex items-end overflow-hidden">
                            <div
                              className="w-full bg-lime-400 rounded-t-xl transition-all"
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-zinc-700">{d.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Operational Financial Summary */}
                <div className="lg:col-span-4 p-6 rounded-2xl border border-zinc-200 bg-white space-y-5">
                  <h2 className="text-base font-bold text-zinc-950">Resumo das viagens</h2>
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                      <p className="text-xs text-zinc-500">Receita registrada no protótipo</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                        {formatBRL(totalRevenue)}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                      <p className="text-xs text-zinc-500">Ticket médio por viagem</p>
                      <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                        {formatBRL(avgTicket)}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                      <p className="text-xs text-zinc-500">Tarifa vigente</p>
                      <p className="text-sm font-bold font-mono tabular-nums text-zinc-950 mt-1">
                        {formatBRL(db.pricing.unlockFee)} + {formatBRL(db.pricing.pricePerMinute)}/min
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. FLEET MANAGEMENT TAB */}
          {activeTab === 'fleet' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fleetSearch}
                      onChange={(e) => setFleetSearch(e.target.value)}
                      placeholder="Buscar código ou endereço..."
                      className="min-h-[42px] pl-9 pr-4 rounded-xl border border-zinc-300 bg-white text-sm"
                    />
                  </div>
                  <div className="inline-flex p-1 bg-zinc-200/70 rounded-xl gap-1">
                    {(['all', 'available', 'in_use', 'maintenance'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setFleetFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          fleetFilter === st ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600'
                        }`}
                      >
                        {st === 'all' ? 'Todos' : STATUS_LABELS[st]}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNewScooter((v) => !v)}
                  className="min-h-[44px] px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Cadastrar Novo Patinete
                </button>
              </div>

              {showNewScooter && (
                <form
                  onSubmit={handleCreateScooter}
                  className="p-5 rounded-2xl border border-zinc-200 bg-white grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Código</label>
                    <input
                      type="text"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Modelo</label>
                    <select
                      value={newModel}
                      onChange={(e) => setNewModel(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm bg-white"
                    >
                      <option value="ZUUM S2 Pro">ZUUM S2 Pro</option>
                      <option value="ZUUM Urban X1">ZUUM Urban X1</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Bateria (%)</label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={newBattery}
                      onChange={(e) => setNewBattery(Number(e.target.value))}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Localização inicial</label>
                    <input
                      type="text"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 rounded-xl bg-zinc-950 text-white text-xs font-bold"
                  >
                    Salvar na Frota
                  </button>
                </form>
              )}

              <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 text-xs font-semibold text-zinc-500">
                      <th className="py-3 px-4">Código</th>
                      <th className="py-3 px-4">Modelo</th>
                      <th className="py-3 px-4">Localização</th>
                      <th className="py-3 px-4 text-right">Bateria</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-sm">
                    {filteredFleet.map((s) => (
                      <tr key={s.id} className="hover:bg-zinc-50">
                        <td className="py-3 px-4 font-mono font-bold text-zinc-950">{s.code}</td>
                        <td className="py-3 px-4 text-zinc-700">{s.model}</td>
                        <td className="py-3 px-4 text-zinc-600 max-w-xs truncate">{s.address}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {s.battery}%
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          <span
                            className={
                              s.status === 'available'
                                ? 'text-lime-800'
                                : s.status === 'maintenance' || s.status === 'low_battery'
                                ? 'text-amber-700'
                                : 'text-zinc-700'
                            }
                          >
                            {STATUS_LABELS[s.status]}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          {s.status !== 'available' && (
                            <button
                              type="button"
                              onClick={() => onUpdateScooterStatus(s.id, 'available', 100)}
                              className="px-2.5 py-1.5 rounded-lg bg-lime-400 text-zinc-950 text-xs font-bold"
                            >
                              Liberar (100%)
                            </button>
                          )}
                          {s.status === 'available' && (
                            <button
                              type="button"
                              onClick={() => onUpdateScooterStatus(s.id, 'maintenance')}
                              className="px-2.5 py-1.5 rounded-lg border border-zinc-300 text-zinc-700 text-xs font-semibold hover:bg-zinc-100"
                            >
                              Manutenção
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. TRIPS HISTORY TAB */}
          {activeTab === 'trips' && (
            <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-semibold text-zinc-500">
                    <th className="py-3 px-4">Cliente</th>
                    <th className="py-3 px-4">Patinete</th>
                    <th className="py-3 px-4">Trajeto</th>
                    <th className="py-3 px-4 text-right">Duração</th>
                    <th className="py-3 px-4 text-right">Distância</th>
                    <th className="py-3 px-4">Pagamento</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {db.trips.map((t) => (
                    <tr key={t.id} className="hover:bg-zinc-50">
                      <td className="py-3 px-4 font-semibold text-zinc-950">{t.userName}</td>
                      <td className="py-3 px-4 font-mono text-zinc-800">{t.scooterCode}</td>
                      <td className="py-3 px-4 text-xs text-zinc-600">
                        {t.startAddress} → {t.endAddress}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatDurationMMSS(t.durationSeconds)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {t.distanceKm.toFixed(2).replace('.', ',')} km
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-600">{t.paymentMethodLabel}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-zinc-950">
                        {formatBRL(t.totalCost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. USERS TAB */}
          {activeTab === 'users' && (
            <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-semibold text-zinc-500">
                    <th className="py-3 px-4">Usuário</th>
                    <th className="py-3 px-4">E-mail / Telefone</th>
                    <th className="py-3 px-4">Perfil</th>
                    <th className="py-3 px-4 text-right">Viagens</th>
                    <th className="py-3 px-4 text-right">Saldo Carteira</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {db.users.map((u) => (
                    <tr key={u.id} className="hover:bg-zinc-50">
                      <td className="py-3 px-4 font-semibold text-zinc-950">{u.name}</td>
                      <td className="py-3 px-4 text-xs text-zinc-600">
                        {u.email} · {u.phone}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-zinc-700">
                        {u.role === 'admin' ? 'Administrador' : 'Cliente'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{u.totalTrips}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatBRL(u.walletBalance)}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span className={u.status === 'active' ? 'text-lime-800' : 'text-red-700'}>
                          {u.status === 'active' ? 'Ativo' : 'Bloqueado'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => onToggleUserBlock(u.id)}
                            className="px-3 py-1.5 rounded-lg border border-zinc-300 text-xs font-semibold hover:bg-zinc-100"
                          >
                            {u.status === 'active' ? 'Bloquear' : 'Desbloquear'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 5. PRICING CONTROL TAB */}
          {activeTab === 'pricing' && (
            <form
              onSubmit={handleSavePricing}
              className="max-w-2xl p-6 rounded-2xl border border-zinc-200 bg-white space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-zinc-950">Configuração global de tarifas</h2>
                <p className="text-xs text-zinc-600 mt-1">
                  Alterações salvas aqui atualizam imediatamente os valores exibidos no aplicativo do cliente.
                </p>
              </div>

              {priceSaved && (
                <div className="p-3.5 rounded-xl bg-lime-50 border border-lime-300 text-xs font-semibold text-lime-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Tarifas atualizadas e sincronizadas com o aplicativo do cliente.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Taxa de desbloqueio (R$)
                  </label>
                  <input
                    type="number"
                    step="0.10"
                    min="0"
                    value={priceForm.unlockFee}
                    onChange={(e) =>
                      setPriceForm({ ...priceForm, unlockFee: Number(e.target.value) })
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Valor por minuto (R$)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.10"
                    value={priceForm.pricePerMinute}
                    onChange={(e) =>
                      setPriceForm({ ...priceForm, pricePerMinute: Number(e.target.value) })
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Minuto em pausa (R$)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={priceForm.pauseFeePerMinute}
                    onChange={(e) =>
                      setPriceForm({ ...priceForm, pauseFeePerMinute: Number(e.target.value) })
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Passe Diário (R$)
                  </label>
                  <input
                    type="number"
                    step="0.50"
                    min="1"
                    value={priceForm.dailyPassPrice}
                    onChange={(e) =>
                      setPriceForm({ ...priceForm, dailyPassPrice: Number(e.target.value) })
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-zinc-300 font-mono text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm"
              >
                Aplicar Novas Tarifas
              </button>
            </form>
          )}

          {/* 6. FINANCIAL & UTILIZATION REPORTS TAB */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950">
                    Relatórios financeiros e operacionais (demonstrativos)
                  </h2>
                  <p className="text-xs text-zinc-600">
                    Consolidado de receita por meio de pagamento e exportação gerencial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="min-h-[44px] px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-lime-400" />
                  Exportar CSV de Viagens
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs text-zinc-500">Receita via PIX & Carteira</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                    {formatBRL(totalRevenue * 0.55 + 420)}
                  </p>
                  <p className="text-xs text-lime-800 mt-1">55% das transações urbanas</p>
                </div>
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs text-zinc-500">Cartões Crédito / Débito</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                    {formatBRL(totalRevenue * 0.35 + 280)}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">35% do volume financeiro</p>
                </div>
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white">
                  <p className="text-xs text-zinc-500">Passes e Assinaturas</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                    {formatBRL(totalRevenue * 0.1 + 180)}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">Receita recorrente mensal</p>
                </div>
              </div>
            </div>
          )}

          {/* 7. PARKING ZONES TAB */}
          {activeTab === 'parking' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100">
                {db.parkingZones.map((zone) => (
                  <div key={zone.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-zinc-950">{zone.name}</p>
                      <p className="text-xs text-zinc-600">{zone.address}</p>
                      <p className="text-xs font-mono text-zinc-500 mt-1">
                        Ocupação: {zone.occupied}/{zone.capacity} vagas
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleParkingZone(zone.id)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border ${
                        zone.active
                          ? 'bg-lime-400 text-zinc-950 border-zinc-950'
                          : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                      }`}
                    >
                      {zone.active ? 'Zona Ativa' : 'Desativada'}
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreateParking}
                className="lg:col-span-5 p-6 rounded-2xl border border-zinc-200 bg-white space-y-4 h-fit"
              >
                <h3 className="text-base font-bold text-zinc-950">Nova área de estacionamento</h3>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Nome do ponto</label>
                  <input
                    type="text"
                    value={pkName}
                    onChange={(e) => setPkName(e.target.value)}
                    placeholder="Ex: Hub Metrô Brigadeiro"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Endereço</label>
                  <input
                    type="text"
                    value={pkAddress}
                    onChange={(e) => setPkAddress(e.target.value)}
                    placeholder="Av. Dr. Antônio da Rocha Freitas, 900"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Capacidade de vagas</label>
                  <input
                    type="number"
                    min={4}
                    max={40}
                    value={pkCapacity}
                    onChange={(e) => setPkCapacity(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-zinc-950 text-white text-sm font-bold"
                >
                  Adicionar Ponto ao Mapa
                </button>
              </form>
            </div>
          )}

          {/* 8. MAINTENANCE TAB */}
          {activeTab === 'maintenance' && (
            <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100">
              {db.maintenanceTickets.map((ticket: MaintenanceTicket) => (
                <div
                  key={ticket.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono font-bold text-zinc-950">{ticket.scooterCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>Prioridade {ticket.priority === 'high' ? 'Alta' : ticket.priority === 'medium' ? 'Média' : 'Baixa'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ticket.reportedBy}</span>
                    </div>
                    <p className="text-sm font-semibold text-zinc-950">{ticket.issue}</p>
                    <p className="text-xs text-zinc-500">
                      Responsável: {ticket.technician} · {formatDateTimeBR(ticket.reportedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-zinc-700">
                      {ticket.status === 'open'
                        ? 'Aberto'
                        : ticket.status === 'in_progress'
                        ? 'Em andamento'
                        : 'Resolvido'}
                    </span>
                    {ticket.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceTicketStatus(ticket.id)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-bold"
                      >
                        {ticket.status === 'open' ? 'Iniciar Reparo' : 'Concluir & Liberar'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 9. PROMOTIONS TAB */}
          {activeTab === 'promotions' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100">
                {db.promotions.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-zinc-950">{p.code}</span>
                        <span className="text-xs text-zinc-500 font-mono">
                          ({p.usageCount} usos)
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-zinc-800 mt-0.5">{p.title}</p>
                      <p className="text-xs text-zinc-500">{p.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTogglePromotion(p.id)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border ${
                        p.active
                          ? 'bg-lime-400 text-zinc-950 border-zinc-950'
                          : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                      }`}
                    >
                      {p.active ? 'Ativo' : 'Pausado'}
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreatePromo}
                className="lg:col-span-5 p-6 rounded-2xl border border-zinc-200 bg-white space-y-4 h-fit"
              >
                <h3 className="text-base font-bold text-zinc-950">Criar cupom promocional</h3>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Código do cupom</label>
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Ex: ZUUM25"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Título</label>
                  <input
                    type="text"
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    placeholder="Ex: 25% OFF Fim de Semana"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Tipo</label>
                    <select
                      value={promoType}
                      onChange={(e) => setPromoType(e.target.value as 'percent' | 'fixed')}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-zinc-300 text-sm bg-white"
                    >
                      <option value="percent">Percentual (%)</option>
                      <option value="fixed">Valor fixo (R$)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Valor</label>
                    <input
                      type="number"
                      min={1}
                      value={promoVal}
                      onChange={(e) => setPromoVal(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 text-sm font-mono"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-zinc-950 text-white text-sm font-bold flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-lime-400" />
                  Publicar Promoção
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
