import { useMemo, useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  calculateProjection,
  getYearSummaries,
  formatBRL,
  formatBRLShort,
  formatPercent,
} from '../../utils/calculations';

// ─── KPI Card ────────────────────────────────────────────────────────────────
function KPICard({ label, value, sub, accent, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-card rounded-2xl p-4 flex flex-col gap-1.5"
    >
      <p className="text-xs text-white/30 font-light leading-tight">{label}</p>
      <p
        className="text-lg md:text-xl font-semibold leading-tight"
        style={{ color: accent ? '#00BFA5' : 'white' }}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-white/20 font-light">{sub}</p>}
    </motion.div>
  );
}

// ─── Gráfico SVG — poder de compra (valores deflacionados) ──────────────────
function PatrimonioChart({ yearSummaries, semInvestimento, taxaInflacao }) {
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  const W = 800;
  const H = 200;
  const PAD = { top: 16, right: 16, bottom: 32, left: 12 };

  // Deflaciona um valor nominal para poder de compra em R$ de hoje
  const deflate = (nominal, ano) => nominal / Math.pow(1 + taxaInflacao, ano * 12);

  // Valores deflacionados de cada série
  const valoresInv = yearSummaries.map(y => deflate(y.patrimonioFinal, y.ano));
  const valoresSem = semInvestimento.map(y => deflate(y.saldo, y.ano));

  const allValues = [...valoresInv, ...valoresSem].filter(v => isFinite(v) && v > 0);
  const minVal = Math.max(0, Math.min(...allValues) * 0.95);
  const maxVal = Math.max(...allValues) * 1.03;

  const toX = i => PAD.left + (i / (yearSummaries.length - 1)) * (W - PAD.left - PAD.right);
  const toY = v => PAD.top + (1 - (v - minVal) / (maxVal - minVal)) * (H - PAD.top - PAD.bottom);

  const pts    = valoresInv.map((v, i) => ({ x: toX(i), y: toY(v) }));
  const ptsSem = valoresSem.map((v, i) => ({ x: toX(i), y: toY(v) }));

  const linePath = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');
  const areaPath = linePath + ` L${pts[pts.length - 1].x},${H - PAD.bottom} L${pts[0].x},${H - PAD.bottom} Z`;
  const lineSem  = ptsSem
    .filter((_, i) => isFinite(ptsSem[i].y) && valoresSem[i] > 0)
    .map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`))
    .join(' ');

  const totalAnos = yearSummaries[yearSummaries.length - 1]?.ano ?? 30;
  const xLabelSet = new Set([1, 5, 10, 15, 20, 25, 30, totalAnos]);
  const xLabels   = yearSummaries.map(y => y.ano).filter(a => xLabelSet.has(a));

  const handleMouseMove = useCallback((e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX  = (e.clientX - rect.left) / rect.width;
    const clamp = Math.max(0, Math.min(yearSummaries.length - 1, Math.round(relX * (yearSummaries.length - 1))));
    const yr    = yearSummaries[clamp];
    const si    = semInvestimento[clamp];
    const tipX  = (pts[clamp].x / W) * 100;
    // poder de compra deflacionado para o tooltip
    const pcInv = deflate(yr.patrimonioFinal, yr.ano);
    const pcSem = si ? deflate(si.saldo, si.ano) : 0;
    setTooltip({ relX: tipX, idx: clamp, yr, si, pcInv, pcSem });
  }, [yearSummaries, semInvestimento, pts, taxaInflacao]);

  const handleMouseLeave = () => setTooltip(null);

  return (
    <div className="w-full">
      {/* Legenda */}
      <div className="flex items-center gap-5 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-0.5 rounded" style={{ background: '#00BFA5' }} />
          <span className="text-xs text-white/30 font-light">Com Investimento</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg width="20" height="4"><line x1="0" y1="2" x2="20" y2="2" stroke="#777777" strokeWidth="1.5" strokeDasharray="5,3" /></svg>
          <span className="text-xs text-white/30 font-light">Sem Investimento</span>
        </div>
      </div>

      {/* Container com SVG + tooltip */}
      <div
        ref={containerRef}
        className="w-full relative select-none"
        style={{ height: H + 8 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full" style={{ height: H }}>
          <defs>
            <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00BFA5" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#00BFA5" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid */}
          {[0.25, 0.5, 0.75].map(pct => (
            <line key={pct}
              x1={PAD.left} y1={PAD.top + pct * (H - PAD.top - PAD.bottom)}
              x2={W - PAD.right} y2={PAD.top + pct * (H - PAD.top - PAD.bottom)}
              stroke="rgba(255,255,255,0.04)" strokeWidth="1"
            />
          ))}

          {/* Área + linha principal */}
          <path d={areaPath} fill="url(#cg)" />
          <path d={linePath} stroke="#00BFA5" strokeWidth="2" fill="none"
            style={{ filter: 'drop-shadow(0 0 4px rgba(0,191,165,0.4))' }} />

          {/* Linha sem investimento */}
          {lineSem && (
            <path d={lineSem} stroke="#777777" strokeWidth="1.5" fill="none"
              strokeDasharray="6,4" />
          )}

          {/* Linha de referência: valor inicial (poder de compra = premio) */}
          {isFinite(toY(valoresInv[0])) && (
            <line
              x1={PAD.left} y1={toY(valoresInv[0])}
              x2={W - PAD.right} y2={toY(valoresInv[0])}
              stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="4,6"
            />
          )}

          {/* Linha vertical de hover */}
          {tooltip && (
            <line
              x1={pts[tooltip.idx].x} y1={PAD.top}
              x2={pts[tooltip.idx].x} y2={H - PAD.bottom}
              stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="3,3"
            />
          )}

          {/* Ponto hover — linha principal */}
          {tooltip && (
            <circle cx={pts[tooltip.idx].x} cy={pts[tooltip.idx].y} r="4"
              fill="#00BFA5" stroke="rgba(0,0,0,0.9)" strokeWidth="2" />
          )}

          {/* Ponto hover — sem investimento */}
          {tooltip && ptsSem[tooltip.idx] && isFinite(ptsSem[tooltip.idx].y) && valoresSem[tooltip.idx] > 0 && (
            <circle cx={ptsSem[tooltip.idx].x} cy={ptsSem[tooltip.idx].y} r="3.5"
              fill="#777777" stroke="rgba(0,0,0,0.9)" strokeWidth="2" />
          )}

          {/* Labels eixo X */}
          {xLabels.map(ano => {
            const i = yearSummaries.findIndex(s => s.ano === ano);
            if (i === -1) return null;
            const x = PAD.left + (i / (yearSummaries.length - 1)) * (W - PAD.left - PAD.right);
            return (
              <text key={ano} x={x} y={H - 6} textAnchor="middle"
                fill="rgba(255,255,255,0.18)" fontSize="10" fontFamily="Inter">
                {ano}a
              </text>
            );
          })}
        </svg>

        {/* Tooltip HTML */}
        {tooltip && (
          <div
            className="absolute z-10 pointer-events-none px-3 py-2.5 rounded-xl text-xs"
            style={{
              left: `${tooltip.relX}%`,
              top: 0,
              transform: tooltip.relX > 65 ? 'translateX(calc(-100% - 8px))' : 'translateX(8px)',
              background: 'rgba(10,10,10,0.94)',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(8px)',
              whiteSpace: 'nowrap',
            }}
          >
            <p className="font-semibold text-white/50 mb-2">Ano {tooltip.yr.ano} — poder de compra</p>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#00BFA5' }} />
              <span className="text-white/40 font-light">Com Investimento:</span>
              <span className="text-white/80 font-semibold tabular-nums">{formatBRLShort(tooltip.pcInv)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#777777' }} />
              <span className="text-white/40 font-light">Sem Investimento:</span>
              {tooltip.pcSem > 0
                ? <span className="text-white/80 font-semibold tabular-nums">{formatBRLShort(tooltip.pcSem)}</span>
                : <span className="text-white/25 font-light">esgotado</span>
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tabela mensal com rolagem vertical ──────────────────────────────────────
function TabelaMensal({ yearSummaries, rowsByYear }) {
  return (
    <div>
      <p className="text-xs text-white/25 font-light mb-3">Detalhamento Mensal</p>
      {/* overflow-x para scroll horizontal, max-h para rolagem vertical */}
      <div className="overflow-x-auto">
        <div style={{ maxHeight: 520, overflowY: 'auto' }}>
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="sticky top-0 z-10" style={{ background: 'rgba(0,0,0,0.95)' }}>
              <tr className="border-b border-white/10 text-white/50 text-[10px] uppercase tracking-wider">
                <th className="py-3 px-2 font-medium">Mês</th>
                <th className="py-3 px-2 font-medium text-right">Saldo Investido</th>
                <th className="py-3 px-2 font-medium text-right">Rendimento Bruto</th>
                <th className="py-3 px-2 font-medium text-right">Imposto</th>
                <th className="py-3 px-2 font-medium text-right">Reposição da Inflação</th>
                <th className="py-3 px-2 font-medium text-right">Rendimento Real</th>
                <th className="py-3 px-2 font-medium text-right">Custo Mensal</th>
                <th className="py-3 px-2 font-medium text-right">Aquisições</th>
                <th className="py-3 px-2 font-medium text-right">Patrimônio Total</th>
              </tr>
            </thead>
            <tbody className="text-sm text-white/80">
              {yearSummaries.map(summary => {
                const meses = rowsByYear[summary.ano] || [];
                return [
                  <tr key={`sep-${summary.ano}`}>
                    <td colSpan={9} className="px-2 pt-3 pb-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-md"
                          style={{ background: 'rgba(0,191,165,0.1)', color: '#00BFA5' }}
                        >
                          Ano {summary.ano}
                        </span>
                        <div className="flex-1 h-px" style={{ background: 'rgba(0,191,165,0.08)' }} />
                      </div>
                    </td>
                  </tr>,
                  ...meses.map(r => (
                    <tr
                      key={`${summary.ano}-${r.mes}`}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="py-2 px-2 text-white/25 text-xs">{r.mes}</td>
                      <td className="py-2 px-2 text-right">{formatBRL(r.saldoInvestimentos)}</td>
                      <td className="py-2 px-2 text-right" style={{ color: 'rgba(0,191,165,0.7)' }}>+{formatBRL(r.rendimentoBruto)}</td>
                      <td className="py-2 px-2 text-right" style={{ color: 'rgba(255,100,100,0.7)' }}>-{formatBRL(r.imposto)}</td>
                      <td className="py-2 px-2 text-right text-white/20">{formatBRL(r.reposicaoInflacao)}</td>
                      <td className="py-2 px-2 text-right text-white/20">{formatBRL(r.rendimentoLiquido)}</td>
                      <td className="py-2 px-2 text-right" style={{ color: 'rgba(255,100,100,0.7)' }}>-{formatBRL(r.custoMensal)}</td>
                      <td className="py-2 px-2 text-right" style={{ color: r.compras > 0 ? 'rgba(255,100,100,0.7)' : 'rgba(255,255,255,0.15)' }}>
                        {r.compras > 0 ? `-${formatBRL(r.compras)}` : '—'}
                      </td>
                      <td className="py-2 px-2 text-right font-semibold" style={{ color: '#00BFA5' }}>{formatBRL(r.patrimonioTotal)}</td>
                    </tr>
                  )),
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const PERIODOS = [
  { label: '5 anos',  value: 60  },
  { label: '10 anos', value: 120 },
  { label: '20 anos', value: 240 },
  { label: '30 anos', value: 360 },
  { label: '40 anos', value: 480 },
  { label: '60 anos', value: 720 },
];

// ─── Componente principal ─────────────────────────────────────────────────────
export default function Step5Projecao({ data, onBack, onReset }) {
  const [totalMeses, setTotalMeses] = useState(data.totalMeses ?? 360);

  // Dados efetivos: substitui totalMeses pelo estado local
  const effectiveData = useMemo(() => ({ ...data, totalMeses }), [data, totalMeses]);

  const rows         = useMemo(() => calculateProjection(effectiveData), [effectiveData]);
  const yearSummaries = useMemo(() => getYearSummaries(rows), [rows]);

  const rowsByYear = useMemo(() => {
    const m = {};
    for (const r of rows) {
      if (!m[r.ano]) m[r.ano] = [];
      m[r.ano].push(r);
    }
    return m;
  }, [rows]);

  // Cenário sem investimento: gasto linear mês a mês
  const semInvestimento = useMemo(() => {
    const compras  = effectiveData.compras || [];
    const totalAnos = Math.ceil(totalMeses / 12);
    let saldo = effectiveData.premio;
    const years = [];
    for (let ano = 1; ano <= totalAnos; ano++) {
      for (let m = 1; m <= 12; m++) {
        const mes = (ano - 1) * 12 + m;
        const comprasMes = compras.filter(c => c.mes === mes).reduce((s, c) => s + c.valor, 0);
        saldo = Math.max(0, saldo - effectiveData.custoMensal - comprasMes);
      }
      years.push({ ano, saldo });
    }
    return years;
  }, [effectiveData, totalMeses]);

  if (!rows || rows.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/30 text-sm">Dados insuficientes para gerar a projeção.</p>
      </div>
    );
  }

  const anoFinal      = yearSummaries[yearSummaries.length - 1];
  const crescimentoFinal = anoFinal ? (anoFinal.patrimonioFinal / effectiveData.premio) - 1 : 0;
  const poderCompraHoje  = anoFinal
    ? anoFinal.patrimonioFinal / Math.pow(1 + effectiveData.taxaInflacao, totalMeses)
    : 0;
  const totalAnos = Math.round(totalMeses / 12);

  return (
    <div className="min-h-screen px-4 md:px-6 pt-24 pb-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-7"
        >
          <p className="text-xs font-medium tracking-widest uppercase text-white/25 mb-2">
            Sua projeção para {totalAnos} anos
          </p>
          <h2 className="text-2xl md:text-3xl font-light text-white leading-tight">
            Jornada <span className="shimmer-teal font-medium">Patrimonial</span>
          </h2>
        </motion.div>

        {/* Período de projeção */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="flex flex-wrap items-center gap-2 mb-5"
        >
          <span className="text-xs text-white/25 font-light mr-1">Período:</span>
          {PERIODOS.map(p => (
            <button
              key={p.value}
              onClick={() => setTotalMeses(p.value)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300"
              style={{
                background: totalMeses === p.value ? 'rgba(0,191,165,0.14)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${totalMeses === p.value ? 'rgba(0,191,165,0.35)' : 'rgba(255,255,255,0.07)'}`,
                color: totalMeses === p.value ? '#00BFA5' : 'rgba(255,255,255,0.4)',
              }}
            >
              {p.label}
            </button>
          ))}
        </motion.div>

        {/* KPI cards — 3 cartões */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <KPICard
            label="Prêmio Ganho"
            value={formatBRLShort(effectiveData.premio)}
            delay={0.05}
          />
          <KPICard
            label={`Patrimônio em ${totalAnos} anos`}
            value={anoFinal ? formatBRLShort(anoFinal.patrimonioFinal) : '—'}            accent
            delay={0.1}
          />
          <KPICard
            label="Poder de Compra (Comparado a Hoje)"
            value={formatBRLShort(poderCompraHoje)}
            accent
            delay={0.15}
          />
        </div>

        {/* Gráfico */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22 }}
          className="glass-card rounded-2xl p-5 mb-5"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-white/25 font-light mb-0.5">Evolução do Poder de Compra</p>
            </div>
          </div>
          <PatrimonioChart yearSummaries={yearSummaries} semInvestimento={semInvestimento} taxaInflacao={effectiveData.taxaInflacao} />
        </motion.div>

        {/* Tabela paginada */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mb-8"
        >
          <TabelaMensal yearSummaries={yearSummaries} rowsByYear={rowsByYear} />
        </motion.div>

        {/* Nota metodológica */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.38 }}
          className="p-4 rounded-xl mb-7"
          style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.05)' }}
        >
          <p className="text-xs text-white/20 font-light leading-relaxed">
            <span className="text-white/30 font-medium">Metodologia:</span> O prêmio integral é aplicado
            em investimentos desde o mês 1. A cada mês, o rendimento bruto acumula integralmente; o
            custo mensal e as compras saem diretamente dos investimentos com IR pela tabela regressiva
            brasileira (22,5% → 15% conforme tempo de aplicação). A reposição da inflação é
            informativa — representa a parcela do rendimento necessária para manter o poder de compra,
            mas não é deduzida do saldo. O gráfico exibe valores deflacionados (poder de compra em R$ de hoje).
          </p>
        </motion.div>

        {/* Ações */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.42 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <button onClick={onBack} className="glass-btn flex items-center justify-center gap-2 text-sm font-light">
            <ArrowLeft size={15} />
            Ajustar
          </button>
          <button onClick={onReset} className="glass-btn flex items-center justify-center gap-2 text-sm font-light">
            <RotateCcw size={15} />
            Recomeçar
          </button>
        </motion.div>
      </div>
    </div>
  );
}
