import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, ChevronDown, ChevronUp, Info, RefreshCw } from 'lucide-react';
import { formatPercent } from '../../utils/calculations';

// ─── Presets históricos SELIC e IPCA (médias aproximadas) ────────────────────
// Taxas mensais calculadas como (1 + taxa_anual)^(1/12) - 1
const PRESETS = [
  {
    label: '1A',
    selic: 0.008480,  // ~10,65% a.a. (SELIC 2024)
    ipca:  0.003919,  // ~4,8% a.a. (IPCA 2024)
  },
  {
    label: '3A',
    selic: 0.008994,  // ~11,3% a.a. média 2022-2024
    ipca:  0.005271,  // ~6,5% a.a. média 2022-2024
  },
  {
    label: '5A',
    selic: 0.007595,  // ~9,5% a.a. média 2020-2024
    ipca:  0.005027,  // ~6,2% a.a. média 2020-2024
  },
  {
    label: '10A',
    selic: 0.007207,  // ~9,0% a.a. média 2015-2024
    ipca:  0.004555,  // ~5,6% a.a. média 2015-2024
  },
];

// ─── Slider ────────────────────────────────────────────────────────────────────
function SliderParam({ label, desc, value, min, max, step, onChange, format }) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-sm font-medium text-white/70">{label}</p>
          {desc && <p className="text-xs text-white/25 font-light mt-0.5">{desc}</p>}
        </div>
        <span className="text-sm font-semibold tabular-nums" style={{ color: '#00BFA5' }}>
          {format(value)}
        </span>
      </div>
      <div className="relative h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, rgba(0,191,165,0.6), #00BFA5)' }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          style={{ margin: 0 }}
        />
        <div
          className="absolute top-1/2 w-4 h-4 rounded-full border-2 -translate-y-1/2 -translate-x-1/2 transition-all pointer-events-none"
          style={{
            left: `${pct}%`,
            background: '#000',
            borderColor: '#00BFA5',
            boxShadow: '0 0 8px rgba(0,191,165,0.5)',
          }}
        />
      </div>
    </div>
  );
}

const IR_OPTIONS = [
  { label: 'Tabela Regressiva Automática', value: null, desc: '22,5% → 15% conforme tempo de aplicação' },
  { label: 'Fixo 15%',   value: 0.15,  desc: 'Alíquota do longo prazo (> 720 dias)' },
  { label: 'Fixo 17,5%', value: 0.175, desc: 'Alíquota dos 361-720 dias' },
  { label: 'Fixo 20%',   value: 0.20,  desc: 'Alíquota dos 181-360 dias' },
];

// Série 4390:  Selic acumulada no mês (% a.m. efetiva) → divide por 100
// Série 13522: IPCA acumulado 12 meses (% ao ano)     → converte para % mensal
async function fetchTaxasAtuais() {
  const [selicRes, ipcaRes] = await Promise.all([
    fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4390/dados/ultimos/1?formato=json'),
    fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/1?formato=json'),
  ]);
  const [selicData, ipcaData] = await Promise.all([selicRes.json(), ipcaRes.json()]);
  // 4390 já retorna % mensal efetivo (ex: "1,1450" → /100 = 0,01145 = ~14,65% a.a.)
  // 13522 retorna % acumulado anual; converte para equivalente mensal
  const anoParaMensal = (pctAno) => Math.pow(1 + pctAno / 100, 1 / 12) - 1;
  return {
    selic: parseFloat(selicData[0].valor) / 100,
    ipca:  anoParaMensal(parseFloat(ipcaData[0].valor)),
  };
}

export default function Step4Parametros({ data, onNext, onBack }) {
  const [taxaRendimento, setTaxaRendimento] = useState(data.taxaRendimento);
  const [taxaInflacao,   setTaxaInflacao]   = useState(data.taxaInflacao);
  const [irFixo,         setIrFixo]         = useState(data.irFixo);
  const [showAdvanced,   setShowAdvanced]   = useState(false);
  const [atualSelic,     setAtualSelic]     = useState(null);
  const [atualIpca,      setAtualIpca]      = useState(null);
  const [loadingAtual,   setLoadingAtual]   = useState(false);

  // Busca as taxas vigentes ao montar o componente e aplica como padrão
  useEffect(() => {
    let cancelled = false;
    setLoadingAtual(true);
    fetchTaxasAtuais()
      .then(({ selic, ipca }) => {
        if (cancelled) return;
        setAtualSelic(selic);
        setAtualIpca(ipca);
        setTaxaRendimento(selic);
        setTaxaInflacao(ipca);
      })
      .catch(() => {/* silencia: mantém os valores padrão já no state */})
      .finally(() => { if (!cancelled) setLoadingAtual(false); });
    return () => { cancelled = true; };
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

  const isAtualAtivo = atualSelic !== null && atualIpca !== null
    && Math.abs(taxaRendimento - atualSelic) < 0.00005
    && Math.abs(taxaInflacao   - atualIpca)  < 0.00005;

  const anoRendimento = Math.pow(1 + taxaRendimento, 12) - 1;
  const anoInflacao   = Math.pow(1 + taxaInflacao,   12) - 1;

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
            Passo 4 de 5
          </p>
          <h2 className="text-3xl md:text-4xl font-light text-white mb-3 leading-tight">
            <span className="shimmer-teal font-semibold">Parâmetros</span> Financeiros
          </h2>
          <p className="text-sm font-light text-white/35 leading-relaxed">
            Ajuste as taxas de rendimento e inflação. Os valores padrão refletem
            o cenário brasileiro atual.
          </p>
        </motion.div>

        {/* Taxas: sliders + presets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="p-5 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <SliderParam
            label="Rendimento Bruto Mensal (SELIC)"
            desc={`≈ ${formatPercent(anoRendimento)} ao ano`}
            value={taxaRendimento}
            min={0.003}
            max={0.02}
            step={0.0001}
            onChange={setTaxaRendimento}
            format={v => formatPercent(v)}
          />
          <SliderParam
            label="Inflação Mensal (IPCA)"
            desc={`≈ ${formatPercent(anoInflacao)} ao ano`}
            value={taxaInflacao}
            min={0.001}
            max={0.012}
            step={0.0001}
            onChange={setTaxaInflacao}
            format={v => formatPercent(v)}
          />

          {/* Presets: Atual + históricos */}
          <div className="mt-1">
            <div className="flex flex-wrap gap-2">
              {/* Botão Atual */}
              <button
                onClick={aplicarAtual}
                disabled={loadingAtual}
                className="px-3 py-1.5 rounded-full text-xs font-light transition-all duration-300 flex items-center gap-1.5"
                style={{
                  background: isAtualAtivo ? 'rgba(0,191,165,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isAtualAtivo ? 'rgba(0,191,165,0.3)' : 'rgba(255,255,255,0.07)'}`,
                  color: isAtualAtivo ? '#00BFA5' : 'rgba(255,255,255,0.4)',
                  opacity: loadingAtual ? 0.5 : 1,
                }}
              >
                {loadingAtual
                  ? <RefreshCw size={10} className="animate-spin" />
                  : <RefreshCw size={10} />
                }
                Atual
              </button>

              {/* Presets históricos */}
              {PRESETS.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => aplicarPreset(preset)}
                  className="px-3 py-1.5 rounded-full text-xs font-light transition-all duration-300"
                  style={{
                    background: (
                      Math.abs(taxaRendimento - preset.selic) < 0.00005 &&
                      Math.abs(taxaInflacao   - preset.ipca)  < 0.00005
                    )
                      ? 'rgba(0,191,165,0.12)'
                      : 'rgba(255,255,255,0.04)',
                    border: (
                      Math.abs(taxaRendimento - preset.selic) < 0.00005 &&
                      Math.abs(taxaInflacao   - preset.ipca)  < 0.00005
                    )
                      ? '1px solid rgba(0,191,165,0.3)'
                      : '1px solid rgba(255,255,255,0.07)',
                    color: (
                      Math.abs(taxaRendimento - preset.selic) < 0.00005 &&
                      Math.abs(taxaInflacao   - preset.ipca)  < 0.00005
                    )
                      ? '#00BFA5'
                      : 'rgba(255,255,255,0.4)',
                  }}
                >
                  Média {preset.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-white/15 font-light mt-2 leading-relaxed">
              "Atual" busca SELIC e IPCA vigentes em tempo real (BCB). As médias são períodos históricos.
            </p>
          </div>
        </motion.div>

        {/* IR */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-6"
        >
          <button
            onClick={() => setShowAdvanced(v => !v)}
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div className="text-left">
              <p className="text-sm font-medium text-white/60">Imposto de Renda (IR)</p>
              <p className="text-xs text-white/25 font-light mt-0.5">
                {irFixo === null ? 'Tabela Regressiva Automática' : `Fixo em ${formatPercent(irFixo)}`}
              </p>
            </div>
            {showAdvanced
              ? <ChevronUp  size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
              : <ChevronDown size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />}
          </button>

          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-2 overflow-hidden"
            >
              <div
                className="p-3 rounded-xl space-y-1.5"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {IR_OPTIONS.map((opt) => (
                  <button
                    key={String(opt.value)}
                    onClick={() => setIrFixo(opt.value)}
                    className="w-full flex items-start gap-3 p-3 rounded-lg text-left transition-all"
                    style={{
                      background: irFixo === opt.value ? 'rgba(0,191,165,0.08)' : 'transparent',
                      border: `1px solid ${irFixo === opt.value ? 'rgba(0,191,165,0.2)' : 'transparent'}`,
                    }}
                  >
                    <div
                      className="w-3.5 h-3.5 rounded-full mt-0.5 shrink-0 flex items-center justify-center"
                      style={{
                        border: `1.5px solid ${irFixo === opt.value ? '#00BFA5' : 'rgba(255,255,255,0.2)'}`,
                        background: irFixo === opt.value ? '#00BFA5' : 'transparent',
                      }}
                    >
                      {irFixo === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white/65">{opt.label}</p>
                      <p className="text-xs text-white/25 font-light mt-0.5">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mb-10 flex gap-3 p-4 rounded-xl"
          style={{ background: 'rgba(0,191,165,0.04)', border: '1px solid rgba(0,191,165,0.12)' }}
        >
          <Info size={14} className="shrink-0 mt-0.5" style={{ color: 'rgba(0,191,165,0.6)' }} />
          <p className="text-xs text-white/30 font-light leading-relaxed">
            O rendimento líquido real é o que sobra após descontar o IR e a reposição
            da inflação. É ele que faz o seu patrimônio crescer em termos reais ao
            longo dos anos.
          </p>
        </motion.div>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex gap-3"
        >
          <button onClick={onBack} className="glass-btn flex items-center gap-2 text-sm font-light">
            <ArrowLeft size={16} />
            Voltar
          </button>
          <button
            onClick={handleNext}
            className="glass-btn glass-btn-primary flex-1 flex items-center justify-center gap-2 text-sm font-medium"
          >
            Resultados
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
