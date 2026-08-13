import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { WheelData, UserProfile, CategoryItem, SavedWheelRecord } from './types';
import {
  loadCurrentWheel,
  saveCurrentWheel,
  loadHistory,
  saveToHistory,
  deleteHistoryRecord,
  DEFAULT_CATEGORIES,
} from './utils/storage';
import { Header } from './components/Header';
import { Step1PersonalInfo } from './components/Step1PersonalInfo';
import { Step2CategoriesForm } from './components/Step2CategoriesForm';
import { Step3RadarResult } from './components/Step3RadarResult';
import { HistoryModal } from './components/HistoryModal';

export default function App() {
  const [wheelData, setWheelData] = useState<WheelData>(() => {
    const loaded = loadCurrentWheel();
    // A completedAt means this was a finished evaluation (or a history
    // record opened for viewing) from a previous visit: re-entering the
    // app starts a fresh one, keeping only the known profile.
    if (loaded.completedAt) {
      return {
        profile: loaded.profile,
        categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
      };
    }
    return loaded;
  });
  const [history, setHistory] = useState<SavedWheelRecord[]>(() => loadHistory());
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSavedInHistory, setIsSavedInHistory] = useState(false);

  // Always land on Step 1 when (re)entering the app; Step1PersonalInfo
  // pre-fills from the saved profile via the `profile` prop.
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Sync to localStorage whenever wheelData changes
  useEffect(() => {
    saveCurrentWheel(wheelData);
  }, [wheelData]);

  // Step 1 -> Step 2
  const handleProfileNext = (profile: UserProfile) => {
    setWheelData((prev) => ({ ...prev, profile }));
    setCurrentStep(2);
  };

  // Categories change handler
  const handleCategoriesChange = (categories: CategoryItem[]) => {
    setWheelData((prev) => ({
      ...prev,
      categories,
    }));
    setIsSavedInHistory(false);
  };

  // Step 2 -> Step 3
  const handleCategoriesNext = () => {
    const updated = {
      ...wheelData,
      completedAt: new Date().toISOString(),
    };
    setWheelData(updated);
    setCurrentStep(3);
  };

  // Save to history snapshot
  const handleSaveToHistory = () => {
    const record = saveToHistory(wheelData);
    setHistory(loadHistory());
    setIsSavedInHistory(true);
  };

  // Select record from history
  const handleSelectHistoryRecord = (record: SavedWheelRecord) => {
    setWheelData({
      profile: record.profile,
      categories: record.categories,
      completedAt: record.createdAt,
    });
    setIsSavedInHistory(true);
    setCurrentStep(3);
  };

  // Delete record from history
  const handleDeleteHistoryRecord = (id: string) => {
    const updated = deleteHistoryRecord(id);
    setHistory(updated);
  };

  const hasProfileData = Boolean(wheelData.profile.name && wheelData.profile.age);
  const hasCategoriesData = wheelData.categories.some((c) => c.name.trim().length > 0);

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col font-sans antialiased selection:bg-sage-soft selection:text-ink">
      {/* Top Bar Navigation */}
      <Header
        currentStep={currentStep}
        onGoToStep={(step) => setCurrentStep(step)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        hasProfileData={hasProfileData}
        hasCategoriesData={hasCategoriesData}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-3 sm:py-6">
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <Step1PersonalInfo
              key="step1"
              profile={wheelData.profile}
              onNext={handleProfileNext}
            />
          )}

          {currentStep === 2 && (
            <Step2CategoriesForm
              key="step2"
              profile={wheelData.profile}
              categories={wheelData.categories}
              onChangeCategories={handleCategoriesChange}
              onBack={() => setCurrentStep(1)}
              onNext={handleCategoriesNext}
            />
          )}

          {currentStep === 3 && (
            <Step3RadarResult
              key="step3"
              wheelData={wheelData}
              onEdit={() => setCurrentStep(2)}
              onSaveToHistory={handleSaveToHistory}
              isSavedInHistory={isSavedInHistory}
            />
          )}
        </AnimatePresence>
      </main>

      {/* History Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectRecord={handleSelectHistoryRecord}
        onDeleteRecord={handleDeleteHistoryRecord}
      />
    </div>
  );
}
