import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Home,
  Car,
  Heart,
  BookOpen,
  Sparkles,
  Users,
  ShoppingBag,
  Shield,
  MoreHorizontal,
  UtensilsCrossed,
} from 'lucide-react';
import { formatBRL } from '../../utils/calculations';
import { NUMERA_EASE } from '../../constants/motion';

// ─── Categorias principais de custo de vida ───────────────────────────────────
const CATEGORIAS = [
  { key: 'moradia',     label: 'Moradia',             icon: Home,            desc: 'Aluguel, IPTU, condomínio, manutenção' },
  { key: 'alimentacao', label: 'Alimentação',         icon: UtensilsCrossed, desc: 'Mercado, restaurantes, delivery' },
  { key: 'transporte',  label: 'Transporte',          icon: Car,             desc: 'Combustível, seguro, manutenção, motorista' },
  { key: 'saude',       label: 'Saúde & bem-estar',   icon: Heart,           desc: 'Plano médico, consultas, academia, spa' },
  { key: 'educacao',    label: 'Educação',            icon: BookOpen,        desc: 'Escola, cursos, idiomas, universidade' },
  { key: 'lazer',       label: 'Lazer & viagens',     icon: Sparkles,        desc: 'Entretenimento, hobbies, férias' },
  { key: 'equipe',      label: 'Equipe doméstica',    icon: Users,           desc: 'Funcionários, diarista, cozinheiro, segurança' },
  { key: 'vestuario',   label: 'Vestuário',           icon: ShoppingBag,     desc: 'Roupas, calçados, acessórios, joias' },
  { key: 'seguros',     label: 'Seguros & proteção',  icon: Shield,          desc: 'Vida, patrimonial, responsabilidade civil' },
  { key: 'outros',      label: 'Outros',              icon: MoreHorizontal,  desc: 'Doações, assinaturas, imprevistos' },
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
  const Icon = cat.icon;

  return (
    <div
      className={`flex items-center gap-3 px-3.5 py-2 rounded-field border transition-[background-color,border-color] duration-200 ease-numera ${
        num > 0
          ? 'bg-raised border-fg/14'
          : 'bg-sunken/40 border-fg/8'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-icon border flex items-center justify-center shrink-0 transition-[background-color,border-color,color] duration-200 ease-numera ${
          num > 0
            ? 'bg-positive/12 border-positive/25 text-positive-fg'
            : 'bg-sunken border-fg/10 text-fg-3'
        }`}
      >
        <Icon size={15} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-fg truncate">{cat.label}</p>
        <p className="text-xs font-light text-fg-3 truncate">{cat.desc}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-xs text-fg-3 font-normal">R$</span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={value}
          onChange={(e) => onChange(fmtInput(e.target.value))}
          aria-label={`Valor mensal para ${cat.label}`}
          className="min-h-[44px] w-24 sm:w-28 bg-transparent text-base font-normal text-fg num text-right outline-none placeholder:text-fg-4"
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

  const handleTotal = (e) => setInputTotal(fmtInput(e.target.value));
  const handleCat = (key, val) => setCategorias((prev) => ({ ...prev, [key]: val }));
  const handleQuick = (v) => {
    setModo('total');
    setInputTotal(v.toLocaleString('pt-BR'));
  };

  const handleNext = () => {
    if (isValid) onNext({ custoMensal: custoTotal });
  };

  const anosReserva =
    data.premio && custoTotal ? Math.floor(data.premio / (custoTotal * 12)) : null;

  return (
    <div className="flex-1 flex flex-col items-center justify-start md:justify-center px-4 sm:px-6 py-8 md:py-12">
      <div className="w-full max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <p className="label-ui text-fg-3 mb-2.5">Passo 2 de 5</p>
          <h2 className="text-2xl sm:text-3xl font-light text-fg mb-2 leading-tight tracking-[-0.02em]">
            Qual será o seu <span className="font-semibold">custo mensal</span>?
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed">
            Informe o total de gastos mensais com o novo estilo de vida.
            Você pode detalhar por categoria ou informar um valor único.
          </p>
        </motion.div>

        {/* Toggle de modo */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: NUMERA_EASE }}
          className="flex gap-1 p-1 rounded-field bg-sunken border border-fg/10 mb-5"
        >
          {[
            { key: 'total', label: 'Valor Fixo' },
            { key: 'categorias', label: 'Por Categoria' },
          ].map((m) => {
            const active = modo === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setModo(m.key)}
                className={`relative flex-1 min-h-[44px] rounded-icon text-xs font-medium cursor-pointer transition-colors duration-200 ease-numera ${
                  active ? 'text-accent-on' : 'text-fg-2 hover:text-fg'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mega-vida-mode"
                    transition={{ duration: 0.28, ease: NUMERA_EASE }}
                    className="absolute inset-0 rounded-icon bg-accent"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </motion.div>

        {/* Conteúdo por modo */}
        <AnimatePresence mode="wait">
          {modo === 'total' && (
            <motion.div
              key="total"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: NUMERA_EASE }}
              className="mb-5"
            >
              <div
                className={`glass-2 rounded-card p-4 sm:p-5 flex items-center gap-3.5 transition-[border-color] duration-200 ease-numera ${
                  isValid ? 'border-fg/22' : 'border-fg/10'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-icon border flex items-center justify-center shrink-0 transition-[background-color,border-color,color] duration-200 ease-numera ${
                    isValid
                      ? 'bg-positive/12 border-positive/25 text-positive-fg'
                      : 'bg-sunken border-fg/10 text-fg-3'
                  }`}
                >
                  <span className="text-sm font-semibold">R$</span>
                </div>
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={inputTotal}
                    onChange={handleTotal}
                    autoFocus
                    aria-label="Custo mensal total em reais"
                    className="w-full min-h-[44px] bg-transparent text-2xl sm:text-3xl font-light text-fg num outline-none placeholder:text-fg-4"
                  />
                  <p className="text-xs text-fg-3 font-light">por mês</p>
                </div>
              </div>

              {/* Valores rápidos */}
              <div className="flex flex-wrap gap-2 mt-3">
                {VALORES_RAPIDOS.map((qv) => {
                  const active = custoTotal === qv.value;
                  return (
                    <button
                      key={qv.value}
                      type="button"
                      onClick={() => handleQuick(qv.value)}
                      className={`min-h-[44px] px-3.5 rounded-full text-xs font-medium num border cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98] ${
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
          )}

          {modo === 'categorias' && (
            <motion.div
              key="categorias"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: NUMERA_EASE }}
              className="mb-5 grid grid-cols-1 md:grid-cols-2 gap-2.5"
            >
              {CATEGORIAS.map((cat) => (
                <CatInput
                  key={cat.key}
                  cat={cat}
                  value={categorias[cat.key]}
                  onChange={(val) => handleCat(cat.key, val)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Total calculado */}
        {isValid && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: NUMERA_EASE }}
            className="mb-4 glass-1 rounded-field px-4 py-3 flex items-center justify-between"
          >
            <span className="text-xs font-medium text-fg-2">Total mensal</span>
            <span className="text-base font-semibold text-positive-fg num">
              {formatBRL(custoTotal)}
            </span>
          </motion.div>
        )}

        {/* Insight dinâmico */}
        {isValid && anosReserva !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: NUMERA_EASE }}
            className="mb-8 glass-1 rounded-field p-3.5 flex gap-3"
          >
            <div className="w-0.5 rounded-full bg-positive shrink-0" aria-hidden="true" />
            <p className="text-xs text-fg-2 font-light leading-relaxed">
              Com <span className="num text-fg font-medium">{formatBRL(data.premio)}</span> e custo de{' '}
              <span className="num text-fg font-medium">{formatBRL(custoTotal)}/mês</span>,
              o prêmio duraria{' '}
              <span className="text-fg font-medium num">{anosReserva} anos</span> sem
              sem rendimento. Com o saldo rendendo acima dos saques, o patrimônio dura mais tempo.
            </p>
          </motion.div>
        )}

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.24, ease: NUMERA_EASE }}
          className="flex gap-3"
        >
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-5 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center justify-center gap-2 text-sm font-normal cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <ArrowLeft size={15} />
            Voltar
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!isValid}
            className="flex-1 min-h-[44px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform,opacity] duration-200 ease-numera active:scale-[0.98]"
          >
            Próximo
            <ArrowRight size={15} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
