import React, { useState } from 'react';
import { QrCode, X, Flashlight, Keyboard, CheckCircle2, AlertCircle } from 'lucide-react';
import { Scooter } from '../types/zuum';

interface QRScannerModalProps {
  isOpen: boolean;
  preselectedScooter: Scooter | null;
  availableScooters: Scooter[];
  onClose: () => void;
  onScooterScanned: (scooter: Scooter) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  preselectedScooter,
  availableScooters,
  onClose,
  onScooterScanned,
}) => {
  const [manualCode, setManualCode] = useState(preselectedScooter?.code || '');
  const [torchOn, setTorchOn] = useState(false);
  const [scanningSim, setScanningSim] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSimulatedScan = (targetScooter: Scooter) => {
    setError(null);
    setScanningSim(true);
    window.setTimeout(() => {
      setScanningSim(false);
      onScooterScanned(targetScooter);
    }, 650);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = manualCode.trim().toUpperCase();
    const match = availableScooters.find(
      (s) => s.code.toUpperCase() === cleaned || s.qrCode.toUpperCase() === cleaned
    );
    if (!match) {
      setError('Código não encontrado ou veículo indisponível. Teste ZUM-101 ou selecione abaixo.');
      return;
    }
    handleSimulatedScan(match);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-title"
    >
      <div className="w-full max-w-md bg-zinc-900 text-white rounded-3xl border border-zinc-800 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div>
            <p className="text-xs text-lime-400 font-medium">Leitor de QR Code (Simulado)</p>
            <h2 id="qr-scanner-title" className="text-lg font-bold">
              Aponte para o guidão do ZUUM
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-300"
            aria-label="Fechar leitor QR"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder Simulation */}
        <div className="p-5 space-y-5">
          <div className="relative h-56 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col items-center justify-center overflow-hidden">
            {/* Viewfinder Corners */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-lime-400 rounded-tl-xl" />
              <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-lime-400 rounded-tr-xl" />
              <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-lime-400 rounded-bl-xl" />
              <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-lime-400 rounded-br-xl" />

              {/* Animated Scanline */}
              <div className="absolute top-2 left-2 right-2 h-0.5 bg-lime-400 shadow-[0_0_12px_#a3e635] animate-scanline" />

              {scanningSim ? (
                <div className="flex flex-col items-center gap-2 text-lime-400">
                  <CheckCircle2 className="w-10 h-10" />
                  <span className="text-xs font-bold">QR Code validado!</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-zinc-400">
                  <QrCode className="w-14 h-14 text-zinc-300" />
                  <span className="text-xs text-center px-2">
                    {torchOn ? 'Lanterna ativada' : 'Posicione o código no quadrado'}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setTorchOn((v) => !v)}
              className={`absolute bottom-3 right-3 min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                torchOn
                  ? 'bg-lime-400 text-zinc-950 border-lime-300'
                  : 'bg-zinc-900/90 text-zinc-300 border-zinc-700'
              }`}
            >
              <Flashlight className="w-3.5 h-3.5" />
              Lanterna
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Tap Simulation for Nearby Available Scooters */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-400">
              Simular leitura instantânea de patinete próximo:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(preselectedScooter
                ? [preselectedScooter, ...availableScooters.filter((s) => s.id !== preselectedScooter.id)]
                : availableScooters
              )
                .slice(0, 4)
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    disabled={scanningSim}
                    onClick={() => handleSimulatedScan(s)}
                    className="min-h-[46px] px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-left flex items-center justify-between transition-colors"
                  >
                    <span className="font-mono text-xs font-bold text-lime-400">{s.code}</span>
                    <span className="text-xs font-mono text-zinc-300">{s.battery}%</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Manual Code Input */}
          <form onSubmit={handleManualSubmit} className="space-y-2 pt-1 border-t border-zinc-800">
            <label htmlFor="manual-qr" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
              <Keyboard className="w-3.5 h-3.5" />
              Ou digite o código do patinete
            </label>
            <div className="flex gap-2">
              <input
                id="manual-qr"
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Ex: ZUM-101"
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-zinc-950 border border-zinc-700 text-sm font-mono text-white uppercase focus:outline-none focus:ring-2 focus:ring-lime-400"
              />
              <button
                type="submit"
                disabled={scanningSim}
                className="min-h-[46px] px-5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold text-sm transition-colors"
              >
                Validar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
