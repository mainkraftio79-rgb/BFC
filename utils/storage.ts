import { LevelData } from '../types';

const STORAGE_KEY = 'bfc_online_levels';

// Seed some initial levels if empty
const SEED_LEVELS: LevelData[] = [
  {
    id: 'demo-1',
    name: 'The Drop',
    author: 'Gemini',
    date: 1715420000000,
    objects: [
      { type: 'Bottle', x: 500, y: 500, angle: 0, scaleX: 1, scaleY: 1, opacity: 0.6, restitution: 0, isStatic: true },
      { type: 'Ball', x: 500, y: 200, angle: 0, scaleX: 1, scaleY: 1, opacity: 1, restitution: 0, isStatic: true },
      { type: 'Line', x: 600, y: 350, angle: 0.5, scaleX: 1, scaleY: 1, opacity: 1, restitution: 0.2, isStatic: true }
    ]
  }
];

export const getLevels = (): LevelData[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_LEVELS));
      return SEED_LEVELS;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
        // Recover from corruption
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_LEVELS));
        return SEED_LEVELS;
    }
    return parsed;
  } catch (e) {
    console.error("Storage error:", e);
    return SEED_LEVELS;
  }
};

export const saveLevel = (level: LevelData) => {
  try {
    const levels = getLevels();
    levels.unshift(level); // Add to top
    localStorage.setItem(STORAGE_KEY, JSON.stringify(levels));
  } catch (e) {
    console.error("Failed to save level:", e);
    alert("Failed to save locally. Storage may be full or disabled.");
  }
};

export const deleteLevel = (id: string) => {
  try {
      const levels = getLevels().filter(l => l.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(levels));
  } catch (e) {
      console.error("Failed to delete level:", e);
  }
};