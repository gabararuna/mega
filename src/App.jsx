import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Welcome from './components/steps/Welcome';
import Step1Premio from './components/steps/Step1Premio';
import Step2Vida from './components/steps/Step2Vida';
import Step3Aquisicoes from './components/steps/Step3Aquisicoes';
import Step4Parametros from './components/steps/Step4Parametros';
import Step5Projecao from './components/steps/Step5Projecao';
import TopBar from './components/TopBar';
import { NUMERA_EASE } from './constants/motion';

const TOTAL_STEPS = 5;
const STEP_LABELS = ['Prêmio', 'Vida', 'Aquisições', 'Parâmetros', 'Projeção'];

const pageVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 28 : -28,
    scale: 0.992,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction < 0 ? 28 : -28,
    scale: 0.992,
  }),
};

const pageTransition = {
  duration: 0.36,
  ease: NUMERA_EASE,
};

const INITIAL_DATA = {
  premio: 45_000_000,
  custoMensal: 42_600,
  compras: [],
  taxaRendimento: 0.008712,
  taxaInflacao: 0.004797,
  irFixo: null, // null = tabela regressiva brasileira
  totalMeses: 360,
};

export default function App() {
  const [step, setStep] = useState(0); // 0 = welcome, 1-5 = steps
  const [direction, setDirection] = useState(1);
  const [data, setData] = useState(INITIAL_DATA);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  const goTo = (nextStep) => {
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const next = (updates = {}) => {
    setData((prev) => ({ ...prev, ...updates }));
    goTo(step + 1);
  };

  const back = () => goTo(step - 1);

  const reset = () => {
    setData(INITIAL_DATA);
    goTo(0);
  };

  const stepLabel = step > 0 ? STEP_LABELS[step - 1] : '';

  const steps = [
    <Welcome key="welcome" onStart={() => goTo(1)} />,
    <Step1Premio key="step1" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step2Vida key="step2" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step3Aquisicoes key="step3" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step4Parametros key="step4" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step5Projecao key="step5" data={data} onBack={back} onReset={reset} />,
  ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-fg overflow-x-hidden">
      <TopBar
        step={step}
        totalSteps={TOTAL_STEPS}
        stepLabel={stepLabel}
        onHome={() => goTo(0)}
      />

      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={pageTransition}
            className="flex-1 flex flex-col w-full"
          >
            {steps[step]}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-fg/10 py-5 px-4 sm:px-6 bg-canvas">
        <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-fg-3">
          <span>Mega · Por Numera</span>
          <a
            href="https://gruponumera.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-fg-3 hover:text-fg transition-colors duration-200 ease-numera"
          >
            gruponumera.com
          </a>
        </div>
      </footer>
    </div>
  );
}
