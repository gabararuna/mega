import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Home, Car, Heart, BookOpen, Sparkles, Users, ShoppingBag, Shield, MoreHorizontal, UtensilsCrossed } from 'lucide-react';
import { formatBRL } from '../../utils/calculations';

// ─── Categorias principais de custo de vida ───────────────────────────────────
const CATEGORIAS = [
  { key: 'moradia',     label: 'Moradia',             icon: Home,            desc: 'Aluguel, IPTU, condomínio, manutenção' },
  { key: 'alimentacao', label: 'Alimentação',          icon: UtensilsCrossed, desc: 'Mercado, restaurantes, delivery' },
  { key: 'transporte',  label: 'Transporte',           icon: Car,             desc: 'Combustível, seguro, manutenção, motorista' },
  { key: 'saude',       label: 'Saúde & bem-estar',    icon: Heart,           desc: 'Plano médico, consultas, academia, spa' },
  { key: 'educacao',    label: 'Educação',             icon: BookOpen,        desc: 'Escola, cursos, idiomas, universidade' },
  { key: 'lazer',       label: 'Lazer & viagens',      icon: Sparkles,        desc: 'Entretenimento, hobbies, férias' },
  { key: 'equipe',      label: 'Equipe doméstica',     icon: Users,           desc: 'Funcionários, diarista, cozinheiro, segurança' },
  { key: 'vestuario',   label: 'Vestuário',            icon: ShoppingBag,     desc: 'Roupas, calçados, acessórios, joias' },
  { key: 'seguros',     label: 'Seguros & proteção',   icon: Shield,          desc: 'Vida, patrimonial, responsabilidade civil' },
  { key: 'outros',      label: 'Outros',               icon: MoreHorizontal,  desc: 'Doações, assinaturas, imprevistos' },
];

const VALORES_RAPIDOS = [
  { label: 'R$ 15K', value: 15_000 },
  { label: 'R$ 30K', value: 30_000 },
  { label: 'R$ 40K', value: 40_000 },
  { label: 'R$ 80K', value: 80_000 },
  { label: 'R$ 150K', value: 150_000 },
];

function parseNum(str) {
  if (!str) return 0;
  const d = String(str).replace(/\D/g, '');
  return d ? parseInt(d, 10) : 0;
}

function fmtInput(raw) {
  const d = String(raw).replace(/\D/g, '');
  if (!d) return '';
  return parseInt(d, 10).toLocaleString('pt-BR');
}

// ─── Input de categoria ───────────────────────────────────────────────────────
function CatInput({ cat, value, onChange }) {
  const num = parseNum(value);
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300"
      style={{
        background: num > 0 ? 'rgba(0,191,165,0.05)' : 'rgba(255,255,255,0.025)',
        border: `1px solid ${num > 0 ? 'rgba(0,191,165,0.2)' : 'rgba(255,255,255,0.07)'}`,
      }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{
          background: num > 0 ? 'rgba(0,191,165,0.12)' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${num > 0 ? 'rgba(0,191,165,0.25)' : 'rgba(255,255,255,0.07)'}`,
        }}
      >
        <cat.icon size={14} style={{ color: num > 0 ? '#00BFA5' : 'rgba(255,255,255,0.3)' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white/60 truncate">{cat.label}</p>
        <p className="text-xs font-light text-white/20 truncate">{cat.desc}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-xs text-white/25 font-light">R$</span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={value}
          onChange={e => onChange(fmtInput(e.target.value))}
          className="bg-transparent text-sm text-white text-right outline-none w-24 placeholder-white/15"
        />
      </div>
    </div>
  );
}

// ─── Step principal ───────────────────────────────────────────────────────────
export default function Step2Vida({ data, onNext, onBack }) {
  const [modo, setModo] = useState('categorias'); // 'total' | 'categorias'
  const [inputTotal, setInputTotal] = useState(
    data.custoMensal ? data.custoMensal.toLocaleString('pt-BR') : ''
  );
  const [categorias, setCategorias] = useState({
    moradia:     '10.000',
    alimentacao: '5.000',
    transporte:  '4.000',
    saude:       '3.500',
    educacao:    '2.000',
    lazer:       '5.000',
    equipe:      '8.000',
    vestuario:   '2.000',
    seguros:     '2.100',
    outros:      '1.000',
  });

  const custoTotal = useMemo(() => {
    if (modo === 'total') return parseNum(inputTotal);
    return Object.values(categorias).reduce((s, v) => s + parseNum(v), 0);
  }, [modo, inputTotal, categorias]);

  const isValid = custoTotal >= 1_000;

  const handleTotal = e => setInputTotal(fmtInput(e.target.value));
  const handleCat = (key, val) => setCategorias(prev => ({ ...prev, [key]: val }));
  const handleQuick = v => {
    setModo('total');
    setInputTotal(v.toLocaleString('pt-BR'));
  };

  const handleNext = () => {
    if (isValid) onNext({ custoMensal: custoTotal });
  };

  const anosReserva = data.premio && custoTotal
    ? Math.floor(data.premio / (custoTotal * 12))
    : null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-12">
      <div className="w-full max-w-lg mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <p className="text-xs font-medium tracking-widest uppercase text-white/25 mb-3">
            Passo 2 de 5
          </p>
          <h2 className="text-2xl md:text-3xl font-light text-white mb-2 leading-tight">
            Qual será o seu <span className="shimmer-teal font-medium">custo mensal</span>?
          </h2>
          <p className="text-sm font-light text-white/35 leading-relaxed">
            Informe o total de gastos mensais com o novo estilo de vida.
            Você pode detalhar por categoria ou informar um valor único.
          </p>
        </motion.div>

        {/* Toggle de modo */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="flex gap-2 mb-5"
        >
          {[
            { key: 'total', label: 'Valor Fixo' },
            { key: 'categorias', label: 'Por Categoria' },
          ].map(m => (
            <button
              key={m.key}
              onClick={() => setModo(m.key)}
              className="flex-1 py-2 rounded-xl text-xs font-medium transition-all duration-300"
              style={{
                background: modo === m.key ? 'rgba(0,191,165,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${modo === m.key ? 'rgba(0,191,165,0.3)' : 'rgba(255,255,255,0.07)'}`,
                color: modo === m.key ? '#00BFA5' : 'rgba(255,255,255,0.4)',
              }}
            >
              {m.label}
            </button>
          ))}
        </motion.div>

        {/* Modo: valor único */}
        <AnimatePresence mode="wait">
          {modo === 'total' && (
            <motion.div
              key="total"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="mb-5"
            >
              <div
                className="flex items-center gap-4 rounded-2xl p-4"
                style={{
                  background: isValid ? 'rgba(0,191,165,0.05)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${isValid ? 'rgba(0,191,165,0.28)' : 'rgba(255,255,255,0.08)'}`,
                  transition: 'all 0.3s',
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: isValid ? 'rgba(0,191,165,0.15)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${isValid ? 'rgba(0,191,165,0.3)' : 'rgba(255,255,255,0.08)'}`,
                  }}
                >
                  <span className="text-xs font-semibold" style={{ color: isValid ? '#00BFA5' : 'rgba(255,255,255,0.3)' }}>R$</span>
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={inputTotal}
                    onChange={handleTotal}
                    autoFocus
                    className="w-full bg-transparent text-2xl font-light text-white outline-none placeholder-white/15"
                  />
                  <p className="text-xs text-white/20 font-light">por mês</p>
                </div>
              </div>

              {/* Valores rápidos */}
              <div className="flex flex-wrap gap-2 mt-3">
                {VALORES_RAPIDOS.map(qv => (
                  <button
                    key={qv.value}
                    onClick={() => handleQuick(qv.value)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300"
                    style={{
                      background: custoTotal === qv.value ? 'rgba(0,191,165,0.14)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${custoTotal === qv.value ? 'rgba(0,191,165,0.32)' : 'rgba(255,255,255,0.07)'}`,
                      color: custoTotal === qv.value ? '#00BFA5' : 'rgba(255,255,255,0.4)',
                    }}
                  >
                    {qv.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Modo: por categoria */}
          {modo === 'categorias' && (
            <motion.div
              key="categorias"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="mb-5 space-y-2 max-h-72 overflow-y-auto pr-1"
            >
              {CATEGORIAS.map(cat => (
                <CatInput
                  key={cat.key}
                  cat={cat}
                  value={categorias[cat.key]}
                  onChange={val => handleCat(cat.key, val)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Total calculado (sempre visível) */}
        {isValid && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex items-center justify-between px-4 py-3 rounded-xl"
            style={{ background: 'rgba(0,191,165,0.06)', border: '1px solid rgba(0,191,165,0.15)' }}
          >
            <span className="text-xs text-white/35 font-light">Total</span>
            <span className="text-base font-semibold" style={{ color: '#00BFA5' }}>{formatBRL(custoTotal)}</span>
          </motion.div>
        )}

        {/* Insight dinâmico */}
        {isValid && anosReserva !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 flex gap-2.5 p-3.5 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="w-0.5 rounded-full shrink-0" style={{ background: 'rgba(0,191,165,0.4)', minHeight: '100%' }} />
            <p className="text-xs text-white/30 font-light leading-relaxed">
              Com {formatBRL(data.premio)} e custo de {formatBRL(custoTotal)}/mês,
              o prêmio duraria{' '}
              <span className="text-white/60 font-medium">{anosReserva} anos</span> sem
              nenhum rendimento. Com investimentos aplicados corretamente, seu
              patrimônio cresce ao longo do tempo.
            </p>
          </motion.div>
        )}

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex gap-3"
        >
          <button onClick={onBack} className="glass-btn flex items-center gap-2 text-sm font-light">
            <ArrowLeft size={15} />
            Voltar
          </button>
          <button
            onClick={handleNext}
            disabled={!isValid}
            className="glass-btn glass-btn-primary flex-1 flex items-center justify-center gap-2 text-sm font-medium"
          >
            Próximo
            <ArrowRight size={15} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
