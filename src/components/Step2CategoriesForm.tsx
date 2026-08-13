import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { CategoryItem, UserProfile } from '../types';

interface Step2CategoriesFormProps {
  profile: UserProfile;
  categories: CategoryItem[];
  onChangeCategories: (newCategories: CategoryItem[]) => void;
  onBack: () => void;
  onNext: () => void;
}

const MAX_CATEGORIES = 8;

export const Step2CategoriesForm: React.FC<Step2CategoriesFormProps> = ({
  profile,
  categories,
  onChangeCategories,
  onBack,
  onNext,
}) => {
  const [warning, setWarning] = useState('');
  const newIdCounter = useRef(0);

  // Show every already-named category plus at least one empty slot to fill in.
  const [visibleCount, setVisibleCount] = useState(() => {
    const lastFilledIndex = categories.reduce(
      (max, c, i) => (c.name.trim() ? i : max),
      -1
    );
    return Math.min(MAX_CATEGORIES, Math.max(1, lastFilledIndex + 1));
  });

  const makeBlankCategory = (): CategoryItem => ({
    id: `cat-new-${Date.now()}-${newIdCounter.current++}`,
    name: '',
    score: 5,
  });

  const handleNameChange = (index: number, newName: string) => {
    const updated = [...categories];
    updated[index] = { ...updated[index], name: newName };
    onChangeCategories(updated);
    if (warning) setWarning('');
  };

  const handleScoreChange = (index: number, newScore: number) => {
    const updated = [...categories];
    updated[index] = { ...updated[index], score: newScore };
    onChangeCategories(updated);
  };

  const handleAddCategory = () => {
    setVisibleCount((count) => Math.min(MAX_CATEGORIES, count + 1));
  };

  const handleRemoveCategory = (index: number) => {
    const updated = categories.filter((_, i) => i !== index);
    while (updated.length < MAX_CATEGORIES) {
      updated.push(makeBlankCategory());
    }
    onChangeCategories(updated);
    setVisibleCount((count) => Math.max(1, count - 1));
  };

  const handleClearAll = () => {
    const updated = categories.map(() => makeBlankCategory());
    onChangeCategories(updated);
    setVisibleCount(1);
  };

  const handleProceed = () => {
    const activeCount = categories.filter((c) => c.name.trim().length > 0).length;
    if (activeCount === 0) {
      setWarning('Agrega al menos un área de tu vida para poder ver tu rueda.');
      return;
    }
    setWarning('');
    onNext();
  };

  const visibleCategories = categories.slice(0, visibleCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto py-4 sm:py-6 px-4"
    >
      {/* Top Banner Header */}
      <div className="bg-surface border border-border-soft rounded-2xl p-5 sm:p-6 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-ink">
            Las áreas de tu vida
          </h2>
          <p className="text-xs sm:text-sm text-ink-soft mt-1">
            Agrega lo que más importa en tu día a día y califica, del <strong>1 al 10</strong>, qué tan satisfecho/a te sientes con cada aspecto.
          </p>
        </div>
      </div>

      {warning && (
        <div className="mb-6 p-4 rounded-xl bg-clay-soft border border-border-soft text-clay text-xs sm:text-sm">
          <span>{warning}</span>
        </div>
      )}

      {/* Category Input Cards */}
      <div className="space-y-4 mb-4">
        {visibleCategories.map((category, index) => {
          const isNamed = category.name.trim().length > 0;
          return (
            <div
              key={category.id}
              className={`bg-surface border rounded-2xl p-4 sm:p-5 transition-all ${
                isNamed
                  ? 'border-sage'
                  : 'border-border-soft hover:border-stone'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-7 h-7 rounded-lg bg-sage-soft text-sage-deep font-bold text-xs flex items-center justify-center shrink-0 border border-border-soft">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={category.name}
                    onChange={(e) => handleNameChange(index, e.target.value)}
                    placeholder="Ej. Salud, Familia, Trabajo..."
                    maxLength={35}
                    className="w-full bg-surface-soft border border-border-soft rounded-xl px-3.5 py-2 text-sm text-ink placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage font-medium transition-all"
                  />
                </div>

                <button
                  onClick={() => handleRemoveCategory(index)}
                  className="self-end sm:self-auto text-ink-faint hover:text-clay px-2.5 py-1.5 rounded-lg hover:bg-clay-soft transition-colors text-xs font-medium"
                >
                  Quitar
                </button>
              </div>

              {/* Rating Scale (1 to 10) */}
              <div className="mt-3 pt-3 border-t border-border-soft">
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="text-ink-faint">
                    ¿Qué tan satisfecho/a te sientes?
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sage-soft text-sage-deep">
                    {category.score} / 10
                  </span>
                </div>

                {/* Score Number Pills for Fast Mobile Touch */}
                <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((val) => {
                    const isSelected = category.score === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleScoreChange(index, val)}
                        className={`h-9 sm:h-10 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-sage text-white scale-105 z-10'
                            : 'bg-surface-soft text-ink-soft hover:bg-stone-soft'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Category */}
      {visibleCount < MAX_CATEGORIES && (
        <button
          type="button"
          onClick={handleAddCategory}
          className="w-full mb-8 px-4 py-3 border border-dashed border-border-soft hover:border-sage rounded-xl text-sm font-medium text-ink-soft hover:text-sage-deep transition-all cursor-pointer"
        >
          + Agregar otra área ({visibleCount} de {MAX_CATEGORIES})
        </button>
      )}
      {visibleCount >= MAX_CATEGORIES && <div className="mb-8" />}

      {/* Bottom Actions Bar */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border-soft">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-4 py-3 bg-surface-soft hover:bg-stone-soft text-ink text-sm font-medium rounded-xl transition-all cursor-pointer"
          >
            Atrás
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="px-3 py-3 text-ink-faint hover:text-ink-soft text-xs font-medium transition-colors"
          >
            Empezar de nuevo
          </button>
        </div>

        <button
          type="button"
          onClick={handleProceed}
          className="w-full sm:w-auto px-6 py-3.5 bg-sage hover:bg-sage-deep text-white font-semibold text-sm rounded-xl transition-all cursor-pointer"
        >
          Ver mi Rueda
        </button>
      </div>
    </motion.div>
  );
};
