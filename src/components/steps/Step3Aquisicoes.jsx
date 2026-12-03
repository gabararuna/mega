import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  Home,
  Car,
  Plane,
  ShoppingBag,
  ChevronDown,
} from 'lucide-react';
import { formatBRL } from '../../utils/calculations';
import { NUMERA_EASE } from '../../constants/motion';

// ─── Compras baseadas na planilha original (mapeadas com nomes) ───────────────
let _id = 100;
const COMPRAS_PLANILHA_BASE = [
  { nome: 'Imóvel Confortável', valor: 600_000, mes: 1 },
  { nome: 'Imóvel Confortável', valor: 800_000, mes: 60 },
  { nome: 'Imóvel de Luxo', valor: 1_200_000, mes: 120 },
  { nome: 'Imóvel de Luxo', valor: 1_400_000, mes: 180 },
  { nome: 'Imóvel de Luxo', valor: 1_800_000, mes: 240 },

  { nome: 'Carro de Luxo', valor: 400_000, mes: 1 },
  { nome: 'Carro de Luxo', valor: 500_000, mes: 36 },
  { nome: 'Carro de Luxo', valor: 600_000, mes: 72 },
  { nome: 'Carro de Luxo', valor: 700_000, mes: 108 },
  { nome: 'Carro de Luxo', valor: 800_000, mes: 144 },
  { nome: 'Carro de Luxo', valor: 900_000, mes: 180 },
  { nome: 'Carro de Luxo', valor: 1_000_000, mes: 216 },

  { nome: 'Moto de Luxo', valor: 100_000, mes: 18 },
  { nome: 'Moto de Luxo', valor: 100_000, mes: 54 },
  { nome: 'Moto de Luxo', valor: 100_000, mes: 90 },
  { nome: 'Moto de Luxo', valor: 100_000, mes: 126 },
  { nome: 'Moto de Luxo', valor: 100_000, mes: 162 },
  { nome: 'Moto de Luxo', valor: 100_000, mes: 198 },
  { nome: 'Moto de Luxo', valor: 100_000, mes: 234 },

  { nome: 'Mobília', valor: 80_000, mes: 2 },
  { nome: 'Mobília', valor: 100_000, mes: 62 },
  { nome: 'Mobília', valor: 120_000, mes: 122 },
  { nome: 'Mobília', valor: 140_000, mes: 182 },
  { nome: 'Mobília', valor: 180_000, mes: 242 },

  { nome: 'Reforma', valor: 80_000, mes: 3 },
  { nome: 'Reforma', valor: 80_000, mes: 63 },
  { nome: 'Reforma', valor: 80_000, mes: 123 },
  { nome: 'Reforma', valor: 80_000, mes: 183 },
  { nome: 'Reforma', valor: 80_000, mes: 243 },

  { nome: 'Eletrônicos', valor: 50_000, mes: 2 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 12 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 24 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 36 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 48 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 60 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 72 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 84 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 96 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 108 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 120 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 132 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 144 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 156 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 168 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 180 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 192 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 204 },
  { nome: 'Eletrônicos', valor: 20_000, mes: 216 },
  { nome: 'Eletrônicos', valor: 50_000, mes: 228 },

  { nome: 'Viagem Internacional', valor: 50_000, mes: 1 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 2 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 3 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 9 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 15 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 21 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 27 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 33 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 39 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 45 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 51 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 57 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 63 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 69 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 75 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 81 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 87 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 93 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 99 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 105 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 111 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 117 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 123 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 129 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 135 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 141 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 147 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 153 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 159 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 165 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 171 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 177 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 183 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 189 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 195 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 201 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 207 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 213 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 219 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 225 },
  { nome: 'Viagem Internacional', valor: 50_000, mes: 231 },
  { nome: 'Viagem Internacional', valor: 30_000, mes: 237 },
];

const SUGESTOES = [
  { nome: 'Casa Básica', icone: Home, valor: 300_000, mes: 1 },
  { nome: 'Casa Confortável', icone: Home, valor: 600_000, mes: 1 },
  { nome: 'Casa de Luxo', icone: Home, valor: 1_000_000, mes: 1 },
  { nome: 'Carro Usado Básico', icone: Car, valor: 40_000, mes: 1 },
  { nome: 'Carro Usado Confortável', icone: Car, valor: 80_000, mes: 1 },
  { nome: 'Carro Usado de Luxo', icone: Car, valor: 150_000, mes: 1 },
  { nome: 'Carro Novo Básico', icone: Car, valor: 120_000, mes: 1 },
  { nome: 'Carro Novo Confortável', icone: Car, valor: 200_000, mes: 1 },
  { nome: 'Carro Novo de Luxo', icone: Car, valor: 400_000, mes: 1 },
  { nome: 'Viagem Nacional', icone: Plane, valor: 10_000, mes: 1 },
  { nome: 'Viagem Internacional', icone: Plane, valor: 40_000, mes: 1 },
  { nome: 'Viagem de Luxo', icone: Plane, valor: 100_000, mes: 1 },
];

const MESES_OPTIONS = Array.from({ length: 720 }, (_, i) => ({
  label: `Mês ${i + 1}`,
  value: i + 1,
}));

function parseValor(str) {
  const d = String(str).replace(/\D/g, '');
  return d ? parseInt(d, 10) : 0;
}

function fmtValor(raw) {
  const d = String(raw).replace(/\D/g, '');
  if (!d) return '';
  return parseInt(d, 10).toLocaleString('pt-BR');
}

function mkId() {
  return ++_id;
}

export default function Step3Aquisicoes({ data, onNext, onBack }) {
  const [compras, setCompras] = useState(() => {
    const d = data.compras || [];
    if (d.length > 0) return d.map((c) => ({ ...c, id: c.id ?? mkId() }));
    return COMPRAS_PLANILHA_BASE.map((c) => ({ ...c, id: mkId() }));
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: '', valorStr: '', mes: 3 });

  const valorForm = parseValor(form.valorStr);
  const formValido = form.nome.trim().length > 0 && valorForm >= 1_000;

  const adicionar = (item) => {
    setCompras((prev) => [...prev, { ...item, id: mkId() }]);
  };

  const adicionarForm = () => {
    if (!formValido) return;
    adicionar({ nome: form.nome.trim(), valor: valorForm, mes: form.mes });
    setForm({ nome: '', valorStr: '', mes: 3 });
    setShowForm(false);
  };

  const remover = (id) => setCompras((prev) => prev.filter((c) => c.id !== id));
  const atualizarMes = (id, novoMes) =>
    setCompras((prev) => prev.map((c) => (c.id === id ? { ...c, mes: novoMes } : c)));

  const totalCompras = compras.reduce((s, c) => s + c.valor, 0);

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
          <p className="label-ui text-fg-3 mb-2.5">Passo 3 de 5</p>
          <h2 className="text-2xl sm:text-3xl font-light text-fg mb-2 leading-tight tracking-[-0.02em] max-w-[26ch] text-balance">
            O que você quer <span className="font-semibold">comprar</span>?
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed max-w-[52ch] text-pretty">
            Adicione grandes aquisições planejadas. Cada compra é descontada
            da reserva no mês indicado. Você pode usar o exemplo da planilha
            base ou montar a sua lista do zero.
          </p>
        </motion.div>

        {/* Lista de compras adicionadas */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.08, ease: NUMERA_EASE }}
          className="mb-4"
        >
          <div className="space-y-2 pr-1 max-h-80 overflow-y-auto">
            <AnimatePresence initial={false}>
              {compras.map((c) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                  transition={{ duration: 0.2, ease: NUMERA_EASE }}
                  className="flex items-center gap-2.5 sm:gap-3 px-3.5 py-2 rounded-field bg-raised border border-fg/10"
                >
                  <div className="w-8 h-8 rounded-icon bg-sunken border border-fg/10 flex items-center justify-center shrink-0 text-fg-2">
                    <ShoppingBag size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-fg truncate">{c.nome}</p>
                    <p className="text-xs text-fg-3 font-light num">{formatBRL(c.valor)}</p>
                  </div>
                  <div className="relative shrink-0">
                    <select
                      value={c.mes}
                      onChange={(e) => atualizarMes(c.id, parseInt(e.target.value, 10))}
                      aria-label={`Mês da aquisição ${c.nome}`}
                      className="numera-field numera-select num min-h-[44px] pl-3.5 pr-9 text-base text-fg cursor-pointer"
                      style={{ minWidth: 108 }}
                    >
                      {MESES_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-fg-3"
                      aria-hidden="true"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => remover(c.id)}
                    aria-label={`Remover ${c.nome}`}
                    className="min-w-[44px] min-h-[44px] -mr-1.5 flex items-center justify-center rounded-icon text-fg-3 hover:text-negative-fg hover:bg-negative/10 transition-[background-color,color] duration-200 ease-numera cursor-pointer shrink-0"
                  >
                    <X size={15} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {compras.length === 0 && !showForm && (
              <div className="flex flex-col items-center justify-center py-8 rounded-card border border-dashed border-fg/14 text-center">
                <ShoppingBag size={20} className="text-fg-4 mb-2" />
                <p className="text-xs text-fg-3 font-light">Nenhuma compra adicionada</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Formulário de nova compra */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: NUMERA_EASE }}
              className="mb-4 overflow-hidden"
            >
              <div className="glass-2 rounded-card p-4 space-y-3">
                <p className="label-ui text-fg-3">Nova aquisição</p>
                <input
                  type="text"
                  placeholder="Nome da compra (ex: Apartamento em SP)"
                  value={form.nome}
                  onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                  className="numera-field w-full px-3.5 text-base"
                  autoFocus
                />
                <div className="flex gap-2">
                  <div className="numera-field flex-1 flex items-center gap-2 px-3.5">
                    <span className="text-xs text-fg-3 shrink-0">R$</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={form.valorStr}
                      onChange={(e) => setForm((f) => ({ ...f, valorStr: fmtValor(e.target.value) }))}
                      aria-label="Valor da nova aquisição"
                      className="flex-1 min-w-0 min-h-[44px] bg-transparent text-base text-fg num outline-none placeholder:text-fg-4"
                    />
                  </div>
                  <div className="relative shrink-0">
                    <select
                      value={form.mes}
                      onChange={(e) => setForm((f) => ({ ...f, mes: parseInt(e.target.value, 10) }))}
                      aria-label="Mês da nova aquisição"
                      className="numera-field numera-select num min-h-[44px] pl-3.5 pr-9 text-base text-fg cursor-pointer"
                      style={{ minWidth: 120 }}
                    >
                      {MESES_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-fg-3"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 min-h-[44px] rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken text-sm font-normal cursor-pointer transition-[background-color,border-color,color] duration-200 ease-numera"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={adicionarForm}
                    disabled={!formValido}
                    className="flex-1 min-h-[44px] rounded-full bg-accent text-accent-on hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium cursor-pointer transition-[background-color,opacity] duration-200 ease-numera"
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Botão adicionar manualmente */}
        {!showForm && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: NUMERA_EASE }}
            className="mb-5"
          >
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="w-full min-h-[44px] rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center justify-center gap-2 text-sm font-normal cursor-pointer transition-[background-color,border-color,color] duration-200 ease-numera"
            >
              <Plus size={15} />
              Adicionar Manualmente
            </button>
          </motion.div>
        )}

        {/* Sugestões rápidas */}
        {!showForm && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: NUMERA_EASE }}
            className="mb-6"
          >
            <p className="label-ui text-fg-3 mb-2.5">Sugestões rápidas</p>
            <div className="flex flex-wrap gap-2">
              {SUGESTOES.map((s) => {
                const Icon = s.icone;
                return (
                  <button
                    key={s.nome}
                    type="button"
                    onClick={() => adicionar(s)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-medium bg-raised border border-fg/10 text-fg-2 hover:text-fg hover:border-fg/22 cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98]"
                  >
                    <Icon size={13} />
                    {s.nome}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Total */}
        {compras.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.24, ease: NUMERA_EASE }}
            className="mb-6 glass-1 rounded-field px-4 py-3 flex items-center justify-between"
          >
            <span className="text-xs text-fg-2 font-medium num">
              {compras.length} {compras.length === 1 ? 'compra' : 'compras'}
            </span>
            <span className="text-sm font-semibold text-positive-fg num">
              {formatBRL(totalCompras)}
            </span>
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
            onClick={() => onNext({ compras })}
            className="flex-1 min-h-[44px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            {compras.length === 0 ? 'Pular aquisições' : 'Ajustar juros e inflação'}
            <ArrowRight size={15} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
