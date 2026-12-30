import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, ChevronDown, ChevronUp, Info, RefreshCw } from 'lucide-react';
import { formatPercent } from '../../utils/calculations';
import { NUMERA_EASE } from '../../constants/motion';

// ─── Presets históricos SELIC e IPCA (médias aproximadas) ────────────────────
// Taxas mensais calculadas como (1 + taxa_anual)^(1/12) - 1
const PRESETS = [
  {
    label: '1A',
    selic: 0.008480, // ~10,65% a.a. (SELIC 2024)
    ipca: 0.003919,  // ~4,8% a.a. (IPCA 2024)
  },
  {
    label: '3A',
    selic: 0.008994, // ~11,3% a.a. média 2022-2024
    ipca: 0.005271,  // ~6,5% a.a. média 2022-2024
  },
  {
    label: '5A',
    selic: 0.007595, // ~9,5% a.a. média 2020-2024
    ipca: 0.005027,  // ~6,2% a.a. média 2020-2024
  },
  {
    label: '10A',
    selic: 0.007207, // ~9,0% a.a. média 2015-2024
    ipca: 0.004555,  // ~5,6% a.a. média 2015-2024
  },
];

// ─── Slider ────────────────────────────────────────────────────────────────────
function SliderParam({ label, desc, value, min, max, step, onChange, format }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="mb-5 last:mb-0">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <p className="text-sm font-medium text-fg">{label}</p>
          {desc && <p className="text-xs text-fg-3 font-light mt-0.5 num">{desc}</p>}
        </div>
        <span className="text-sm font-semibold text-fg num shrink-0">
          {format(value)}
        </span>
      </div>
      <div className="relative h-11 flex items-center">
        <div className="relative w-full h-1.5 rounded-full bg-sunken overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-accent"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-label={label}
          className="numera-range absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div
          className="absolute top-1/2 w-4 h-4 rounded-full bg-canvas border-2 border-accent -translate-y-1/2 -translate-x-1/2 pointer-events-none shadow-sm"
          style={{ left: `${pct}%` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

const IR_OPTIONS = [
  { label: 'Tabela Regressiva Automática', value: null, desc: '22,5% → 15% conforme tempo de aplicação' },
  { label: 'Fixo 15%', value: 0.15, desc: 'Alíquota do longo prazo (> 720 dias)' },
  { label: 'Fixo 17,5%', value: 0.175, desc: 'Alíquota dos 361-720 dias' },
  { label: 'Fixo 20%', value: 0.20, desc: 'Alíquota dos 181-360 dias' },
];

// Série 432:   SELIC meta % ao ano (atualizada a cada decisão do COPOM)
// Série 13522: IPCA acumulado 12 meses % ao ano
async function fetchTaxasAtuais() {
  const [selicRes, ipcaRes] = await Promise.all([
    fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/1?formato=json'),
    fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/1?formato=json'),
  ]);
  const [selicData, ipcaData] = await Promise.all([selicRes.json(), ipcaRes.json()]);
  const anoParaMensal = (pctAno) => Math.pow(1 + pctAno / 100, 1 / 12) - 1;
  return {
    selic: anoParaMensal(parseFloat(selicData[0].valor)),
    ipca: anoParaMensal(parseFloat(ipcaData[0].valor)),
  };
}

export default function Step4Parametros({ data, onNext, onBack }) {
  const [taxaRendimento, setTaxaRendimento] = useState(data.taxaRendimento);
  const [taxaInflacao, setTaxaInflacao] = useState(data.taxaInflacao);
  const [irFixo, setIrFixo] = useState(data.irFixo);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [atualSelic, setAtualSelic] = useState(null);
  const [atualIpca, setAtualIpca] = useState(null);
  const [loadingAtual, setLoadingAtual] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchTaxasAtuais()
      .then(({ selic, ipca }) => {
        if (cancelled) return;
        setAtualSelic(selic);
        setAtualIpca(ipca);
        setTaxaRendimento(selic);
        setTaxaInflacao(ipca);
      })
      .catch(() => {
        /* silencia: mantém os valores padrão já no state */
      })
      .finally(() => {
        if (!cancelled) setLoadingAtual(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleNext = () => {
    onNext({ taxaRendimento, taxaInflacao, irFixo });
  };

  const aplicarPreset = (preset) => {
    setTaxaRendimento(preset.selic);
    setTaxaInflacao(preset.ipca);
  };

  const aplicarAtual = () => {
    if (atualSelic !== null && atualIpca !== null) {
      setTaxaRendimento(atualSelic);
      setTaxaInflacao(atualIpca);
      return;
    }
    setLoadingAtual(true);
    fetchTaxasAtuais()
      .then(({ selic, ipca }) => {
        setAtualSelic(selic);
        setAtualIpca(ipca);
        setTaxaRendimento(selic);
        setTaxaInflacao(ipca);
      })
      .catch(() => {})
      .finally(() => setLoadingAtual(false));
  };

  const isAtualAtivo =
    atualSelic !== null &&
    atualIpca !== null &&
    Math.abs(taxaRendimento - atualSelic) < 0.00005 &&
    Math.abs(taxaInflacao - atualIpca) < 0.00005;

  const anoRendimento = Math.pow(1 + taxaRendimento, 12) - 1;
  const anoInflacao = Math.pow(1 + taxaInflacao, 12) - 1;

  return (
    <div className="flex-1 flex flex-col items-center justify-start md:justify-center px-4 sm:px-6 py-8 md:py-12">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <p className="label-ui text-fg-3 mb-2.5">Passo 4 de 5</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-fg mb-2.5 leading-tight tracking-[-0.02em] max-w-[26ch] text-balance">
            <span className="font-semibold">Parâmetros</span> Financeiros
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed max-w-[52ch] text-pretty">
            Ajuste as taxas de rendimento e inflação. Os valores padrão refletem
            o cenário brasileiro atual.
          </p>
        </motion.div>

        {/* Taxas: sliders + presets */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.08, ease: NUMERA_EASE }}
          className="glass-2 rounded-card p-5 mb-4"
        >
          <SliderParam
            label="Rendimento Bruto Mensal (SELIC)"
            desc={`≈ ${formatPercent(anoRendimento)} ao ano`}
            value={taxaRendimento}
            min={0.003}
            max={0.02}
            step={0.0001}
            onChange={setTaxaRendimento}
            format={(v) => formatPercent(v)}
          />
          <SliderParam
            label="Inflação Mensal (IPCA)"
            desc={`≈ ${formatPercent(anoInflacao)} ao ano`}
            value={taxaInflacao}
            min={0.001}
            max={0.012}
            step={0.0001}
            onChange={setTaxaInflacao}
            format={(v) => formatPercent(v)}
          />

          {/* Presets: Atual + históricos */}
          <div className="pt-3 border-t border-fg/8">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={aplicarAtual}
                disabled={loadingAtual}
                className={`min-h-[44px] px-3.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98] ${
                  isAtualAtivo
                    ? 'bg-accent text-accent-on border-accent'
                    : 'bg-raised text-fg-2 border-fg/10 hover:text-fg hover:border-fg/20'
                }`}
              >
                <RefreshCw size={12} className={loadingAtual ? 'animate-spin' : ''} />
                Atual
              </button>

              {PRESETS.map((preset) => {
                const active =
                  Math.abs(taxaRendimento - preset.selic) < 0.00005 &&
                  Math.abs(taxaInflacao - preset.ipca) < 0.00005;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => aplicarPreset(preset)}
                    className={`min-h-[44px] px-3.5 rounded-full text-xs font-medium border cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98] ${
                      active
                        ? 'bg-accent text-accent-on border-accent'
                        : 'bg-raised text-fg-2 border-fg/10 hover:text-fg hover:border-fg/20'
                    }`}
                  >
                    Média {preset.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-fg-3 font-light mt-3 leading-relaxed">
              &ldquo;Atual&rdquo; busca SELIC e IPCA vigentes em tempo real (BCB). As médias são períodos históricos.
            </p>
          </div>
        </motion.div>

        {/* IR */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.14, ease: NUMERA_EASE }}
          className="mb-4"
        >
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="w-full min-h-[44px] glass-1 rounded-card px-5 py-3.5 flex items-center justify-between cursor-pointer hover:border-fg/18 transition-[border-color,background-color] duration-200 ease-numera"
          >
            <div className="text-left">
              <p className="text-sm font-medium text-fg">Imposto de Renda (IR)</p>
              <p className="text-xs text-fg-3 font-light mt-0.5 num">
                {irFixo === null ? 'Tabela Regressiva Automática' : `Fixo em ${formatPercent(irFixo)}`}
              </p>
            </div>
            {showAdvanced ? (
              <ChevronUp size={16} className="text-fg-3 shrink-0" />
            ) : (
              <ChevronDown size={16} className="text-fg-3 shrink-0" />
            )}
          </button>

          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.24, ease: NUMERA_EASE }}
              className="mt-2 overflow-hidden"
            >
              <div className="glass-1 rounded-card p-2 space-y-1">
                {IR_OPTIONS.map((opt) => {
                  const selected = irFixo === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setIrFixo(opt.value)}
                      className={`w-full min-h-[44px] flex items-start gap-3 p-3 rounded-field text-left border cursor-pointer transition-[background-color,border-color] duration-200 ease-numera ${
                        selected
                          ? 'bg-sunken border-fg/16'
                          : 'bg-transparent border-transparent hover:bg-sunken/50'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full mt-0.5 shrink-0 flex items-center justify-center border transition-[background-color,border-color] duration-200 ease-numera ${
                          selected
                            ? 'bg-accent border-accent'
                            : 'bg-transparent border-fg/25'
                        }`}
                      >
                        {selected && <div className="w-1.5 h-1.5 rounded-full bg-accent-on" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-fg">{opt.label}</p>
                        <p className="text-xs text-fg-3 font-light mt-0.5 num">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.2, ease: NUMERA_EASE }}
          className="mb-8 glass-1 rounded-field p-4 flex gap-3 items-start"
        >
          <Info size={16} className="shrink-0 mt-0.5 text-info-fg" aria-hidden="true" />
          <p className="text-xs text-fg-2 font-light leading-relaxed">
            O IR incide sobre os valores retirados mês a mês (custo de vida e
            aquisições), seguindo a tabela regressiva ou a alíquota fixa
            escolhida. Já a inflação mostra quanto do rendimento apenas repõe o
            poder de compra.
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
            className="flex-1 min-h-[44px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            Projetar minha renda mensal
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
