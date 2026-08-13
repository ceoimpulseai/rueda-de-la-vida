export interface CategoryItem {
  id: string;
  name: string;
  score: number; // 1 to 10
}

export interface UserProfile {
  name: string;
  age: string | number;
}

export interface WheelData {
  profile: UserProfile;
  categories: CategoryItem[];
  completedAt?: string;
}

export interface SavedWheelRecord extends WheelData {
  id: string;
  createdAt: string;
}
