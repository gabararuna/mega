import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { NumeraMark } from '../BrandMarks';
import { NUMERA_EASE } from '../../constants/motion';

export default function Welcome({ onStart }) {
  return (
    <section className="relative flex-1 flex items-center justify-center px-6 py-16 bg-canvas overflow-hidden">
      {/* Subtle architectural coordinate grid */}
      <div
        className="absolute inset-0 pointer-events-none hero-grid-bg"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 60% at 50% 48%, rgb(255 255 255 / 0.9) 10%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 72% 60% at 50% 48%, rgb(255 255 255 / 0.9) 10%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: NUMERA_EASE }}
          className="mb-6 flex justify-center"
        >
          <NumeraMark size={52} animated interactive className="text-fg" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.06, ease: NUMERA_EASE }}
          className="label-ui text-fg-3 mb-3"
        >
          Planejamento Patrimonial
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.56, delay: 0.12, ease: NUMERA_EASE }}
          className="wordmark text-fg mb-4"
          style={{ fontSize: 'clamp(3.25rem, 9vw, 5.25rem)' }}
        >
          Mega
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.2, ease: NUMERA_EASE }}
          className="text-base font-light text-fg-2 leading-relaxed max-w-md mx-auto mb-10"
        >
          Simule a evolução do seu patrimônio. Veja como proteger seu
          prêmio da inflação e dos impostos com visão mensal.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.28, ease: NUMERA_EASE }}
          className="flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={onStart}
            className="min-h-[48px] px-8 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2.5 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            Iniciar
            <ArrowRight size={16} />
          </button>

          <a
            href="https://gruponumera.com"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-xs font-medium text-fg-3 hover:text-fg transition-[color] duration-200 ease-numera"
          >
            Desenvolvido por Numera
          </a>
        </motion.div>
      </div>
    </section>
  );
}
