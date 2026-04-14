import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, DollarSign, Info } from 'lucide-react';
import { formatBRL } from '../../utils/calculations';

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
    const raw = e.target.value;
    setInputValue(formatInputValue(raw));
  };

  const handleQuick = (value) => {
    setInputValue(value.toLocaleString('pt-BR'));
  };

  const handleNext = () => {
    if (isValid) onNext({ premio });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-12">
      <div className="w-full max-w-lg mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <p className="text-xs font-medium tracking-widest uppercase text-white/25 mb-3">
            Passo 1 de 5
          </p>
          <h2 className="text-3xl md:text-4xl font-light text-white mb-3 leading-tight">
            Qual o valor do <span className="shimmer-teal font-semibold">prêmio</span>?
          </h2>
          <p className="text-sm font-light text-white/35 leading-relaxed">
            Informe o valor total do prêmio recebido. Usaremos isso como
            ponto de partida para calcular sua projeção patrimonial.
          </p>
        </motion.div>

        {/* Input principal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <div
            className="flex items-center gap-4 rounded-2xl p-5"
            style={{
              background: isValid
                ? 'rgba(0,191,165,0.05)'
                : 'rgba(255,255,255,0.03)',
              border: `1px solid ${isValid ? 'rgba(0,191,165,0.3)' : 'rgba(255,255,255,0.08)'}`,
              transition: 'all 0.3s ease',
            }}
          >
            <div
              className="flex items-center justify-center w-10 h-10 rounded-xl shrink-0"
              style={{
                background: isValid
                  ? 'rgba(0,191,165,0.15)'
                  : 'rgba(255,255,255,0.05)',
                border: `1px solid ${isValid ? 'rgba(0,191,165,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              <span
                className="text-sm font-semibold"
                style={{ color: isValid ? '#00BFA5' : 'rgba(255,255,255,0.3)' }}
              >
                R$
              </span>
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={inputValue}
              onChange={handleChange}
              autoFocus
              className="flex-1 bg-transparent text-2xl md:text-3xl font-light text-white outline-none placeholder-white/15"
              style={{ letterSpacing: '-0.02em' }}
            />
            {isValid && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: '#00BFA5', boxShadow: '0 0 6px rgba(0,191,165,0.6)' }}
              />
            )}
          </div>

          {isValid && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-white/30 mt-2 ml-1 font-light"
            >
            </motion.p>
          )}
        </motion.div>

        {/* Quick values */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex flex-wrap gap-2">
            {QUICK_VALUES.map((qv) => (
              <button
                key={qv.value}
                onClick={() => handleQuick(qv.value)}
                className="px-4 py-2 rounded-full text-xs font-medium transition-all duration-300"
                style={{
                  background:
                    premio === qv.value
                      ? 'rgba(0,191,165,0.15)'
                      : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${
                    premio === qv.value
                      ? 'rgba(0,191,165,0.35)'
                      : 'rgba(255,255,255,0.08)'
                  }`,
                  color: premio === qv.value ? '#00BFA5' : 'rgba(255,255,255,0.45)',
                }}
              >
                {qv.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Info box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-10 flex gap-3 p-4 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <Info size={14} className="shrink-0 mt-0.5" style={{ color: 'rgba(0,191,165,0.6)' }} />
          <p className="text-xs text-white/30 font-light leading-relaxed">
            No Brasil, prêmios da Mega-Sena são isentos de IR. No entanto, os
            rendimentos dos investimentos seguem a tabela regressiva: de
            22,5% (curto prazo) até 15% (acima de 2 anos).
          </p>
        </motion.div>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex gap-3"
        >
          <button onClick={onBack} className="glass-btn flex items-center gap-2 text-sm font-light">
            <ArrowLeft size={16} />
            Voltar
          </button>
          <button
            onClick={handleNext}
            disabled={!isValid}
            className="glass-btn glass-btn-primary flex-1 flex items-center justify-center gap-2 text-sm font-medium"
          >
            Próximo
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
