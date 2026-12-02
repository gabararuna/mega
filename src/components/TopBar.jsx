import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/useTheme';
import { NumeraMark } from './BrandMarks';
import StepIndicator from './StepIndicator';

export default function TopBar({ step, totalSteps, stepLabel, onHome }) {
  const { theme, toggleTheme } = useTheme();
  const isWelcome = step === 0;
  const themeLabel = theme === 'light' ? 'Ativar tema Ônix (escuro)' : 'Ativar tema Algodão (claro)';

  return (
    <header className="sticky top-0 z-50 glass-bar">
      <div className="max-w-5xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Brand mark + Mega wordmark + Numera endorsement */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onHome}
            disabled={isWelcome}
            className={`inline-flex items-center gap-2.5 min-h-[44px] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-fg/35 ${
              isWelcome ? 'cursor-default' : 'cursor-pointer hover:opacity-85 transition-opacity duration-200 ease-numera'
            }`}
            aria-label="Mega — Início"
          >
            <NumeraMark size={24} className="text-fg shrink-0" />
            <span className="wordmark text-[17px] text-fg">Mega</span>
          </button>

          <span className="hidden xs:inline-block text-fg-4 select-none" aria-hidden="true">·</span>

          <a
            href="https://gruponumera.com"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-[11px] font-medium text-fg-3 hover:text-fg transition-[color] duration-200 ease-numera truncate"
          >
            Um app Numera
          </a>
        </div>

        {/* Center (desktop): Step indicator */}
        {!isWelcome && (
          <div className="hidden md:flex items-center gap-3">
            <StepIndicator currentStep={step} totalSteps={totalSteps} />
            <span className="label-ui text-fg-3">{stepLabel}</span>
          </div>
        )}

        {/* Right: Dual-theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={theme === 'light' ? 'Ônix' : 'Algodão'}
          className="min-h-[44px] px-3.5 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center gap-2 text-xs font-medium cursor-pointer shrink-0 transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.97]"
        >
          {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          <span>{theme === 'light' ? 'Ônix' : 'Algodão'}</span>
        </button>
      </div>

      {/* Mobile sub-bar for steps 1-5 */}
      {!isWelcome && (
        <div className="md:hidden border-t border-fg/8 px-4 py-2 flex items-center justify-between gap-3">
          <StepIndicator currentStep={step} totalSteps={totalSteps} />
          <span className="label-ui text-fg-3">{stepLabel}</span>
        </div>
      )}
    </header>
  );
}
