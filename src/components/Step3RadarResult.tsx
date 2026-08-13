import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { toPng } from 'html-to-image';
import confetti from 'canvas-confetti';
import { WheelData } from '../types';

// Always-visible numeric badge rendered at each radar vertex (independent of
// the hover/tap Tooltip, which still shows the full "name + score" detail).
const renderScoreLabel = (props: any) => {
  const { x, y, value, index } = props;
  if (x == null || y == null) return null;
  const labelY = y - 12;
  return (
    <g key={`radar-score-${index}`}>
      <circle cx={x} cy={labelY} r={9} fill="#ffffff" stroke="#8fa888" strokeWidth={1} />
      <text
        x={x}
        y={labelY}
        dy={3}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        fill="#6f8a68"
      >
        {value}
      </text>
    </g>
  );
};

interface Step3RadarResultProps {
  wheelData: WheelData;
  onEdit: () => void;
  onSaveToHistory: () => void;
  isSavedInHistory: boolean;
}

export const Step3RadarResult: React.FC<Step3RadarResultProps> = ({
  wheelData,
  onEdit,
  onSaveToHistory,
  isSavedInHistory,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Trigger celebration confetti on mount, in calm muted tones
  useEffect(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#8fa888', '#cdbfa5', '#bc8368', '#6f8a68'],
      });
    } catch (e) {
      // Ignore if confetti fails
    }
  }, []);

  // Filter only active categories (non-empty names)
  const activeCategories = wheelData.categories.filter((c) => c.name.trim().length > 0);

  // Transform for Recharts
  const chartData = activeCategories.map((cat) => ({
    category: cat.name.length > 18 ? cat.name.slice(0, 16) + '...' : cat.name,
    fullName: cat.name,
    score: cat.score,
    fullMark: 10,
  }));

  // Statistics
  const totalScores = activeCategories.reduce((acc, curr) => acc + curr.score, 0);
  const averageScore = activeCategories.length > 0
    ? (totalScores / activeCategories.length).toFixed(1)
    : '0';

  const sorted = [...activeCategories].sort((a, b) => b.score - a.score);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];

  const handleExportImage = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    setExportSuccess(false);

    try {
      // Small delay to ensure rendering is complete
      await new Promise((res) => setTimeout(res, 200));

      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        backgroundColor: '#ffffff', // Light theme background for exported card
        pixelRatio: 2, // High resolution image
      });

      const link = document.createElement('a');
      const safeName = (wheelData.profile.name || 'mi-rueda').toLowerCase().replace(/\s+/g, '-');
      link.download = `rueda-de-la-vida-${safeName}.png`;
      link.href = dataUrl;
      link.click();

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Error exporting image:', error);
      alert('Algo salió mal al generar la imagen. Intenta de nuevo en un momento.');
    } finally {
      setIsExporting(false);
    }
  };

  const currentDateStr = new Date().toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto py-4 sm:py-6 px-4"
    >
      {/* Main Printable / Exportable Card */}
      <div className="bg-surface text-ink rounded-3xl p-6 sm:p-8 border border-border-soft space-y-6 overflow-hidden">
        {/* Header inside the card, with actions below the text */}
        <div className="flex flex-col gap-4 border-b border-border-soft pb-6">
          <div>
            <div className="flex items-center gap-2 text-sage-deep text-xs font-semibold uppercase tracking-wider mb-1">
              <span>Rueda de la Vida</span>
              <span>·</span>
              <span>{currentDateStr}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
              {wheelData.profile.name}
              <span className="text-ink-faint text-lg font-normal">
                {' '}({wheelData.profile.age} años)
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onEdit}
              className="px-3.5 py-2 bg-surface-soft hover:bg-stone-soft text-ink text-xs sm:text-sm font-medium rounded-xl transition-all cursor-pointer"
            >
              Editar mis respuestas
            </button>

            {!isSavedInHistory ? (
              <button
                onClick={onSaveToHistory}
                className="px-3.5 py-2 bg-sage-soft hover:bg-sage hover:text-white text-sage-deep text-xs sm:text-sm font-medium rounded-xl transition-all cursor-pointer"
              >
                Guardar en mi Historial
              </button>
            ) : (
              <span className="px-3.5 py-2 bg-sage-soft text-sage-deep text-xs font-medium rounded-xl">
                Guardado en tu Historial
              </span>
            )}

            <button
              onClick={handleExportImage}
              disabled={isExporting}
              className="px-5 py-2.5 bg-sage hover:bg-sage-deep text-white font-semibold text-xs sm:text-sm rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              {isExporting ? (
                <span>Preparando tu imagen...</span>
              ) : exportSuccess ? (
                <span>Imagen descargada</span>
              ) : (
                <span>Descargar mi Resultado</span>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Radar Chart Container — this is the only part included in the downloaded image */}
        <div
          ref={cardRef}
          id="rueda-result-card"
          className="bg-surface-soft rounded-2xl p-4 sm:p-6 border border-border-soft"
        >
          <div className="w-full h-[320px] sm:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                <PolarGrid stroke="#e5ded2" strokeDasharray="3 3" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fill: '#6b6559', fontSize: 12, fontWeight: 500 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 10]}
                  tick={{ fill: '#9c9587', fontSize: 10 }}
                  stroke="#e5ded2"
                />
                <Radar
                  name="Puntaje"
                  dataKey="score"
                  stroke="#6f8a68"
                  fill="#8fa888"
                  fillOpacity={0.4}
                  dot={{ r: 4, fill: '#6f8a68', strokeWidth: 2, stroke: '#ffffff' }}
                  label={renderScoreLabel}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-surface text-ink p-3 rounded-xl border border-border-soft shadow-sm text-xs space-y-1">
                          <p className="font-semibold text-sage-deep">{data.fullName}</p>
                          <p className="text-ink-soft">
                            Satisfacción: <span className="font-bold text-ink">{data.score}</span> / 10
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
