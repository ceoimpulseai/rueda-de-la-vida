import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SavedWheelRecord } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: SavedWheelRecord[];
  onSelectRecord: (record: SavedWheelRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onSelectRecord,
  onDeleteRecord,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-surface border border-border-soft text-ink rounded-3xl w-full max-w-lg overflow-hidden shadow-xl flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-border-soft flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-ink">Tu Historial</h3>
              <p className="text-xs text-ink-faint">
                {history.length} rueda{history.length !== 1 ? 's' : ''} guardada{history.length !== 1 ? 's' : ''} en tu navegador
              </p>
            </div>

            <button
              onClick={onClose}
              className="px-3 py-1.5 text-ink-soft hover:text-ink hover:bg-surface-soft rounded-lg transition-colors text-xs font-medium"
            >
              Cerrar
            </button>
          </div>

          {/* List of saved wheels */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-3 flex-1">
            {history.length === 0 ? (
              <div className="text-center py-12 text-ink-faint space-y-2">
                <p className="text-sm">Todavía no has guardado ninguna rueda.</p>
                <p className="text-xs">
                  Completa tu primera rueda y guárdala para ver cómo cambias con el tiempo.
                </p>
              </div>
            ) : (
              history.map((item) => {
                const dateFormatted = new Date(item.createdAt).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                const activeCats = item.categories.filter((c) => c.name.trim().length > 0);
                const avg = activeCats.length > 0
                  ? (activeCats.reduce((acc, c) => acc + c.score, 0) / activeCats.length).toFixed(1)
                  : '0';

                return (
                  <div
                    key={item.id}
                    className="bg-surface-soft border border-border-soft hover:border-sage rounded-2xl p-4 transition-all flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-ink">{item.profile.name}</span>
                        <span className="text-xs text-ink-faint">({item.profile.age} años)</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-ink-faint">
                        <span>{dateFormatted}</span>
                        <span>·</span>
                        <span className="text-sage-deep font-medium">Tu equilibrio: {avg}/10</span>
                      </div>

                      <div className="text-[11px] text-ink-faint truncate max-w-[280px]">
                        {activeCats.map((c) => c.name).join(', ')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onSelectRecord(item);
                          onClose();
                        }}
                        className="px-3 py-2 bg-sage-soft hover:bg-sage hover:text-white text-sage-deep rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Ver
                      </button>

                      <button
                        onClick={() => onDeleteRecord(item.id)}
                        className="px-3 py-2 text-ink-faint hover:text-clay hover:bg-clay-soft rounded-xl text-xs font-medium transition-colors cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border-soft text-center">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-surface-soft hover:bg-stone-soft text-ink text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
