import { useMemo, useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  calculateProjection,
  getYearSummaries,
  formatBRL,
  formatBRLShort,
} from '../../utils/calculations';
import { NUMERA_EASE } from '../../constants/motion';

// ─── KPI Card ────────────────────────────────────────────────────────────────
const kpiContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
};

const kpiItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.44, ease: NUMERA_EASE },
  },
};

function KPICard({ label, value, sub, positive }) {
  return (
    <motion.div
      variants={kpiItemVariants}
      className="glass-2 rounded-card p-4 sm:p-5 flex flex-col gap-1.5"
    >
      <p className="text-xs text-fg-3 font-medium leading-tight">{label}</p>
      <p
        className={`text-xl sm:text-2xl font-medium num leading-tight tracking-[-0.02em] ${
          positive ? 'text-positive-fg' : 'text-fg'
        }`}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-fg-3 font-light num">{sub}</p>}
    </motion.div>
  );
}

// Gráfico SVG: poder de compra, pontos mensais
function PatrimonioChart({ rows, semMeses, taxaInflacao }) {
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  const W = 800;
  const H = 220;
  const PAD = { top: 18, right: 16, bottom: 32, left: 12 };

  const n = rows.length;

  // Deflaciona pelo mês absoluto
  const deflate = useCallback(
    (nominal, mes) => nominal / Math.pow(1 + taxaInflacao, mes),
    [taxaInflacao]
  );

  const valoresInv = useMemo(
    () => rows.map((r) => deflate(r.patrimonioTotal, r.mes)),
    [rows, deflate]
  );
  const valoresSem = useMemo(
    () => semMeses.map((s) => deflate(s.saldo, s.mes)),
    [semMeses, deflate]
  );

  const allValues = [...valoresInv, ...valoresSem].filter((v) => isFinite(v) && v > 0);
  const minVal = allValues.length > 0 ? Math.max(0, Math.min(...allValues) * 0.95) : 0;
  const maxVal = allValues.length > 0 ? Math.max(...allValues) * 1.03 : 1;
  const span = Math.max(1, maxVal - minVal);

  const toX = (i) => PAD.left + (i / Math.max(n - 1, 1)) * (W - PAD.left - PAD.right);
  const toY = (v) => PAD.top + (1 - (v - minVal) / span) * (H - PAD.top - PAD.bottom);

  const pts = valoresInv.map((v, i) => ({ x: toX(i), y: toY(v) }));
  const ptsSem = valoresSem.map((v, i) => ({ x: toX(i), y: toY(v) }));

  const linePath = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');
  const areaPath =
    pts.length > 0
      ? linePath + ` L${pts[pts.length - 1].x},${H - PAD.bottom} L${pts[0].x},${H - PAD.bottom} Z`
      : '';
  const lineSem = ptsSem
    .filter((_, i) => isFinite(ptsSem[i].y) && valoresSem[i] > 0)
    .map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`))
    .join(' ');

  // Labels eixo X adaptativos ao período total
  const xLabelIndices = useMemo(() => {
    if (n <= 12) return rows.map((_, i) => i);
    if (n <= 36) return rows.map((_, i) => i).filter((i) => rows[i].mes % 3 === 0);
    if (n <= 120) return rows.map((_, i) => i).filter((i) => rows[i].mes % 12 === 0);
    if (n <= 300) return rows.map((_, i) => i).filter((i) => rows[i].mes % 60 === 0);
    return rows.map((_, i) => i).filter((i) => rows[i].mes % 120 === 0);
  }, [n, rows]);

  const formatXLabel = (i) => {
    const mes = rows[i].mes;
    if (n <= 36) return `M${mes}`;
    return `${Math.round(mes / 12)}a`;
  };

  const handlePointerMove = useCallback(
    (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || n === 0) return;
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const idx = Math.max(0, Math.min(n - 1, Math.round(relX * (n - 1))));
      const r = rows[idx];
      const s = semMeses[idx];
      const tipX = (pts[idx].x / W) * 100;
      const pcInv = deflate(r.patrimonioTotal, r.mes);
      const pcSem = s ? deflate(s.saldo, s.mes) : 0;
      setTooltip({ relX: tipX, idx, mes: r.mes, ano: r.ano, pcInv, pcSem });
    },
    [rows, semMeses, pts, deflate, n]
  );

  const handlePointerLeave = () => setTooltip(null);

  return (
    <div className="w-full">
      {/* Legenda */}
      <div className="flex flex-wrap items-center gap-5 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-0.5 rounded-full bg-chart-hi" />
          <span className="text-xs text-fg-2 font-normal">Com Investimento</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="20" height="4" aria-hidden="true">
            <line
              x1="0"
              y1="2"
              x2="20"
              y2="2"
              stroke="rgb(var(--c-chart-plan))"
              strokeWidth="1.5"
              strokeDasharray="5,3"
            />
          </svg>
          <span className="text-xs text-fg-3 font-normal">Sem Investimento</span>
        </div>
      </div>

      {/* Container com SVG + tooltip */}
      <div
        ref={containerRef}
        className="w-full relative select-none touch-pan-y"
        style={{ height: H + 8 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full" style={{ height: H }}>
          <defs>
            <linearGradient id="numeraChartFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--c-chart-hi))" stopOpacity="0.22" />
              <stop offset="100%" stopColor="rgb(var(--c-chart-hi))" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((pct) => (
            <line
              key={pct}
              x1={PAD.left}
              y1={PAD.top + pct * (H - PAD.top - PAD.bottom)}
              x2={W - PAD.right}
              y2={PAD.top + pct * (H - PAD.top - PAD.bottom)}
              stroke="rgb(var(--c-ov) / 0.07)"
              strokeWidth="1"
            />
          ))}

          {areaPath && <path d={areaPath} fill="url(#numeraChartFill)" />}
          {linePath && (
            <path
              d={linePath}
              stroke="rgb(var(--c-chart-hi))"
              strokeWidth="2"
              fill="none"
            />
          )}

          {lineSem && (
            <path
              d={lineSem}
              stroke="rgb(var(--c-chart-plan))"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="6,4"
            />
          )}

          {pts.length > 0 && isFinite(toY(valoresInv[0])) && (
            <line
              x1={PAD.left}
              y1={toY(valoresInv[0])}
              x2={W - PAD.right}
              y2={toY(valoresInv[0])}
              stroke="rgb(var(--c-ov) / 0.1)"
              strokeWidth="1"
              strokeDasharray="4,6"
            />
          )}

          {tooltip && (
            <line
              x1={pts[tooltip.idx].x}
              y1={PAD.top}
              x2={pts[tooltip.idx].x}
              y2={H - PAD.bottom}
              stroke="rgb(var(--c-ov) / 0.22)"
              strokeWidth="1"
              strokeDasharray="3,3"
            />
          )}
          {tooltip && (
            <circle
              cx={pts[tooltip.idx].x}
              cy={pts[tooltip.idx].y}
              r="4.5"
              fill="rgb(var(--c-chart-hi))"
              stroke="rgb(var(--c-canvas))"
              strokeWidth="2"
            />
          )}
          {tooltip &&
            ptsSem[tooltip.idx] &&
            isFinite(ptsSem[tooltip.idx].y) &&
            valoresSem[tooltip.idx] > 0 && (
              <circle
                cx={ptsSem[tooltip.idx].x}
                cy={ptsSem[tooltip.idx].y}
                r="3.5"
                fill="rgb(var(--c-chart-plan))"
                stroke="rgb(var(--c-canvas))"
                strokeWidth="2"
              />
            )}

          {xLabelIndices.map((i) => (
            <text
              key={i}
              x={pts[i].x}
              y={H - 6}
              textAnchor="middle"
              fill="rgb(var(--c-fg-3))"
              fontSize="11"
              fontFamily="Figtree, sans-serif"
            >
              {formatXLabel(i)}
            </text>
          ))}
        </svg>

        {tooltip && (
          <div
            className="glass-3 rounded-field absolute z-10 pointer-events-none px-3.5 py-2.5 text-xs whitespace-nowrap"
            style={{
              left: `${tooltip.relX}%`,
              top: 0,
              transform: tooltip.relX > 65 ? 'translateX(calc(-100% - 8px))' : 'translateX(8px)',
            }}
          >
            <p className="font-medium text-fg-2 mb-2 num">
              Mês {tooltip.mes} · Ano {tooltip.ano}
            </p>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full shrink-0 bg-chart-hi" />
              <span className="text-fg-3 font-light">Com Investimento:</span>
              <span className="text-fg font-semibold num">{formatBRLShort(tooltip.pcInv)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full shrink-0 bg-chart-plan" />
              <span className="text-fg-3 font-light">Sem Investimento:</span>
              {tooltip.pcSem > 0 ? (
                <span className="text-fg font-semibold num">{formatBRLShort(tooltip.pcSem)}</span>
              ) : (
                <span className="text-negative-fg font-normal">esgotado</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function formatIRRate(rate) {
  const pct = Number(rate) * 100;
  if (isNaN(pct)) return '';
  return `${Number(pct.toFixed(2)).toString().replace('.', ',')}%`;
}

const COLUNAS_METODOLOGIA = [
  {
    titulo: 'Saldo Inicial',
    desc: 'Valor investido no começo do mês, antes do rendimento e das saídas.',
  },
  {
    titulo: 'Rendimento Bruto',
    desc: 'Quanto o saldo inicial rendeu naquele mês pela taxa informada.',
  },
  {
    titulo: 'Reposição da Inflação',
    desc: 'Parcela do rendimento necessária apenas para manter o poder de compra. É informativa e não é descontada do saldo.',
  },
  {
    titulo: 'Rendimento Real',
    desc: 'Diferença entre o rendimento bruto e a reposição da inflação (ganho acima da inflação, apenas informativo).',
  },
  {
    titulo: 'Custo Mensal',
    desc: 'Valor retirado todo mês para cobrir o seu padrão de vida.',
  },
  {
    titulo: 'Aquisições',
    desc: 'Compras pontuais agendadas para aquele mês (imóvel, carro, viagem etc.).',
  },
  {
    titulo: 'Imposto sobre Saques',
    desc: 'IR calculado sobre o total retirado no mês (custo mensal + aquisições), pela tabela regressiva (22,5% → 15%) ou alíquota fixa escolhida. Por isso ele sobe nos meses com aquisições e acompanha o custo mensal nos demais.',
  },
  {
    titulo: 'Patrimônio Final',
    desc: 'Saldo que sobra no fim do mês (Saldo Inicial + Rendimento Bruto − Custo Mensal − Aquisições − Imposto sobre Saques) e vira o saldo inicial do mês seguinte.',
  },
];

// ─── Tabela mensal com rolagem vertical ──────────────────────────────────────
function TabelaMensal({ yearSummaries, rowsByYear }) {
  return (
    <div>
      <div className="mb-3">
        <p className="label-ui text-fg-3">Detalhamento Mensal</p>
        <p className="text-xs text-fg-3 font-light mt-1">
          O imposto incide sobre as saídas do mês (custo mensal + aquisições). Veja a explicação de cada coluna logo abaixo.
        </p>
      </div>
      <div className="glass-2 rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <div className="max-h-[520px] overflow-y-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="sticky top-0 z-10 bg-raised/95 backdrop-blur-md">
                <tr className="text-[10px] font-medium uppercase tracking-[0.12em] text-fg-3">
                  <th colSpan={3} className="pt-2.5 pb-1 px-3 border-b border-fg/6" aria-hidden="true" />
                  <th colSpan={3} className="pt-2.5 pb-1 px-3 text-center border-b border-fg/6 border-l border-fg/8">
                    Rendimento
                  </th>
                  <th colSpan={3} className="pt-2.5 pb-1 px-3 text-center border-b border-fg/6 border-l border-fg/8">
                    Saídas do mês
                  </th>
                  <th colSpan={1} className="pt-2.5 pb-1 px-3 border-b border-fg/6 border-l border-fg/8" aria-hidden="true" />
                </tr>
                <tr className="text-fg-3 text-[11px] uppercase tracking-[0.08em] border-b border-fg/10">
                  <th className="py-3 px-3 font-medium">Ano</th>
                  <th className="py-3 px-3 font-medium">Mês</th>
                  <th className="py-3 px-3 font-medium text-right">Saldo Inicial</th>
                  <th className="py-3 px-3 font-medium text-right border-l border-fg/8">Rendimento Bruto</th>
                  <th
                    className="py-3 px-3 font-medium text-right"
                    title="Parcela do rendimento que apenas repõe a inflação (informativo, não descontado do saldo)"
                  >
                    Reposição da Inflação
                  </th>
                  <th
                    className="py-3 px-3 font-medium text-right"
                    title="Rendimento bruto menos reposição da inflação (informativo)"
                  >
                    Rendimento Real
                  </th>
                  <th className="py-3 px-3 font-medium text-right border-l border-fg/8">Custo Mensal</th>
                  <th className="py-3 px-3 font-medium text-right">Aquisições</th>
                  <th
                    className="py-3 px-3 font-medium text-right"
                    title="Imposto de Renda aplicado sobre o total retirado no mês (custo mensal + aquisições)"
                  >
                    Imposto sobre Saques
                  </th>
                  <th className="py-3 px-3 font-medium text-right border-l border-fg/8">Patrimônio Final</th>
                </tr>
              </thead>
              <tbody className="text-sm text-fg-2">
                {yearSummaries.map((summary) => {
                  const meses = rowsByYear[summary.ano] || [];
                  return meses.map((r, i) => {
                    const ganhoRealNeg = Math.round(r.rendimentoLiquido) < 0;
                    const totalRetirado = r.custoMensal + r.compras;
                    const aliq = formatIRRate(r.taxaIR);
                    const comprasTitle =
                      r.comprasDetalhes?.length > 0
                        ? r.comprasDetalhes.map((c) => `${c.nome}: ${formatBRL(c.valor)}`).join(' · ')
                        : undefined;
                    const irTitle = `${aliq} sobre ${formatBRL(totalRetirado)} retirados (${
                      r.compras > 0 ? 'custo mensal + aquisições' : 'custo mensal'
                    })`;

                    return (
                      <tr
                        key={`${summary.ano}-${r.mes}`}
                        className="border-b border-fg/6 hover:bg-sunken/55 transition-[background-color] duration-150 ease-numera"
                      >
                        {i === 0 ? (
                          <td
                            className="py-2.5 px-3 text-xs font-semibold text-fg num align-top pt-3"
                            rowSpan={meses.length}
                          >
                            {summary.ano}
                          </td>
                        ) : null}
                        <td className="py-2.5 px-3 text-fg-3 text-xs num">{r.mes}</td>
                        <td className="py-2.5 px-3 text-right text-fg num">
                          {formatBRL(r.saldoInvestimentos)}
                        </td>
                        <td className="py-2.5 px-3 text-right border-l border-fg/6 text-positive-fg num">
                          +{formatBRL(r.rendimentoBruto)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-fg-3 num">
                          {formatBRL(r.reposicaoInflacao)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right num ${
                            ganhoRealNeg ? 'text-negative-fg' : 'text-fg-2'
                          }`}
                        >
                          {ganhoRealNeg ? `−${formatBRL(r.rendimentoLiquido)}` : formatBRL(r.rendimentoLiquido)}
                        </td>
                        <td className="py-2.5 px-3 text-right border-l border-fg/6 text-negative-fg num">
                          −{formatBRL(r.custoMensal)}
                        </td>
                        <td
                          title={comprasTitle}
                          className={`py-2.5 px-3 text-right num ${
                            r.compras > 0 ? 'text-negative-fg' : 'text-fg-4'
                          }`}
                        >
                          {r.compras > 0 ? `−${formatBRL(r.compras)}` : '-'}
                        </td>
                        <td
                          title={irTitle}
                          className="py-2.5 px-3 text-right text-negative-fg num"
                        >
                          <span>−{formatBRL(r.imposto)}</span>
                          <span className="ml-1.5 text-[11px] text-fg-3 font-light">{aliq}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right border-l border-fg/6 font-semibold text-positive-fg num">
                          {formatBRL(r.patrimonioTotal)}
                        </td>
                      </tr>
                    );
                  });
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const PERIODOS = [
  { label: '1 ano', value: 12 },
  { label: '3 anos', value: 36 },
  { label: '5 anos', value: 60 },
  { label: '10 anos', value: 120 },
  { label: '20 anos', value: 240 },
  { label: '30 anos', value: 360 },
  { label: '40 anos', value: 480 },
  { label: '60 anos', value: 720 },
];

// ─── Componente principal ─────────────────────────────────────────────────────
export default function Step5Projecao({ data, onBack, onReset }) {
  const [totalMeses, setTotalMeses] = useState(data.totalMeses ?? 360);

  const effectiveData = useMemo(() => ({ ...data, totalMeses }), [data, totalMeses]);

  const rows = useMemo(() => calculateProjection(effectiveData), [effectiveData]);
  const yearSummaries = useMemo(() => getYearSummaries(rows), [rows]);

  const rowsByYear = useMemo(() => {
    const m = {};
    for (const r of rows) {
      if (!m[r.ano]) m[r.ano] = [];
      m[r.ano].push(r);
    }
    return m;
  }, [rows]);

  const semMeses = useMemo(() => {
    const compras = effectiveData.compras || [];
    let saldo = effectiveData.premio;
    const months = [];
    for (let mes = 1; mes <= totalMeses; mes++) {
      const comprasMes = compras.filter((c) => c.mes === mes).reduce((s, c) => s + c.valor, 0);
      saldo = Math.max(0, saldo - effectiveData.custoMensal - comprasMes);
      months.push({ mes, saldo });
    }
    return months;
  }, [effectiveData, totalMeses]);

  if (!rows || rows.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 gap-4">
        <p className="text-fg-2 text-sm">Dados insuficientes para gerar a projeção.</p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center gap-2 text-sm cursor-pointer transition-[background-color,color] duration-200 ease-numera"
        >
          <ArrowLeft size={15} />
          Voltar
        </button>
      </div>
    );
  }

  const anoFinal = yearSummaries[yearSummaries.length - 1];
  const poderCompraHoje = anoFinal
    ? anoFinal.patrimonioFinal / Math.pow(1 + effectiveData.taxaInflacao, totalMeses)
    : 0;
  const totalAnos = Math.round(totalMeses / 12);

  return (
    <div className="flex-1 px-4 sm:px-6 py-8 md:py-12">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <p className="label-ui text-fg-3 mb-2 num">
            Sua projeção para {totalAnos} anos
          </p>
          <h2 className="text-2xl sm:text-3xl font-light text-fg leading-tight tracking-[-0.02em] max-w-[26ch] text-balance">
            Jornada <span className="font-semibold">Patrimonial</span>
          </h2>
        </motion.div>

        {/* Período de projeção */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.06, ease: NUMERA_EASE }}
          className="flex flex-wrap items-center gap-2 mb-6"
        >
          <span className="text-xs text-fg-3 font-medium mr-1">Período:</span>
          {PERIODOS.map((p) => {
            const active = totalMeses === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setTotalMeses(p.value)}
                className={`min-h-[44px] px-3.5 rounded-full text-xs font-medium num border cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98] ${
                  active
                    ? 'bg-accent text-accent-on border-accent'
                    : 'bg-raised text-fg-2 border-fg/10 hover:text-fg hover:border-fg/20'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </motion.div>

        {/* KPI cards: 3 cartões com stagger */}
        <motion.div
          variants={kpiContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5"
        >
          <KPICard
            label="Prêmio Ganho"
            value={formatBRLShort(effectiveData.premio)}
          />
          <KPICard
            label={`Patrimônio em ${totalAnos} anos`}
            value={anoFinal ? formatBRLShort(anoFinal.patrimonioFinal) : '-'}
            positive
          />
          <KPICard
            label="Poder de Compra (Comparado a Hoje)"
            value={formatBRLShort(poderCompraHoje)}
            positive
          />
        </motion.div>

        {/* Gráfico */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.18, ease: NUMERA_EASE }}
          className="glass-2 rounded-card p-5 mb-6"
        >
          <div className="flex items-start justify-between mb-4">
            <p className="label-ui text-fg-3">Evolução do Poder de Compra</p>
          </div>
          <PatrimonioChart
            rows={rows}
            semMeses={semMeses}
            taxaInflacao={effectiveData.taxaInflacao}
          />
        </motion.div>

        {/* Tabela mensal */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.24, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <TabelaMensal yearSummaries={yearSummaries} rowsByYear={rowsByYear} />
        </motion.div>

        {/* Nota metodológica */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.28, ease: NUMERA_EASE }}
          className="glass-1 rounded-card p-5 mb-7"
        >
          <p className="label-ui text-fg-3 mb-3">Metodologia de cada coluna</p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
            {COLUNAS_METODOLOGIA.map((item) => (
              <div key={item.titulo}>
                <dt className="text-fg font-medium mb-0.5">{item.titulo}</dt>
                <dd className="text-fg-2 font-light leading-relaxed">{item.desc}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 pt-3 border-t border-fg/8 text-xs text-fg-3 font-light leading-relaxed">
            O prêmio integral começa investido no mês 1. O gráfico acima exibe valores deflacionados (poder de compra em R$ de hoje).
          </p>
        </motion.div>

        {/* Ações */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.32, ease: NUMERA_EASE }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-6 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center justify-center gap-2 text-sm font-normal cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <ArrowLeft size={15} />
            Ajustar
          </button>
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <RotateCcw size={15} />
            Recomeçar
          </button>
        </motion.div>
      </div>
    </div>
  );
}
