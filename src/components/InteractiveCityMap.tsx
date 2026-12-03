import React, { useState, useRef } from 'react';
import {
  LocateFixed,
  Plus,
  Minus,
  BatteryCharging,
  Navigation,
  ParkingSquare,
  Wrench,
  Lock,
} from 'lucide-react';
import { ActiveRideState, ParkingZone, Scooter } from '../types/zuum';
import { calculateMapDistanceMeters, formatDistance } from '../utils/formatters';

interface InteractiveCityMapProps {
  scooters: Scooter[];
  parkingZones: ParkingZone[];
  userPos: { x: number; y: number };
  geoAuthorized: boolean;
  onRequestGeo: () => void;
  selectedScooterId: string | null;
  onSelectScooter: (scooter: Scooter) => void;
  selectedParkingId: string | null;
  onSelectParking: (zone: ParkingZone) => void;
  activeRide: ActiveRideState | null;
  showAllStatuses?: boolean;
}

export const InteractiveCityMap: React.FC<InteractiveCityMapProps> = ({
  scooters,
  parkingZones,
  userPos,
  geoAuthorized,
  onRequestGeo,
  selectedScooterId,
  onSelectScooter,
  selectedParkingId,
  onSelectParking,
  activeRide,
  showAllStatuses = false,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [filterMode, setFilterMode] = useState<'all' | 'available' | 'parking'>('all');
  const draggingRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setPan({
      x: Math.max(-160, Math.min(160, draggingRef.current.origX + dx)),
      y: Math.max(-140, Math.min(140, draggingRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const handleRecenter = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    onRequestGeo();
  };

  const visibleScooters = scooters.filter((s) => {
    if (filterMode === 'parking') return false;
    if (filterMode === 'available') return s.status === 'available';
    if (!showAllStatuses && s.status === 'maintenance') return false;
    return true;
  });

  const selectedScooter = scooters.find((s) => s.id === selectedScooterId) || null;
  const activeRideLastPt = activeRide?.pathPoints[activeRide.pathPoints.length - 1];

  return (
    <div className="relative w-full h-full min-h-[420px] lg:min-h-[600px] bg-zinc-100 overflow-hidden select-none rounded-2xl border border-zinc-200">
      {/* Top Filter Segmented Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="inline-flex items-center gap-1 p-1 bg-white/95 backdrop-blur-md rounded-xl border border-zinc-200 shadow-sm pointer-events-auto">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filterMode === 'all' ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Mapa completo
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('available')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filterMode === 'available'
                ? 'bg-lime-400 text-zinc-950'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Disponíveis
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('parking')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filterMode === 'parking'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Estacionamentos
          </button>
        </div>

        <button
          type="button"
          onClick={onRequestGeo}
          className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold border shadow-sm transition-colors ${
            geoAuthorized
              ? 'bg-zinc-950 text-lime-400 border-zinc-900'
              : 'bg-white/95 text-zinc-800 border-zinc-200 hover:bg-zinc-50'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span className="whitespace-nowrap">
            {geoAuthorized ? 'GPS Ativo' : 'Autorizar Localização'}
          </span>
        </button>
      </div>

      {/* Draggable / Zoomable Urban Map Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-full cursor-grab active:cursor-grabbing relative touch-none"
      >
        <div
          className="w-full h-full transition-transform duration-150 ease-out origin-center relative"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* Custom Vector Urban Map of Jaguaruana - CE (Centro, Matriz, IFCE & Rio Jaguaribe) */}
          <svg
            viewBox="0 0 1000 700"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full block"
            aria-label="Mapa urbano interativo de Jaguaruana CE com patinetes elétricos e zonas de estacionamento"
          >
            <rect width="1000" height="700" fill="#F4F4F5" />

            {/* Rio Jaguaribe & Riparian Greenbelt along the eastern edge */}
            <path
              d="M 865 0 Q 820 175 845 340 T 870 700 L 1000 700 L 1000 0 Z"
              fill="#DCFCE7"
            />
            <path
              d="M 905 0 Q 860 175 885 340 T 910 700 L 1000 700 L 1000 0 Z"
              fill="#BAE6FD"
            />
            <text
              x="945"
              y="320"
              textAnchor="middle"
              fill="#0369A1"
              fontSize="14"
              fontWeight="700"
              transform="rotate(-86 945 320)"
            >
              Rio Jaguaribe
            </text>

            {/* Urban City Blocks of Jaguaruana Centro */}
            <g fill="#E4E4E7" opacity="0.78">
              <rect x="60" y="135" width="130" height="80" rx="8" />
              <rect x="225" y="135" width="140" height="80" rx="8" />
              <rect x="405" y="135" width="145" height="80" rx="8" />
              <rect x="595" y="135" width="140" height="80" rx="8" />

              <rect x="60" y="255" width="130" height="85" rx="8" />
              <rect x="225" y="255" width="140" height="85" rx="8" />
              <rect x="595" y="255" width="140" height="85" rx="8" />

              <rect x="60" y="380" width="130" height="85" rx="8" />
              <rect x="425" y="380" width="135" height="85" rx="8" />
              <rect x="595" y="380" width="140" height="85" rx="8" />

              <rect x="60" y="505" width="130" height="90" rx="8" />
              <rect x="225" y="505" width="145" height="90" rx="8" />
              <rect x="425" y="505" width="135" height="90" rx="8" />
            </g>

            {/* Praça da Matriz & Igreja Matriz de Senhora Sant'Ana */}
            <rect x="405" y="242" width="155" height="105" rx="16" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" />
            <rect x="458" y="262" width="48" height="32" rx="4" fill="#FFFFFF" stroke="#52525B" strokeWidth="1.5" />
            <path d="M 482 252 V 262 M 477 256 H 487" stroke="#52525B" strokeWidth="1.5" strokeLinecap="round" />
            <text x="482" y="314" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">
              Praça da Matriz
            </text>
            <text x="482" y="330" textAnchor="middle" fill="#15803D" fontSize="10" fontWeight="600">
              Igreja Senhora Sant&apos;Ana
            </text>

            {/* Praça Adolfo Francisco da Rocha / Prefeitura */}
            <rect x="225" y="378" width="150" height="92" rx="14" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" />
            <text x="300" y="422" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">
              Praça Adolfo Rocha
            </text>
            <text x="300" y="438" textAnchor="middle" fill="#15803D" fontSize="10" fontWeight="600">
              Prefeitura Municipal
            </text>

            {/* IFCE Campus Jaguaruana */}
            <rect x="605" y="495" width="165" height="105" rx="14" fill="#ECFCCB" stroke="#84CC16" strokeWidth="1.5" />
            <text x="687" y="544" textAnchor="middle" fill="#3F6212" fontSize="12" fontWeight="700">
              IFCE — Campus Jaguaruana
            </text>
            <text x="687" y="560" textAnchor="middle" fill="#4D7C0F" fontSize="10" fontWeight="600">
              Zona Universitária
            </text>

            {/* Secondary Streets */}
            <g stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round">
              <line x1="0" y1="120" x2="860" y2="120" />
              <line x1="0" y1="230" x2="855" y2="230" />
              <line x1="0" y1="482" x2="870" y2="482" />
              <line x1="0" y1="615" x2="880" y2="615" />
              <line x1="205" y1="0" x2="205" y2="700" />
              <line x1="392" y1="0" x2="392" y2="700" />
              <line x1="765" y1="0" x2="765" y2="700" />
            </g>

            {/* Primary Avenues of Jaguaruana */}
            <g stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round">
              <line x1="0" y1="360" x2="860" y2="360" />
              <line x1="575" y1="0" x2="585" y2="700" />
              <line x1="825" y1="0" x2="838" y2="700" />
            </g>

            {/* Suggested Electric Scooter Routes (Lime-green dashed lanes) */}
            <g stroke="#65A30D" strokeWidth="3.5" strokeDasharray="8 6" opacity="0.72">
              <line x1="35" y1="360" x2="825" y2="360" />
              <line x1="575" y1="35" x2="585" y2="670" />
              <line x1="392" y1="360" x2="765" y2="545" />
            </g>

            {/* Jaguaruana Street Labels */}
            <g fill="#3F3F46" fontSize="12" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              <text x="160" y="354">Av. Simão de Góis (Av. Principal da Matriz)</text>
              <text x="595" y="354">Av. Beira-Rio</text>
              <text x="235" y="225">Rua Padre Rocha</text>
              <text x="410" y="114">Rua Cel. Raimundo Francisco</text>
              <text x="415" y="476">Av. Dr. Antônio da Rocha Freitas</text>
              <text x="615" y="660">Bairro Tabuleiro · Jaguaruana, CE</text>
            </g>

            {/* Walking Path Line from User to Selected Scooter */}
            {selectedScooter && !activeRide && (
              <line
                x1={userPos.x * 10}
                y1={userPos.y * 7}
                x2={selectedScooter.mapX * 10}
                y2={selectedScooter.mapY * 7}
                stroke="#09090B"
                strokeWidth="3"
                strokeDasharray="6 6"
              />
            )}

            {/* Active Ride Live Route Trace */}
            {activeRide && activeRide.pathPoints.length > 1 && (
              <polyline
                fill="none"
                stroke="#65A30D"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={activeRide.pathPoints
                  .map((p) => `${p.x * 10},${p.y * 7}`)
                  .join(' ')}
              />
            )}
          </svg>

          {/* Parking Zone Markers */}
          {parkingZones
            .filter((z) => z.active)
            .map((zone) => {
              const isSelected = selectedParkingId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectParking(zone)}
                  style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold shadow-md transition-transform ${
                    isSelected
                      ? 'bg-zinc-950 text-lime-400 border-lime-400 scale-110'
                      : 'bg-white text-zinc-900 border-zinc-300 hover:scale-105'
                  }`}
                  title={`${zone.name} (${zone.capacity - zone.occupied} vagas livres)`}
                >
                  <ParkingSquare className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
                  <span className="font-mono tabular-nums">
                    {zone.capacity - zone.occupied}
                  </span>
                </button>
              );
            })}

          {/* Scooter Markers */}
          {visibleScooters.map((scooter) => {
            const isSelected = selectedScooterId === scooter.id;
            const isAvailable = scooter.status === 'available';
            const isInUse = scooter.status === 'in_use';
            const isMaintenance = scooter.status === 'maintenance';
            const isLow = scooter.status === 'low_battery';

            const distMeters = calculateMapDistanceMeters(
              userPos.x,
              userPos.y,
              scooter.mapX,
              scooter.mapY
            );

            return (
              <button
                key={scooter.id}
                type="button"
                onClick={() => onSelectScooter(scooter)}
                style={{ left: `${scooter.mapX}%`, top: `${scooter.mapY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 group transition-transform ${
                  isSelected ? 'scale-115 z-20' : 'hover:scale-105'
                }`}
                aria-label={`Patinete ${scooter.code}, bateria ${scooter.battery}%, distância ${formatDistance(
                  distMeters
                )}`}
              >
                <div
                  className={`min-h-[40px] px-2.5 py-1 rounded-xl border-2 shadow-lg flex items-center gap-1.5 text-xs font-bold ${
                    isAvailable
                      ? isSelected
                        ? 'bg-zinc-950 text-lime-400 border-lime-400'
                        : 'bg-lime-400 text-zinc-950 border-zinc-950'
                      : isInUse
                      ? 'bg-zinc-800 text-zinc-200 border-zinc-600'
                      : isMaintenance
                      ? 'bg-amber-100 text-amber-900 border-amber-500'
                      : 'bg-red-100 text-red-900 border-red-500'
                  }`}
                >
                  {isAvailable && <BatteryCharging className="w-3.5 h-3.5 shrink-0" />}
                  {isInUse && <Lock className="w-3.5 h-3.5 shrink-0" />}
                  {isMaintenance && <Wrench className="w-3.5 h-3.5 shrink-0" />}
                  {isLow && <BatteryCharging className="w-3.5 h-3.5 shrink-0" />}
                  <span className="font-mono tabular-nums">{scooter.battery}%</span>
                </div>
                <span className="mt-0.5 block text-[10px] font-bold font-mono text-zinc-900 bg-white/90 px-1.5 rounded border border-zinc-200 shadow-xs text-center">
                  {scooter.code}
                </span>
              </button>
            );
          })}

          {/* User Current Position Marker (or Moving Active Ride Marker) */}
          <div
            style={{
              left: `${activeRideLastPt ? activeRideLastPt.x : userPos.x}%`,
              top: `${activeRideLastPt ? activeRideLastPt.y : userPos.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="w-10 h-10 rounded-full bg-zinc-950/15 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-zinc-950 border-2 border-white shadow-md flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-lime-400" />
              </div>
            </div>
            <span className="block text-center text-[10px] font-bold text-zinc-950 bg-white/95 px-1.5 py-0.5 rounded border border-zinc-200 shadow-xs mt-0.5 whitespace-nowrap">
              {activeRide ? `Em viagem (${activeRide.scooterCode})` : 'Você está aqui'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Right Map Zoom & Recenter Controls */}
      <div className="absolute bottom-4 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white/95 border border-zinc-200 shadow-md flex items-center justify-center text-zinc-900 hover:bg-zinc-50"
          aria-label="Aumentar zoom"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white/95 border border-zinc-200 shadow-md flex items-center justify-center text-zinc-900 hover:bg-zinc-50"
          aria-label="Diminuir zoom"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-950 text-lime-400 shadow-md flex items-center justify-center hover:bg-zinc-800"
          aria-label="Centralizar mapa na sua localização"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>

      {/* Map Legend */}
      <div className="hidden sm:flex absolute bottom-4 left-3 z-20 items-center gap-4 px-3.5 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-zinc-200 shadow-sm text-xs text-zinc-700">
        <span className="font-bold text-zinc-950">Jaguaruana — CE</span>
        <span aria-hidden="true" className="text-zinc-300">|</span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded bg-lime-400 border border-zinc-950 inline-block" />
          Disponível
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded bg-zinc-800 inline-block" />
          Em uso
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <ParkingSquare className="w-3.5 h-3.5 text-zinc-950" />
          Estacionamento
        </span>
      </div>
    </div>
  );
};
