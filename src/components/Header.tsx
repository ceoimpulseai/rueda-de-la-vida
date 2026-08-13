import React from 'react';

interface HeaderProps {
  currentStep: 1 | 2 | 3;
  onGoToStep: (step: 1 | 2 | 3) => void;
  onOpenHistory: () => void;
  hasProfileData: boolean;
  hasCategoriesData: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentStep,
  onGoToStep,
  onOpenHistory,
  hasProfileData,
  hasCategoriesData,
}) => {
  return (
    <header className="bg-surface/95 backdrop-blur-md border-b border-border-soft text-ink sticky top-0 z-30">
      <div className="max-w-4xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between">
        <div
          onClick={() => onGoToStep(1)}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div>
            <h1 className="text-base font-semibold tracking-tight text-ink">
              Rueda de la Vida
            </h1>
            <p className="text-xs text-ink-faint font-normal hidden sm:block">
              Un espacio para pausar y mirar hacia adentro
            </p>
          </div>
        </div>

        {/* Stepper buttons */}
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden sm:flex items-center bg-surface-soft p-1 rounded-xl border border-border-soft text-xs">
            <button
              onClick={() => onGoToStep(1)}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                currentStep === 1
                  ? 'bg-sage text-white'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              Sobre ti
            </button>
            <button
              onClick={() => hasProfileData && onGoToStep(2)}
              disabled={!hasProfileData}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                currentStep === 2
                  ? 'bg-sage text-white'
                  : hasProfileData
                  ? 'text-ink-soft hover:text-ink'
                  : 'text-ink-faint cursor-not-allowed'
              }`}
            >
              Tu Rueda
            </button>
            <button
              onClick={() => hasProfileData && hasCategoriesData && onGoToStep(3)}
              disabled={!hasProfileData || !hasCategoriesData}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                currentStep === 3
                  ? 'bg-sage text-white'
                  : hasProfileData && hasCategoriesData
                  ? 'text-ink-soft hover:text-ink'
                  : 'text-ink-faint cursor-not-allowed'
              }`}
            >
              Tu Resultado
            </button>
          </div>

          <button
            onClick={onOpenHistory}
            className="px-3 py-2 text-ink-soft hover:text-ink hover:bg-surface-soft rounded-lg transition-colors text-xs font-medium border border-transparent hover:border-border-soft"
          >
            Tu Historial
          </button>
        </div>
      </div>
    </header>
  );
};
