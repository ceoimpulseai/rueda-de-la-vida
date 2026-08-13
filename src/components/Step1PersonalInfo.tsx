import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';

interface Step1PersonalInfoProps {
  profile: UserProfile;
  onNext: (profile: UserProfile) => void;
}

export const Step1PersonalInfo: React.FC<Step1PersonalInfoProps> = ({ profile, onNext }) => {
  const [name, setName] = useState(profile.name || '');
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Cuéntanos cómo te llamas antes de continuar.');
      return;
    }
    if (!age || Number(age) <= 0 || Number(age) > 120) {
      setError('Revisa tu edad, no parece correcta.');
      return;
    }

    setError('');
    onNext({
      name: name.trim(),
      age: Number(age),
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="max-w-md mx-auto py-4 sm:py-6 px-4"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Bienvenido/a a tu Rueda
        </h2>
        <p className="mt-2 text-sm text-ink-soft">
          Antes de empezar, cuéntanos un poco sobre ti.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface rounded-2xl p-6 sm:p-8 border border-border-soft space-y-5">
        {error && (
          <div className="p-3.5 rounded-xl bg-clay-soft text-clay text-xs sm:text-sm font-medium border border-border-soft">
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-ink-soft mb-1.5">
            ¿Cómo te llamas?
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Sofía, Carlos..."
            maxLength={40}
            className="w-full px-4 py-3 bg-surface-soft border border-border-soft rounded-xl text-ink placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="age" className="block text-xs font-semibold uppercase tracking-wider text-ink-soft mb-1.5">
            Tu edad
          </label>
          <input
            type="number"
            id="age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="Ej. 28"
            min={1}
            max={120}
            className="w-full px-4 py-3 bg-surface-soft border border-border-soft rounded-xl text-ink placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-sage/40 focus:border-sage transition-all text-sm"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full mt-2 py-3.5 px-5 bg-sage hover:bg-sage-deep text-white font-medium text-sm rounded-xl transition-all cursor-pointer"
        >
          Continuar
        </button>

        <div className="pt-2 text-center text-xs text-ink-faint">
          <span>Tranquilo/a, tus datos se guardan solo en tu propio navegador.</span>
        </div>
      </form>
    </motion.div>
  );
};
