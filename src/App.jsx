import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Welcome from './components/steps/Welcome';
import Step1Premio from './components/steps/Step1Premio';
import Step2Vida from './components/steps/Step2Vida';
import Step3Aquisicoes from './components/steps/Step3Aquisicoes';
import Step4Parametros from './components/steps/Step4Parametros';
import Step5Projecao from './components/steps/Step5Projecao';
import StepIndicator from './components/StepIndicator';

const TOTAL_STEPS = 5;
const STEP_LABELS = ['Prêmio', 'Vida', 'Aquisições', 'Parâmetros', 'Projeção'];

const pageVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 60 : -60,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction < 0 ? 60 : -60,
  }),
};

const pageTransition = {
  duration: 0.35,
  ease: [0.25, 0.46, 0.45, 0.94],
};

export default function App() {
  const [step, setStep] = useState(0); // 0 = welcome, 1-5 = steps, 5 = projeção
  const [direction, setDirection] = useState(1);

  const [data, setData] = useState({
    premio: 45_000_000,
    custoMensal: 42_600,
    compras: [],
    taxaRendimento: 0.008712,
    taxaInflacao: 0.004797,
    irFixo: null,           // null = tabela regressiva brasileira
    totalMeses: 360,
  });

  const goTo = (nextStep) => {
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const next = (updates = {}) => {
    setData(prev => ({ ...prev, ...updates }));
    goTo(step + 1);
  };

  const back = () => goTo(step - 1);

  const reset = () => {
    setData({
      premio: 45_000_000,
      custoMensal: 42_600,
      compras: [],
      taxaRendimento: 0.008712,
      taxaInflacao: 0.004797,
      irFixo: null,
      totalMeses: 360,
    });
    goTo(0);
  };

  const isWelcome = step === 0;
  const currentStep = step; // 1-5

  const steps = [
    <Welcome key="welcome" onStart={() => goTo(1)} />,
    <Step1Premio key="step1" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step2Vida key="step2" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step3Aquisicoes key="step3" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step4Parametros key="step4" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step5Projecao key="step5" data={data} onBack={back} onReset={reset} />,
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Step indicator (visível apenas nos steps 1-5) */}
      {!isWelcome && (
        <div className="fixed top-0 left-0 right-0 z-50 pt-4 pb-3 px-6"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, transparent 100%)' }}>
          <div className="flex items-center justify-center gap-3">
            <span className="text-xs text-white/25 font-light">Mega</span>
            <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
            <span className="text-xs text-white/25 font-light">{STEP_LABELS[currentStep - 1]}</span>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={pageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={pageTransition}
          className="w-full"
        >
          {steps[step]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
