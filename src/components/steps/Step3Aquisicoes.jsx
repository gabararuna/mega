import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Plus, X,
  Home, Car, Plane, Anchor, Star, ShoppingBag, Download,
} from 'lucide-react';
import { formatBRL } from '../../utils/calculations';

// ─── Compras baseadas na planilha original (mapeadas com nomes) ───────────────
// Valores fiéis ao ano 1 da planilha (total ≈ R$1.394.043)
let _id = 100;
const COMPRAS_PLANILHA_BASE = [
  { nome: 'Imóvel Confortável',         valor: 600_000, mes: 1  },
  { nome: 'Imóvel Confortável',         valor: 800_000, mes: 60  },
  { nome: 'Imóvel de Luxo',         valor: 1_200_000, mes: 120  },
  { nome: 'Imóvel de Luxo',         valor: 1_400_000, mes: 180  },
  { nome: 'Imóvel de Luxo',         valor: 1_800_000, mes: 240  },
  
  { nome: 'Carro de Luxo',            valor: 400_000, mes: 1  },
  { nome: 'Carro de Luxo',            valor: 500_000, mes: 36  },
  { nome: 'Carro de Luxo',            valor: 600_000, mes: 72  },
  { nome: 'Carro de Luxo',            valor: 700_000, mes: 108  },
  { nome: 'Carro de Luxo',            valor: 800_000, mes: 144  },
  { nome: 'Carro de Luxo',            valor: 900_000, mes: 180  },
  { nome: 'Carro de Luxo',            valor: 1_000_000, mes: 216  },
  
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 18  },
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 54  },
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 90  },
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 126  },
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 162  },
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 198  },
  { nome: 'Moto de Luxo',            valor: 100_000, mes: 234  },
  
  { nome: 'Mobília',    valor:  80_000, mes: 2  },
  { nome: 'Mobília',    valor:  100_000, mes: 62  },
  { nome: 'Mobília',    valor:  120_000, mes: 122  },
  { nome: 'Mobília',    valor:  140_000, mes: 182  },
  { nome: 'Mobília',    valor:  180_000, mes: 242  },
  
  { nome: 'Reforma',      valor:  80_000, mes: 3  },
  { nome: 'Reforma',      valor:  80_000, mes: 63  },
  { nome: 'Reforma',      valor:  80_000, mes: 123  },
  { nome: 'Reforma',      valor:  80_000, mes: 183  },
  { nome: 'Reforma',      valor:  80_000, mes: 243  },

  { nome: 'Eletrônicos',    valor:  50_000, mes: 2  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 12  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 24  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 36  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 48  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 60  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 72  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 84  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 96  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 108  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 120  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 132  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 144  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 156  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 168  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 180  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 192  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 204  },
  { nome: 'Eletrônicos',    valor:  20_000, mes: 216  },
  { nome: 'Eletrônicos',    valor:  50_000, mes: 228  },
  
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 1  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 2  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 3  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 9  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 15  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 21  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 27  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 33  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 39  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 45  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 51  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 57  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 63  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 69  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 75  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 81  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 87  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 93  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 99  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 105  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 111  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 117  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 123  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 129  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 135  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 141  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 147  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 153  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 159  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 165  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 171  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 177  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 183  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 189  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 195  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 201  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 207  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 213  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 219  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 225  },
  { nome: 'Viagem Internacional',     valor: 50_000, mes: 231  },
  { nome: 'Viagem Internacional',     valor: 30_000, mes: 237  },

];

// Sugestões rápidas (ícones)
const SUGESTOES = [
  { nome: 'Casa Básica', icone: Home,      valor: 300_000, mes: 1 },
  { nome: 'Casa Confortável', icone: Home,      valor: 600_000, mes: 1 },
  { nome: 'Casa de Luxo', icone: Home,      valor: 1_000_000, mes: 1 },
  { nome: 'Carro Usado Básico',      icone: Car,       valor: 40_000, mes: 1 },
  { nome: 'Carro Usado Confortável',      icone: Car,       valor: 80_000, mes: 1 },
  { nome: 'Carro Usado de Luxo',      icone: Car,       valor: 150_000, mes: 1 },
  { nome: 'Carro Novo Básico',      icone: Car,       valor: 120_000, mes: 1 },
  { nome: 'Carro Novo Confortável',      icone: Car,       valor: 200_000, mes: 1 },
  { nome: 'Carro Novo de Luxo',      icone: Car,       valor: 400_000, mes: 1 },
  { nome: 'Viagem Nacional',             icone: Plane,     valor:  10_000, mes: 1 },
  { nome: 'Viagem Internacional',             icone: Plane,     valor:  40_000, mes: 1 },
  { nome: 'Viagem de Luxo',             icone: Plane,     valor:  100_000, mes: 1 },
];

const MESES_OPTIONS = [
  ...Array.from({ length: 720 }, (_, i) => ({ label: `Mês ${i + 1}`, value: i + 1 })),
];

function parseValor(str) {
  const d = String(str).replace(/\D/g, '');
  return d ? parseInt(d, 10) : 0;
}
function fmtValor(raw) {
  const d = String(raw).replace(/\D/g, '');
  if (!d) return '';
  return parseInt(d, 10).toLocaleString('pt-BR');
}
function mkId() { return ++_id; }

export default function Step3Aquisicoes({ data, onNext, onBack }) {
  const [compras, setCompras] = useState(() => {
    const d = data.compras || [];
    if (d.length > 0) return d.map(c => ({ ...c, id: c.id ?? mkId() }));
    return COMPRAS_PLANILHA_BASE.map(c => ({ ...c, id: mkId() }));
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: '', valorStr: '', mes: 3 });

  const valorForm = parseValor(form.valorStr);
  const formValido = form.nome.trim().length > 0 && valorForm >= 1_000;

  const adicionar = (item) => {
    setCompras(prev => [...prev, { ...item, id: mkId() }]);
  };

  const adicionarForm = () => {
    if (!formValido) return;
    adicionar({ nome: form.nome.trim(), valor: valorForm, mes: form.mes });
    setForm({ nome: '', valorStr: '', mes: 3 });
    setShowForm(false);
  };

  const remover = (id) => setCompras(prev => prev.filter(c => c.id !== id));
  const atualizarMes = (id, novoMes) => setCompras(prev => prev.map(c => c.id === id ? { ...c, mes: novoMes } : c));

  const carregarPlanilha = () => {
    setCompras(COMPRAS_PLANILHA_BASE.map(c => ({ ...c, id: mkId() })));
    setShowForm(false);
  };

  const totalCompras = compras.reduce((s, c) => s + c.valor, 0);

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
            Passo 3 de 5
          </p>
          <h2 className="text-2xl md:text-3xl font-light text-white mb-2 leading-tight">
            O que você quer <span className="shimmer-teal font-medium">comprar</span>?
          </h2>
          <p className="text-sm font-light text-white/35 leading-relaxed">
            Adicione grandes aquisições planejadas. Cada compra é descontada
            da reserva no mês indicado. Você pode usar o exemplo da planilha
            base ou montar a sua lista do zero.
          </p>
        </motion.div>

        {/* Lista de compras adicionadas */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mb-4"
        >
          <div
            className="space-y-1.5 pr-1"
            style={{ maxHeight: '320px', overflowY: 'auto' }}
          >
          <AnimatePresence>
            {compras.map(c => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(0,191,165,0.1)', border: '1px solid rgba(0,191,165,0.18)' }}
                >
                  <ShoppingBag size={12} style={{ color: '#00BFA5' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white/70 truncate">{c.nome}</p>
                  <p className="text-xs text-white/25 font-light">{formatBRL(c.valor)}</p>
                </div>
                <select
                  value={c.mes}
                  onChange={e => atualizarMes(c.id, parseInt(e.target.value))}
                  className="glass-input text-xs text-white/50 cursor-pointer rounded-lg px-2 py-1 shrink-0"
                  style={{ minWidth: 80 }}
                >
                  {MESES_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value} style={{ background: '#111', color: 'white' }}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => remover(c.id)}
                  className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors shrink-0"
                >
                  <X size={12} style={{ color: 'rgba(255,255,255,0.2)' }} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {compras.length === 0 && !showForm && (
            <div
              className="flex flex-col items-center justify-center py-6 rounded-xl text-center"
              style={{ border: '1px dashed rgba(255,255,255,0.07)' }}
            >
              <ShoppingBag size={20} style={{ color: 'rgba(255,255,255,0.1)' }} className="mb-2" />
              <p className="text-xs text-white/20 font-light">Nenhuma compra adicionada</p>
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
              className="mb-4 overflow-hidden"
            >
              <div
                className="p-4 rounded-2xl space-y-3"
                style={{ background: 'rgba(0,191,165,0.04)', border: '1px solid rgba(0,191,165,0.14)' }}
              >
                <p className="text-xs font-medium text-white/35 tracking-wider uppercase">Nova aquisição</p>
                <input
                  type="text"
                  placeholder="Nome da compra (ex: Apartamento em SP)"
                  value={form.nome}
                  onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                  className="glass-input w-full px-4 py-2.5 text-sm"
                  autoFocus
                />
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center gap-2 glass-input px-3 py-2.5 rounded-xl">
                    <span className="text-xs text-white/25 shrink-0">R$</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={form.valorStr}
                      onChange={e => setForm(f => ({ ...f, valorStr: fmtValor(e.target.value) }))}
                      className="flex-1 bg-transparent text-sm text-white outline-none placeholder-white/15"
                    />
                  </div>
                  <select
                    value={form.mes}
                    onChange={e => setForm(f => ({ ...f, mes: parseInt(e.target.value) }))}
                    className="glass-input px-3 py-2.5 rounded-xl text-sm text-white/60 cursor-pointer"
                    style={{ minWidth: 110 }}
                  >
                    {MESES_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value} style={{ background: '#111', color: 'white' }}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowForm(false)} className="glass-btn flex-1 text-sm font-light py-2">Cancelar</button>
                  <button onClick={adicionarForm} disabled={!formValido} className="glass-btn glass-btn-primary flex-1 text-sm font-medium py-2">Adicionar</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Botões de ação */}
        {!showForm && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mb-4"
          >
            <button
              onClick={() => setShowForm(true)}
              className="glass-btn w-full flex items-center justify-center gap-2 text-sm font-light py-2.5"
            >
              <Plus size={14} />
              Adicionar Manualmente
            </button>
          </motion.div>
        )}

        {/* Sugestões rápidas */}
        {!showForm && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mb-6"
          >
            <p className="text-xs text-white/20 mb-2 font-light">Sugestões rápidas</p>
            <div className="flex flex-wrap gap-2">
              {SUGESTOES.map(s => (
                <button
                  key={s.nome}
                  onClick={() => adicionar(s)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-light transition-all duration-300"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    color: 'rgba(255,255,255,0.35)',
                  }}
                >
                  <s.icone size={11} />
                  {s.nome}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Total */}
        {compras.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 flex items-center justify-between px-4 py-2.5 rounded-xl"
            style={{ background: 'rgba(0,191,165,0.05)', border: '1px solid rgba(0,191,165,0.12)' }}
          >
            <span className="text-xs text-white/30 font-light">
              {compras.length} {compras.length === 1 ? 'compra' : 'compras'}
            </span>
            <span className="text-sm font-semibold" style={{ color: '#00BFA5' }}>{formatBRL(totalCompras)}</span>
          </motion.div>
        )}

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="flex gap-3"
        >
          <button onClick={onBack} className="glass-btn flex items-center gap-2 text-sm font-light">
            <ArrowLeft size={15} />
            Voltar
          </button>
          <button
            onClick={() => onNext({ compras })}
            className="glass-btn glass-btn-primary flex-1 flex items-center justify-center gap-2 text-sm font-medium"
          >
            {compras.length === 0 ? 'Pular' : 'Próximo'}
            <ArrowRight size={15} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
