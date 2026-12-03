import React, { useState, useEffect } from 'react';
import {
  Map,
  History,
  Wallet,
  User as UserIcon,
  QrCode,
  HelpCircle,
  Tag,
  BatteryCharging,
  MapPin,
  Bell,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import {
  ActiveRideState,
  AuthMode,
  CustomerScreen,
  MaintenanceTicket,
  ParkingZone,
  PaymentMethod,
  PaymentMethodType,
  PricingConfig,
  Promotion,
  RidePass,
  Scooter,
  ScooterStatus,
  Trip,
  User,
  ZuumDatabaseState,
} from './types/zuum';
import { zuumRepository } from './services/zuumRepository';
import { ZuumLogo } from './components/ZuumLogo';
import { LegalDocType, LegalSafetyModal } from './components/LegalSafetyModal';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { AuthScreen } from './components/AuthScreen';
import { InteractiveCityMap } from './components/InteractiveCityMap';
import { ScooterDetailSheet } from './components/ScooterDetailSheet';
import { QRScannerModal } from './components/QRScannerModal';
import { RideConfirmationModal } from './components/RideConfirmationModal';
import { ActiveRideView } from './components/ActiveRideView';
import { TripSummaryAndRatingModal } from './components/TripSummaryAndRatingModal';
import { TariffsView } from './components/TariffsView';
import { HistoryView } from './components/HistoryView';
import { WalletView } from './components/WalletView';
import { ProfileView } from './components/ProfileView';
import { HelpCenterView } from './components/HelpCenterView';
import { AdminPortal } from './components/AdminPortal';
import {
  calculateMapDistanceMeters,
  formatBRL,
  formatDistance,
} from './utils/formatters';

export default function App() {
  const [db, setDb] = useState<ZuumDatabaseState>(() => zuumRepository.load());

  // Portal & Navigation State
  const [portal, setPortal] = useState<'customer' | 'admin'>('customer');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);

  const [screen, setScreen] = useState<CustomerScreen>('splash');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Map & Selection State
  const [userPos, setUserPos] = useState({ x: 48, y: 51 });
  const [geoAuthorized, setGeoAuthorized] = useState(false);
  const [selectedScooterId, setSelectedScooterId] = useState<string | null>(null);
  const [selectedParkingId, setSelectedParkingId] = useState<string | null>(null);

  // Modals & Ride Flow State
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrPreselectedScooter, setQrPreselectedScooter] = useState<Scooter | null>(null);
  const [confirmScooter, setConfirmScooter] = useState<Scooter | null>(null);
  const [activeRide, setActiveRide] = useState<ActiveRideState | null>(null);
  const [summaryTripId, setSummaryTripId] = useState<string | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  // Persist DB changes cleanly
  useEffect(() => {
    zuumRepository.save(db);
  }, [db]);

  // Live Active Ride Timer & Urban Route Simulation
  useEffect(() => {
    if (!activeRide) return;
    const interval = window.setInterval(() => {
      setActiveRide((prev) => {
        if (!prev) return null;
        if (prev.isPaused) {
          return { ...prev, pausedSeconds: prev.pausedSeconds + 1 };
        }
        const nextElapsed = prev.elapsedSeconds + 1;
        const speed = 15 + Math.floor(Math.sin(nextElapsed * 0.4) * 3 + 2); // 14-19 km/h
        const addedKm = speed / 3600;
        const lastPt = prev.pathPoints[prev.pathPoints.length - 1];
        // Gentle urban street drift every 2 seconds
        const nextPt =
          nextElapsed % 2 === 0
            ? {
                x: Math.max(14, Math.min(86, lastPt.x + Math.cos(nextElapsed * 0.25) * 0.9)),
                y: Math.max(16, Math.min(84, lastPt.y + Math.sin(nextElapsed * 0.2) * 0.7)),
              }
            : lastPt;
        const nextPoints =
          nextPt !== lastPt ? [...prev.pathPoints.slice(-30), nextPt] : prev.pathPoints;

        return {
          ...prev,
          elapsedSeconds: nextElapsed,
          distanceKm: prev.distanceKm + addedKm,
          currentSpeedKmh: speed,
          pathPoints: nextPoints,
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeRide?.tripId]);

  const currentUser: User | null =
    db.users.find((u) => u.id === currentUserId) || null;

  const selectedScooter =
    db.scooters.find((s) => s.id === selectedScooterId) || null;
  const selectedParking =
    db.parkingZones.find((p) => p.id === selectedParkingId) || null;
  const summaryTrip = db.trips.find((t) => t.id === summaryTripId) || null;

  // Geolocation Handler
  const handleRequestGeo = () => {
    if (!('geolocation' in navigator)) {
      setGeoAuthorized(true);
      showToast('Localização demonstrativa ativada na Praça da Matriz, Jaguaruana - CE.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        setGeoAuthorized(true);
        setUserPos({ x: 48, y: 50 });
        showToast('Localização autorizada com sucesso.');
      },
      () => {
        // Fallback smoothly for sandboxed/iframe preview environments
        setGeoAuthorized(true);
        setUserPos({ x: 48, y: 50 });
        showToast('GPS simulado ativado na região central para demonstração.');
      },
      { timeout: 3500 }
    );
  };

  // Auth Handlers
  const handleDemoCustomerLogin = () => {
    setCurrentUserId('usr-demo-1');
    setScreen('map');
    showToast('Bem-vindo, Lucas Mendes (Conta Demo)');
  };

  const handleCustomerLogin = (email: string, _password: string) => {
    const found = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.role === 'customer'
    );
    if (!found) {
      return {
        ok: false,
        error: 'E-mail não encontrado. Use lucas@zuum.com.br ou crie uma conta.',
      };
    }
    if (found.status === 'blocked') {
      return { ok: false, error: 'Esta conta está temporariamente bloqueada pelo suporte.' };
    }
    setCurrentUserId(found.id);
    setScreen('map');
    showToast(`Login realizado: ${found.name}`);
    return { ok: true };
  };

  const handleCustomerRegister = (data: {
    name: string;
    email: string;
    phone: string;
    cpf: string;
  }) => {
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === data.email.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'Este e-mail já está cadastrado na plataforma.' };
    }
    const newId = `usr-${Date.now()}`;
    const newUser: User = {
      id: newId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      cpf: data.cpf,
      role: 'customer',
      status: 'active',
      walletBalance: 20.0,
      activePassName: null,
      activePassMinutesLeft: 0,
      paymentMethods: [
        {
          id: `pm-w-${Date.now()}`,
          type: 'wallet',
          label: 'Carteira ZUUM',
          detail: 'Bônus demonstrativo de boas-vindas',
          isDefault: true,
        },
        {
          id: `pm-pix-${Date.now()}`,
          type: 'pix',
          label: 'PIX Instantâneo',
          detail: 'Aprovação simulada imediata',
          isDefault: false,
        },
      ],
      avatarUrl: db.users[0].avatarUrl,
      totalTrips: 0,
      totalKm: 0,
      co2SavedKg: 0,
      acceptedTermsAt: new Date().toISOString(),
      safetyBriefingCompleted: true,
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          userId: newId,
          type: 'topup',
          amount: 20.0,
          methodLabel: 'Bônus de Boas-vindas (Demo)',
          description: 'Crédito inicial de boas-vindas ZUUM',
          createdAt: new Date().toISOString(),
          status: 'demonstrative_ok',
        },
        ...prev.transactions,
      ],
    }));
    setCurrentUserId(newId);
    setScreen('map');
    showToast('Conta criada! Você ganhou R$ 20,00 demonstrativos.');
    return { ok: true };
  };

  // Ride Flow Handlers
  const handleOpenQRForScooter = (scooter: Scooter | null) => {
    setQrPreselectedScooter(scooter);
    setQrModalOpen(true);
  };

  const handleScooterScanned = (scooter: Scooter) => {
    setQrModalOpen(false);
    setSelectedScooterId(scooter.id);
    setConfirmScooter(scooter);
  };

  const handleStartRide = ({
    scooter,
    paymentMethod,
    promoCodeApplied,
    promoDiscountEstimate,
  }: {
    scooter: Scooter;
    paymentMethod: PaymentMethod;
    promoCodeApplied: string | null;
    promoDiscountEstimate: number;
  }) => {
    if (!currentUser) return;
    const tripId = `trp-${Date.now()}`;
    setConfirmScooter(null);
    setSelectedScooterId(null);
    setSelectedParkingId(null);

    setDb((prev) => ({
      ...prev,
      scooters: prev.scooters.map((s) =>
        s.id === scooter.id ? { ...s, status: 'in_use' } : s
      ),
      promotions: promoCodeApplied
        ? prev.promotions.map((p) =>
            p.code === promoCodeApplied ? { ...p, usageCount: p.usageCount + 1 } : p
          )
        : prev.promotions,
    }));

    setActiveRide({
      tripId,
      scooterId: scooter.id,
      scooterCode: scooter.code,
      startedAtMs: Date.now(),
      elapsedSeconds: 1,
      pausedSeconds: 0,
      isPaused: false,
      distanceKm: 0.02,
      currentSpeedKmh: 16,
      startAddress: scooter.address,
      paymentMethod,
      promoCodeApplied,
      promoDiscountAmount: promoDiscountEstimate,
      pathPoints: [{ x: scooter.mapX, y: scooter.mapY }],
    });
    setScreen('map');
    showToast(`Patinete ${scooter.code} desbloqueado! Boa viagem.`);
  };

  const handleFinishRide = (endParkingZoneName: string) => {
    if (!activeRide || !currentUser) return;
    const ride = activeRide;
    const endZone = db.parkingZones.find((z) => z.name === endParkingZoneName) || db.parkingZones[0];

    const billedMinutes = Math.max(1, Math.ceil(ride.elapsedSeconds / 60));
    const pausedMinutes = Math.floor(ride.pausedSeconds / 60);
    const hasPass = Boolean(
      currentUser.activePassName && currentUser.activePassMinutesLeft > 0
    );

    const unlockFee = hasPass ? 0 : db.pricing.unlockFee;
    const minuteCost = hasPass
      ? 0
      : Number(
          (
            billedMinutes * db.pricing.pricePerMinute +
            pausedMinutes * db.pricing.pauseFeePerMinute
          ).toFixed(2)
        );

    let discount = ride.promoDiscountAmount;
    if (ride.promoCodeApplied) {
      const promo = db.promotions.find((p) => p.code === ride.promoCodeApplied);
      if (promo && promo.discountType === 'percent') {
        discount = Number(((unlockFee + minuteCost) * (promo.discountValue / 100)).toFixed(2));
      }
    }
    const totalCost = Math.max(0, Number((unlockFee + minuteCost - discount).toFixed(2)));
    const finalPaymentLabel = hasPass
      ? currentUser.activePassName || 'Pacote ZUUM'
      : `${ride.paymentMethod.label} (${ride.paymentMethod.detail})`;

    const completedTrip: Trip = {
      id: ride.tripId,
      userId: currentUser.id,
      userName: currentUser.name,
      scooterId: ride.scooterId,
      scooterCode: ride.scooterCode,
      startedAt: new Date(ride.startedAtMs).toISOString(),
      endedAt: new Date().toISOString(),
      durationSeconds: ride.elapsedSeconds,
      distanceKm: Number(Math.max(0.15, ride.distanceKm).toFixed(2)),
      unlockFee,
      minuteCost,
      discountApplied: discount,
      totalCost,
      paymentMethodLabel: finalPaymentLabel,
      startAddress: ride.startAddress,
      endAddress: endZone ? endZone.name : endParkingZoneName,
      rating: null,
      reviewTags: [],
      reviewComment: '',
      status: 'completed',
    };

    const lastPt = ride.pathPoints[ride.pathPoints.length - 1];
    const newX = endZone ? endZone.mapX : lastPt.x;
    const newY = endZone ? endZone.mapY : lastPt.y;

    setDb((prev) => ({
      ...prev,
      scooters: prev.scooters.map((s) =>
        s.id === ride.scooterId
          ? {
              ...s,
              status: Math.max(15, s.battery - 4) < 20 ? 'low_battery' : 'available',
              battery: Math.max(15, s.battery - 4),
              mapX: newX,
              mapY: newY,
              address: endZone ? `${endZone.name} — ${endZone.address}` : s.address,
              totalKm: Number((s.totalKm + completedTrip.distanceKm).toFixed(1)),
            }
          : s
      ),
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const deductWallet =
          !hasPass && ride.paymentMethod.type === 'wallet' ? totalCost : 0;
        const nextPassMinutes = hasPass
          ? Math.max(0, u.activePassMinutesLeft - billedMinutes)
          : 0;
        return {
          ...u,
          walletBalance: Math.max(0, Number((u.walletBalance - deductWallet).toFixed(2))),
          activePassMinutesLeft: nextPassMinutes,
          activePassName: nextPassMinutes > 0 ? u.activePassName : null,
          totalTrips: u.totalTrips + 1,
          totalKm: Number((u.totalKm + completedTrip.distanceKm).toFixed(1)),
          co2SavedKg: Number(
            (u.co2SavedKg + completedTrip.distanceKm * 0.18).toFixed(2)
          ),
        };
      }),
      trips: [completedTrip, ...prev.trips],
      transactions:
        totalCost > 0
          ? [
              {
                id: `tx-${Date.now()}`,
                userId: currentUser.id,
                type: 'ride',
                amount: -totalCost,
                methodLabel: ride.paymentMethod.label,
                description: `Viagem ${ride.scooterCode} · ${billedMinutes} min`,
                createdAt: new Date().toISOString(),
                status: 'demonstrative_ok',
              },
              ...prev.transactions,
            ]
          : prev.transactions,
    }));

    setUserPos({ x: newX, y: newY });
    setActiveRide(null);
    setSummaryTripId(completedTrip.id);
  };

  const handleSubmitRating = (
    tripId: string,
    rating: number,
    tags: string[],
    comment: string
  ) => {
    setDb((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? { ...t, rating, reviewTags: tags, reviewComment: comment }
          : t
      ),
    }));
    showToast('Avaliação registrada. Obrigado por ajudar a melhorar o ZUUM!');
  };

  // Wallet & Pass Handlers
  const handleTopUpWallet = (amount: number, methodLabel: string) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, walletBalance: Number((u.walletBalance + amount).toFixed(2)) }
          : u
      ),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          userId: currentUser.id,
          type: 'topup',
          amount,
          methodLabel,
          description: 'Recarga na Carteira ZUUM (Demo)',
          createdAt: new Date().toISOString(),
          status: 'demonstrative_ok',
        },
        ...prev.transactions,
      ],
    }));
  };

  const handleBuyPass = (pass: RidePass) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              activePassName: pass.name,
              activePassMinutesLeft: pass.minutesIncluded,
            }
          : u
      ),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          userId: currentUser.id,
          type: 'pass',
          amount: -pass.price,
          methodLabel: 'Carteira / Demo',
          description: `Ativação ${pass.name} (${pass.minutesIncluded} min)`,
          createdAt: new Date().toISOString(),
          status: 'demonstrative_ok',
        },
        ...prev.transactions,
      ],
    }));
    showToast(`${pass.name} ativado com ${pass.minutesIncluded} minutos inclusos!`);
  };

  const handleAddPaymentMethod = (
    type: PaymentMethodType,
    label: string,
    detail: string
  ) => {
    if (!currentUser) return;
    const newPm: PaymentMethod = {
      id: `pm-${Date.now()}`,
      type,
      label,
      detail,
      isDefault: false,
    };
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, paymentMethods: [...u.paymentMethods, newPm] }
          : u
      ),
    }));
    showToast('Método de pagamento demonstrativo salvo.');
  };

  const handleSetDefaultPaymentMethod = (pmId: string) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              paymentMethods: u.paymentMethods.map((p) => ({
                ...p,
                isDefault: p.id === pmId,
              })),
            }
          : u
      ),
    }));
  };

  // Help Center Maintenance Report Handler
  const handleReportIssue = (
    scooterId: string,
    issue: string,
    priority: 'high' | 'medium' | 'low'
  ) => {
    const scooter = db.scooters.find((s) => s.id === scooterId);
    if (!scooter) return;
    const ticket: MaintenanceTicket = {
      id: `mnt-${Date.now()}`,
      scooterId: scooter.id,
      scooterCode: scooter.code,
      issue,
      priority,
      status: 'open',
      reportedBy: currentUser?.name || 'Cliente App',
      reportedAt: new Date().toISOString(),
      technician: 'Aguardando triagem',
    };
    setDb((prev) => ({
      ...prev,
      maintenanceTickets: [ticket, ...prev.maintenanceTickets],
      scooters:
        priority === 'high'
          ? prev.scooters.map((s) =>
              s.id === scooter.id ? { ...s, status: 'maintenance' } : s
            )
          : prev.scooters,
    }));
  };

  // Admin Handlers
  const handleAdminLogin = (email: string, password: string) => {
    if (email.toLowerCase() === 'admin@zuum.com.br' && password === 'zuum2026') {
      setAdminAuthenticated(true);
      return { ok: true };
    }
    return {
      ok: false,
      error: 'Credenciais inválidas. Utilize admin@zuum.com.br e senha zuum2026.',
    };
  };

  const handleAddScooter = (
    scooterData: Omit<Scooter, 'id' | 'qrCode' | 'totalKm' | 'lastMaintenanceAt'>
  ) => {
    const created: Scooter = {
      ...scooterData,
      id: `sct-${Date.now()}`,
      qrCode: `ZUUM-QR-${scooterData.code}`,
      totalKm: 0,
      lastMaintenanceAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({ ...prev, scooters: [created, ...prev.scooters] }));
    showToast(`Patinete ${created.code} adicionado à frota e visível no mapa.`);
  };

  const handleUpdateScooterStatus = (
    scooterId: string,
    status: ScooterStatus,
    battery?: number
  ) => {
    setDb((prev) => ({
      ...prev,
      scooters: prev.scooters.map((s) =>
        s.id === scooterId
          ? { ...s, status, battery: battery ?? s.battery }
          : s
      ),
    }));
  };

  const handleAdvanceTicketStatus = (ticketId: string) => {
    setDb((prev) => {
      const target = prev.maintenanceTickets.find((t) => t.id === ticketId);
      if (!target) return prev;
      const nextStatus: MaintenanceTicket['status'] =
        target.status === 'open' ? 'in_progress' : 'resolved';
      return {
        ...prev,
        maintenanceTickets: prev.maintenanceTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: nextStatus,
                technician:
                  nextStatus === 'in_progress'
                    ? 'Equipe Técnica Jaguaruana'
                    : t.technician,
              }
            : t
        ),
        scooters:
          nextStatus === 'resolved'
            ? prev.scooters.map((s) =>
                s.id === target.scooterId
                  ? { ...s, status: 'available', battery: 100 }
                  : s
              )
            : prev.scooters,
      };
    });
  };

  // Render Admin Portal if switched
  if (portal === 'admin') {
    return (
      <>
        <AdminPortal
          db={db}
          adminAuthenticated={adminAuthenticated}
          onAdminLogin={handleAdminLogin}
          onAdminLogout={() => setAdminAuthenticated(false)}
          onBackToCustomerApp={() => setPortal('customer')}
          onAddScooter={handleAddScooter}
          onUpdateScooterStatus={handleUpdateScooterStatus}
          onToggleUserBlock={(uid) =>
            setDb((prev) => ({
              ...prev,
              users: prev.users.map((u) =>
                u.id === uid
                  ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' }
                  : u
              ),
            }))
          }
          onUpdatePricing={(pricing: PricingConfig) =>
            setDb((prev) => ({ ...prev, pricing }))
          }
          onAddParkingZone={(zone: Omit<ParkingZone, 'id' | 'occupied' | 'active'>) =>
            setDb((prev) => ({
              ...prev,
              parkingZones: [
                ...prev.parkingZones,
                { ...zone, id: `pk-${Date.now()}`, occupied: 0, active: true },
              ],
            }))
          }
          onToggleParkingZone={(zoneId) =>
            setDb((prev) => ({
              ...prev,
              parkingZones: prev.parkingZones.map((z) =>
                z.id === zoneId ? { ...z, active: !z.active } : z
              ),
            }))
          }
          onAdvanceTicketStatus={handleAdvanceTicketStatus}
          onCreatePromotion={(promo: Omit<Promotion, 'id' | 'usageCount' | 'active'>) =>
            setDb((prev) => ({
              ...prev,
              promotions: [
                { ...promo, id: `promo-${Date.now()}`, usageCount: 0, active: true },
                ...prev.promotions,
              ],
            }))
          }
          onTogglePromotion={(promoId) =>
            setDb((prev) => ({
              ...prev,
              promotions: prev.promotions.map((p) =>
                p.id === promoId ? { ...p, active: !p.active } : p
              ),
            }))
          }
        />
      </>
    );
  }

  // Customer Unauthenticated Screens (1-5)
  if (screen === 'splash') {
    return <SplashScreen onComplete={() => setScreen('onboarding')} />;
  }

  if (screen === 'onboarding') {
    return (
      <>
        <OnboardingScreen
          pricing={db.pricing}
          onGoToRegister={() => {
            setAuthMode('register');
            setScreen('auth');
          }}
          onGoToLogin={() => {
            setAuthMode('login');
            setScreen('auth');
          }}
          onDemoLogin={handleDemoCustomerLogin}
          onOpenAdmin={() => setPortal('admin')}
        />
        <LegalSafetyModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
      </>
    );
  }

  if (screen === 'auth' || !currentUser) {
    return (
      <>
        <AuthScreen
          mode={authMode}
          onChangeMode={setAuthMode}
          onBackToOnboarding={() => setScreen('onboarding')}
          onLoginSubmit={handleCustomerLogin}
          onRegisterSubmit={handleCustomerRegister}
          onDemoLogin={handleDemoCustomerLogin}
          onOpenAdmin={() => setPortal('admin')}
          onOpenLegalDoc={setLegalDoc}
        />
        <LegalSafetyModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
      </>
    );
  }

  // Customer Authenticated App Shell (Screens 6-22)
  const availableScooters = db.scooters.filter((s) => s.status === 'available');
  const sortedAvailable = [...availableScooters].sort(
    (a, b) =>
      calculateMapDistanceMeters(userPos.x, userPos.y, a.mapX, a.mapY) -
      calculateMapDistanceMeters(userPos.x, userPos.y, b.mapX, b.mapY)
  );
  const userTrips = db.trips.filter((t) => t.userId === currentUser.id);
  const userTransactions = db.transactions.filter((t) => t.userId === currentUser.id);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 flex flex-col pb-20 lg:pb-0">
      {/* Global Toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 max-w-sm bg-zinc-950 text-white px-4 py-3 rounded-xl border border-zinc-800 shadow-xl flex items-center gap-2.5 text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar Contract (3 zones: Brand — Nav Links — Primary CTA) */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setScreen('map')}
            className="text-left focus:outline-none"
          >
            <ZuumLogo variant="dark" size="sm" />
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-600">
            {[
              { id: 'map', label: 'Mapa' },
              { id: 'tariffs', label: 'Tarifas' },
              { id: 'history', label: 'Histórico' },
              { id: 'wallet', label: 'Carteira' },
              { id: 'help', label: 'Ajuda' },
              { id: 'profile', label: 'Perfil' },
            ].map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id as CustomerScreen)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-zinc-950 font-bold border-lime-500'
                      : 'border-transparent hover:text-zinc-950'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {activeRide ? (
              <button
                type="button"
                onClick={() => setScreen('map')}
                className="min-h-[42px] px-4 rounded-xl bg-zinc-950 text-lime-400 font-bold text-xs whitespace-nowrap shrink-0"
              >
                Viagem ativa · {activeRide.scooterCode}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleOpenQRForScooter(sortedAvailable[0] || null)}
                className="min-h-[42px] px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <QrCode className="w-4 h-4" />
                Escanear QR
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-8">
        {screen === 'map' && (
          <div className="space-y-5">
            {/* Active Ride Banner (Screens 14, 15, 16) */}
            {activeRide && (
              <ActiveRideView
                activeRide={activeRide}
                user={currentUser}
                pricing={db.pricing}
                promotions={db.promotions}
                parkingZones={db.parkingZones}
                onTogglePause={() =>
                  setActiveRide((prev) =>
                    prev ? { ...prev, isPaused: !prev.isPaused } : null
                  )
                }
                onFinishRide={handleFinishRide}
                onOpenSafetyHelp={() => setScreen('help')}
              />
            )}

            {/* Mobile Quick Shortcuts (Tariffs / Help / Balance) */}
            <div className="flex lg:hidden items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setScreen('wallet')}
                className="px-3 py-2 rounded-xl bg-white border border-zinc-200 font-semibold text-zinc-900 font-mono"
              >
                Saldo: {formatBRL(currentUser.walletBalance)}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('tariffs')}
                  className="px-3 py-2 rounded-xl bg-white border border-zinc-200 font-semibold text-zinc-800 inline-flex items-center gap-1"
                >
                  <Tag className="w-3.5 h-3.5" />
                  Tarifas
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('help')}
                  className="px-3 py-2 rounded-xl bg-white border border-zinc-200 font-semibold text-zinc-800 inline-flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Ajuda
                </button>
              </div>
            </div>

            {/* Responsive Split: Interactive Map + Nearby Scooters & Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 relative">
                <InteractiveCityMap
                  scooters={db.scooters}
                  parkingZones={db.parkingZones}
                  userPos={userPos}
                  geoAuthorized={geoAuthorized}
                  onRequestGeo={handleRequestGeo}
                  selectedScooterId={selectedScooterId}
                  onSelectScooter={(scooter) => {
                    setSelectedParkingId(null);
                    setSelectedScooterId(scooter.id);
                  }}
                  selectedParkingId={selectedParkingId}
                  onSelectParking={(zone) => {
                    setSelectedScooterId(null);
                    setSelectedParkingId(zone.id);
                  }}
                  activeRide={activeRide}
                />

                {/* Mobile Bottom Sheet for Selected Scooter / Parking */}
                {(selectedScooter || selectedParking) && (
                  <div className="lg:hidden mt-4">
                    <ScooterDetailSheet
                      scooter={selectedScooter}
                      parkingZone={selectedParking}
                      userPos={userPos}
                      pricing={db.pricing}
                      onClose={() => {
                        setSelectedScooterId(null);
                        setSelectedParkingId(null);
                      }}
                      onScanAndUnlock={(s) => handleOpenQRForScooter(s)}
                      onRingBell={(code) =>
                        showToast(`Sinal sonoro enviado para o patinete ${code}!`)
                      }
                    />
                  </div>
                )}
              </div>

              {/* Right Column (Desktop Side Panel + Mobile Nearby List) */}
              <div className="lg:col-span-4 space-y-4">
                {/* Desktop Selected Detail */}
                {(selectedScooter || selectedParking) && (
                  <div className="hidden lg:block">
                    <ScooterDetailSheet
                      scooter={selectedScooter}
                      parkingZone={selectedParking}
                      userPos={userPos}
                      pricing={db.pricing}
                      onClose={() => {
                        setSelectedScooterId(null);
                        setSelectedParkingId(null);
                      }}
                      onScanAndUnlock={(s) => handleOpenQRForScooter(s)}
                      onRingBell={(code) =>
                        showToast(`Sinal sonoro enviado para o patinete ${code}!`)
                      }
                    />
                  </div>
                )}

                {/* Transparent Tariff & Wallet Summary Card */}
                <div className="p-5 rounded-2xl bg-zinc-950 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Tarifa atual na cidade</span>
                    <button
                      type="button"
                      onClick={() => setScreen('tariffs')}
                      className="text-xs font-semibold text-lime-400 hover:underline"
                    >
                      Ver pacotes
                    </button>
                  </div>
                  <p className="text-lg font-bold font-mono tabular-nums">
                    {formatBRL(db.pricing.unlockFee)} desbloqueio +{' '}
                    {formatBRL(db.pricing.pricePerMinute)}/min
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs">
                    <span className="text-zinc-400">Seu saldo na carteira</span>
                    <span className="font-mono font-bold text-lime-400">
                      {formatBRL(currentUser.walletBalance)}
                    </span>
                  </div>
                </div>

                {/* Nearby Available Scooters List */}
                <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-zinc-200 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-zinc-950">
                      Patinetes próximos ({sortedAvailable.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setPortal('admin')}
                      className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 inline-flex items-center gap-1"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      Admin
                    </button>
                  </div>

                  <div className="divide-y divide-zinc-100 max-h-[340px] overflow-y-auto">
                    {sortedAvailable.map((s) => {
                      const distM = calculateMapDistanceMeters(
                        userPos.x,
                        userPos.y,
                        s.mapX,
                        s.mapY
                      );
                      const isSel = selectedScooterId === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedParkingId(null);
                            setSelectedScooterId(s.id);
                          }}
                          className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                            isSel ? 'bg-lime-50/70' : 'hover:bg-zinc-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold text-zinc-950">
                                {s.code}
                              </span>
                              <span className="text-xs text-zinc-500">· {s.model}</span>
                            </div>
                            <p className="text-xs text-zinc-600 truncate flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{s.address}</span>
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-mono text-xs font-bold text-lime-800 flex items-center justify-end gap-1">
                              <BatteryCharging className="w-3.5 h-3.5" />
                              {s.battery}%
                            </p>
                            <p className="font-mono text-xs text-zinc-500 mt-0.5">
                              {formatDistance(distM)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {screen === 'tariffs' && (
          <TariffsView
            pricing={db.pricing}
            passes={db.passes}
            promotions={db.promotions}
            user={currentUser}
            onBuyPass={handleBuyPass}
          />
        )}

        {screen === 'history' && (
          <HistoryView
            trips={userTrips}
            onSelectTrip={(trip) => setSummaryTripId(trip.id)}
            onGoToMap={() => setScreen('map')}
          />
        )}

        {screen === 'wallet' && (
          <WalletView
            user={currentUser}
            transactions={userTransactions}
            onTopUpWallet={handleTopUpWallet}
            onAddPaymentMethod={handleAddPaymentMethod}
            onSetDefaultPaymentMethod={handleSetDefaultPaymentMethod}
            onGoToTariffs={() => setScreen('tariffs')}
          />
        )}

        {screen === 'profile' && (
          <ProfileView
            user={currentUser}
            onUpdateProfile={(updates) => {
              setDb((prev) => ({
                ...prev,
                users: prev.users.map((u) =>
                  u.id === currentUser.id ? { ...u, ...updates } : u
                ),
              }));
            }}
            onOpenLegalDoc={setLegalDoc}
            onOpenAdmin={() => setPortal('admin')}
            onResetDemoData={() => {
              const fresh = zuumRepository.reset();
              setDb(fresh);
              setActiveRide(null);
              setCurrentUserId('usr-demo-1');
              showToast('Dados de demonstração restaurados para o estado inicial.');
            }}
            onLogout={() => {
              setActiveRide(null);
              setCurrentUserId(null);
              setScreen('auth');
            }}
          />
        )}

        {screen === 'help' && (
          <HelpCenterView
            scooters={db.scooters}
            onReportIssue={(scooterId, issue, priority) => {
              handleReportIssue(scooterId, issue, priority);
              showToast('Ocorrência registrada no Painel Administrativo!');
            }}
            onOpenLegalDoc={setLegalDoc}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (Height = 64px <= 15% cap) */}
      <nav
        aria-label="Navegação principal do aplicativo"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-zinc-200 grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => setScreen('map')}
          className={`flex flex-col items-center justify-center min-h-[48px] ${
            screen === 'map' ? 'text-zinc-950 font-bold' : 'text-zinc-500'
          }`}
        >
          <Map className={`w-5 h-5 ${screen === 'map' ? 'text-lime-700' : ''}`} />
          <span className="text-[10px] mt-1 tracking-tight">Mapa</span>
        </button>

        <button
          type="button"
          onClick={() => setScreen('wallet')}
          className={`flex flex-col items-center justify-center min-h-[48px] ${
            screen === 'wallet' ? 'text-zinc-950 font-bold' : 'text-zinc-500'
          }`}
        >
          <Wallet className={`w-5 h-5 ${screen === 'wallet' ? 'text-lime-700' : ''}`} />
          <span className="text-[10px] mt-1 tracking-tight">Carteira</span>
        </button>

        <button
          type="button"
          onClick={() =>
            activeRide ? setScreen('map') : handleOpenQRForScooter(sortedAvailable[0] || null)
          }
          className="flex flex-col items-center justify-center min-h-[48px]"
        >
          <div className="w-11 h-11 rounded-2xl bg-lime-400 text-zinc-950 border border-zinc-950 flex items-center justify-center shadow-sm">
            {activeRide ? <Bell className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScreen('history')}
          className={`flex flex-col items-center justify-center min-h-[48px] ${
            screen === 'history' ? 'text-zinc-950 font-bold' : 'text-zinc-500'
          }`}
        >
          <History className={`w-5 h-5 ${screen === 'history' ? 'text-lime-700' : ''}`} />
          <span className="text-[10px] mt-1 tracking-tight">Viagens</span>
        </button>

        <button
          type="button"
          onClick={() => setScreen('profile')}
          className={`flex flex-col items-center justify-center min-h-[48px] ${
            screen === 'profile' ? 'text-zinc-950 font-bold' : 'text-zinc-500'
          }`}
        >
          <UserIcon className={`w-5 h-5 ${screen === 'profile' ? 'text-lime-700' : ''}`} />
          <span className="text-[10px] mt-1 tracking-tight">Perfil</span>
        </button>
      </nav>

      {/* Modals */}
      <QRScannerModal
        isOpen={qrModalOpen}
        preselectedScooter={qrPreselectedScooter}
        availableScooters={availableScooters}
        onClose={() => setQrModalOpen(false)}
        onScooterScanned={handleScooterScanned}
      />

      <RideConfirmationModal
        scooter={confirmScooter}
        user={currentUser}
        pricing={db.pricing}
        promotions={db.promotions}
        onClose={() => setConfirmScooter(null)}
        onConfirmStartRide={handleStartRide}
      />

      <TripSummaryAndRatingModal
        key={summaryTrip?.id || 'none'}
        trip={summaryTrip}
        onClose={() => setSummaryTripId(null)}
        onSubmitRating={handleSubmitRating}
      />

      <LegalSafetyModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
