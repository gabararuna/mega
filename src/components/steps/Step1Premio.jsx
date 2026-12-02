import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Info } from 'lucide-react';
import { NUMERA_EASE } from '../../constants/motion';

const QUICK_VALUES = [
  { label: 'R$ 10M', value: 15_000_000 },
  { label: 'R$ 20M', value: 35_000_000 },
  { label: 'R$ 45M', value: 45_000_000 },
  { label: 'R$ 65M', value: 65_000_000 },
  { label: 'R$ 95M', value: 95_000_000 },
];

function formatInputValue(raw) {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const num = parseInt(digits, 10);
  return num.toLocaleString('pt-BR');
}

function parseInputValue(formatted) {
  const digits = formatted.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export default function Step1Premio({ data, onNext, onBack }) {
  const [inputValue, setInputValue] = useState(
    data.premio ? data.premio.toLocaleString('pt-BR') : ''
  );

  const premio = parseInputValue(inputValue);
  const isValid = premio >= 100_000;

  const handleChange = (e) => {
    setInputValue(formatInputValue(e.target.value));
  };

  const handleQuick = (value) => {
    setInputValue(value.toLocaleString('pt-BR'));
  };

  const handleNext = () => {
    if (isValid) onNext({ premio });
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-start md:justify-center px-4 sm:px-6 py-8 md:py-12">
      <div className="w-full max-w-lg mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, ease: NUMERA_EASE }}
          className="mb-6 md:mb-8"
        >
          <p className="label-ui text-fg-3 mb-2.5">Passo 1 de 5</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-fg mb-2.5 leading-tight tracking-[-0.02em]">
            Qual o valor do <span className="font-semibold">prêmio</span>?
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed">
            Informe o valor total do prêmio recebido. Usaremos isso como
            ponto de partida para calcular sua projeção patrimonial.
          </p>
        </motion.div>

        {/* Input principal */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.08, ease: NUMERA_EASE }}
          className="mb-5"
        >
          <div
            className={`glass-2 rounded-card p-4 sm:p-5 flex items-center gap-3.5 transition-[border-color,background-color] duration-200 ease-numera ${
              isValid ? 'border-fg/22' : 'border-fg/10'
            }`}
          >
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-icon border shrink-0 transition-[background-color,border-color,color] duration-200 ease-numera ${
                isValid
                  ? 'bg-positive/12 border-positive/30 text-positive-fg'
                  : 'bg-sunken border-fg/10 text-fg-3'
              }`}
            >
              <span className="text-sm font-semibold">R$</span>
            </div>

            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={inputValue}
              onChange={handleChange}
              autoFocus
              aria-label="Valor do prêmio em reais"
              className="flex-1 min-w-0 min-h-[44px] bg-transparent text-2xl sm:text-3xl font-light text-fg num outline-none placeholder:text-fg-4 tracking-[-0.02em]"
            />

            {isValid && (
              <motion.div
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24, ease: NUMERA_EASE }}
                className="w-2 h-2 rounded-full bg-positive shrink-0"
                aria-hidden="true"
              />
            )}
          </div>
        </motion.div>

        {/* Quick values */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.14, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <div className="flex flex-wrap gap-2">
            {QUICK_VALUES.map((qv) => {
              const active = premio === qv.value;
              return (
                <button
                  key={qv.value}
                  type="button"
                  onClick={() => handleQuick(qv.value)}
                  className={`min-h-[44px] px-4 rounded-full text-xs font-medium num border cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98] ${
                    active
                      ? 'bg-accent text-accent-on border-accent'
                      : 'bg-raised text-fg-2 border-fg/10 hover:text-fg hover:border-fg/20'
                  }`}
                >
                  {qv.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Info box */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.2, ease: NUMERA_EASE }}
          className="mb-8 glass-1 rounded-field p-4 flex gap-3 items-start"
        >
          <Info size={16} className="shrink-0 mt-0.5 text-info-fg" aria-hidden="true" />
          <p className="text-xs text-fg-2 font-light leading-relaxed">
            No Brasil, prêmios da Mega-Sena são isentos de IR. No entanto, os
            rendimentos dos investimentos seguem a tabela regressiva: de
            22,5% (curto prazo) até 15% (acima de 2 anos).
          </p>
        </motion.div>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.26, ease: NUMERA_EASE }}
          className="flex gap-3"
        >
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-5 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center justify-center gap-2 text-sm font-normal cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <ArrowLeft size={16} />
            Voltar
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!isValid}
            className="flex-1 min-h-[44px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform,opacity] duration-200 ease-numera active:scale-[0.98]"
          >
            Próximo
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
