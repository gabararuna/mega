// Tabela regressiva de IR para renda fixa no Brasil
export const IR_TABLE = [
  { maxMes: 6,        rate: 0.225 },
  { maxMes: 12,       rate: 0.20  },
  { maxMes: 24,       rate: 0.175 },
  { maxMes: Infinity, rate: 0.15  },
];

export function getIRRate(mes) {
  for (const bracket of IR_TABLE) {
    if (mes <= bracket.maxMes) return bracket.rate;
  }
  return 0.15;
}

/**
 * Calcula a projeção patrimonial mês a mês.
 *
 * Modelo:
 * - "Saldo Invest." exibido na tabela = saldo no INÍCIO do mês (antes das operações).
 *   No mês 1, esse valor é o prêmio integral.
 * - A cada mês, o rendimento bruto é adicionado ao saldo.
 * - A reposição da inflação é INFORMATIVA — mostra o quanto do rendimento é apenas
 *   reposição inflacionária, mas NÃO é debitada do saldo.
 * - O IR incide sobre TUDO que sai dos investimentos naquele mês:
 *     custoMensal + comprasMes
 *   Usa a tabela regressiva (ou alíquota fixa) pelo tempo de aplicação (nº do mês).
 * - Patrimônio ao final do mês = saldo_início + rendimentoBruto - imposto - saídas
 * - Não há "transferência anual em bloco"; todos os custos e compras saem dos
 *   investimentos mês a mês com IR correspondente.
 *
 * @param {Object} params
 * @param {number}      params.premio         - Valor total do prêmio recebido
 * @param {number}      params.custoMensal    - Custo fixo mensal
 * @param {Array}       params.compras        - [{id, nome, valor, mes}]
 * @param {number}      params.taxaRendimento - Taxa de rendimento bruto mensal (decimal)
 * @param {number}      params.taxaInflacao   - Taxa de inflação mensal (decimal)
 * @param {number|null} params.irFixo         - Alíquota fixa; null = tabela regressiva
 * @param {number}      params.totalMeses     - Total de meses (padrão 360)
 */
export function calculateProjection(params) {
  const {
    premio,
    custoMensal,
    compras      = [],
    taxaRendimento = 0.008712,
    taxaInflacao   = 0.004797,
    irFixo         = null,
    totalMeses     = 360,
  } = params;

  if (!premio      || isNaN(premio)      || premio      <= 0) return [];
  if (!custoMensal || isNaN(custoMensal) || custoMensal <= 0) return [];

  const rows = [];

  // saldoCorrente é o saldo que entra em cada mês (início do mês)
  let saldoCorrente = Number(premio);

  for (let mes = 1; mes <= totalMeses; mes++) {
    const ano           = Math.ceil(mes / 12);

    // ── Saldo inicial do mês (é o que aparece na coluna "Saldo Invest.") ────
    const saldoInicialMes = saldoCorrente;

    // ── Rendimento bruto (acumula integralmente — sem desconto de IR) ────────
    const rendimentoBruto = saldoInicialMes * Number(taxaRendimento);

    // ── Inflação: INFORMATIVO — representa o quanto do rendimento é apenas
    //    reposição da perda inflacionária. Não é debitado do saldo. ───────────
    const reposicaoInflacao = saldoInicialMes * Number(taxaInflacao);
    const rendimentoLiquido = rendimentoBruto - reposicaoInflacao; // ganho real (informativo)

    // ── Saídas dos investimentos neste mês ───────────────────────────────────
    const comprasMesAtual  = compras.filter(c => c.mes === mes);
    const totalComprasMes  = comprasMesAtual.reduce((s, c) => s + c.valor, 0);
    const totalSaida       = custoMensal + totalComprasMes; // o que efetivamente sai

    // ── IR sobre as saídas (tabela regressiva pelo tempo de aplicação) ────────
    const taxaIR = (irFixo !== null && irFixo !== undefined)
      ? Number(irFixo)
      : getIRRate(mes);
    const imposto = totalSaida * taxaIR;

    // ── Saldo final do mês ───────────────────────────────────────────────────
    //    = início + rendimento − saídas − IR
    const saldoFinal = Math.max(0, saldoInicialMes + rendimentoBruto - totalSaida - imposto);
    saldoCorrente    = saldoFinal; // carrega para o próximo mês

    rows.push({
      mes,
      ano,
      // "Saldo Invest." exibido = saldo no INÍCIO do mês
      saldoInvestimentos: saldoInicialMes,
      rendimentoBruto,
      imposto,
      reposicaoInflacao,
      rendimentoLiquido,
      // Campos legados mantidos com 0 (sem transferência em bloco / reserva)
      transferenciaReserva: 0,
      saldoReserva: 0,
      // Detalhes do mês
      custoMensal,
      compras: totalComprasMes,
      comprasDetalhes: comprasMesAtual,
      // Patrimônio = saldo ao FINAL do mês
      patrimonioTotal: saldoFinal,
      taxaIR,
    });
  }

  return rows;
}

/** Retorna sumário por ano (agrupando os meses de cada ano) */
export function getYearSummaries(rows) {
  const anos = {};
  for (const row of rows) {
    if (!anos[row.ano]) anos[row.ano] = [];
    anos[row.ano].push(row);
  }

  return Object.values(anos).map((anoRows) => {
    const ultimo = anoRows[anoRows.length - 1];
    return {
      ano:                anoRows[0].ano,
      // Patrimônio ao final do último mês do ano
      patrimonioFinal:    ultimo.patrimonioTotal,
      saldoInvestimentos: ultimo.patrimonioTotal,
      rendimentoAnual:    anoRows.reduce((s, r) => s + r.rendimentoBruto, 0),
      custosAnuais:       anoRows.reduce((s, r) => s + r.custoMensal,      0),
      comprasAnuais:      anoRows.reduce((s, r) => s + r.compras,          0),
      impostoAnual:       anoRows.reduce((s, r) => s + r.imposto,          0),
    };
  });
}

/** Formata valor em BRL sem centavos */
export function formatBRL(value) {
  const v = Number(value);
  if (isNaN(v)) return 'R$ —';
  return new Intl.NumberFormat('pt-BR', {
    style:                 'currency',
    currency:              'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(v));
}

/** Formata valor abreviado (T = trilhões, B = bilhões, M = milhões, K = milhares) */
export function formatBRLShort(value) {
  const v = Number(value);
  if (isNaN(v)) return 'R$ —';
  if (Math.abs(v) >= 1_000_000_000_000)
    return `R$ ${(v / 1_000_000_000_000).toFixed(1).replace('.', ',')}T`;
  if (Math.abs(v) >= 1_000_000_000)
    return `R$ ${(v / 1_000_000_000).toFixed(1).replace('.', ',')}B`;
  if (Math.abs(v) >= 1_000_000)
    return `R$ ${(v / 1_000_000).toFixed(1).replace('.', ',')}M`;
  if (Math.abs(v) >= 1_000)
    return `R$ ${(v / 1_000).toFixed(0)}K`;
  return formatBRL(v);
}

/** Formata percentual a partir de decimal (ex: 0.15 → "15,00%") */
export function formatPercent(value) {
  const v = Number(value);
  if (isNaN(v)) return '—';
  return `${(v * 100).toFixed(2).replace('.', ',')}%`;
}
