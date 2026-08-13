import { WheelData, SavedWheelRecord, UserProfile, CategoryItem } from '../types';

const CURRENT_WHEEL_KEY = 'rueda_de_la_vida_current_v1';
const HISTORY_KEY = 'rueda_de_la_vida_history_v1';

export const DEFAULT_CATEGORIES: CategoryItem[] = Array.from({ length: 8 }, (_, i) => ({
  id: `cat-${i + 1}`,
  name: '',
  score: 5,
}));

export const loadCurrentWheel = (): WheelData => {
  try {
    const data = localStorage.getItem(CURRENT_WHEEL_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      // Ensure we always have 8 category slots
      const categories = Array.from({ length: 8 }, (_, i) => {
        const existing = parsed.categories?.[i];
        return {
          id: existing?.id || `cat-${i + 1}`,
          name: existing?.name || '',
          score: typeof existing?.score === 'number' ? existing.score : 5,
        };
      });

      return {
        profile: {
          name: parsed.profile?.name || '',
          age: parsed.profile?.age || '',
        },
        categories,
        completedAt: parsed.completedAt,
      };
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }

  return {
    profile: { name: '', age: '' },
    categories: DEFAULT_CATEGORIES,
  };
};

export const saveCurrentWheel = (data: WheelData): void => {
  try {
    localStorage.setItem(CURRENT_WHEEL_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const clearCurrentWheel = (): void => {
  try {
    localStorage.removeItem(CURRENT_WHEEL_KEY);
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

export const loadHistory = (): SavedWheelRecord[] => {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading history from localStorage:', error);
    return [];
  }
};

export const saveToHistory = (wheel: WheelData): SavedWheelRecord => {
  const history = loadHistory();
  const record: SavedWheelRecord = {
    ...wheel,
    id: `wheel-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const updatedHistory = [record, ...history];
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error saving history to localStorage:', error);
  }
  return record;
};

export const deleteHistoryRecord = (id: string): SavedWheelRecord[] => {
  const history = loadHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error deleting history record:', error);
  }
  return history;
};
