// Платформенно-независимые модели данных. Этот слой без React/DOM —
// его можно переиспользовать в нативном приложении (React Native / Expo).

export interface Meal {
  id: string;
  title: string;
}

/** Набор приёмов пищи, действующий с даты from (пустая строка — «с самого начала») */
export interface MealPlan {
  from: string;
  meals: Meal[];
}

/** Пищевая ценность. Для продуктов — на 100 г. */
export interface Nutrients {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export type FoodSource = 'builtin' | 'openfoodfacts' | 'custom' | 'recipe';

export interface Food {
  id: string;
  name: string;
  brand?: string;
  source: FoodSource;
  per100g: Nutrients;
  /** Вес одной порции/упаковки, если известен */
  servingGrams?: number;
  barcode?: string;
  /** Раздел справочника */
  category?: string;
}

export interface RecipeIngredient {
  id: string;
  /** Снимок продукта на момент добавления */
  food: Food;
  grams: number;
}

/** Своё блюдо (рецепт) */
export interface Recipe {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
  servings: number;
  /** Вес готового блюда (после варки/жарки). Если не задан — сумма ингредиентов. */
  cookedWeight?: number;
  createdAt: number;
  updatedAt: number;
}

export interface DiaryEntry {
  id: string;
  /** Локальная дата YYYY-MM-DD */
  date: string;
  /** id приёма пищи */
  meal: string;
  /** Снимок продукта — правка рецепта не меняет прошлые записи */
  food: Food;
  grams: number;
  createdAt: number;
}

export interface Settings {
  goals: Nutrients;
  /** История настройки приёмов пищи, по возрастанию даты */
  mealPlans: MealPlan[];
  /** Искать только среди своих продуктов и блюд, без справочника и интернета */
  onlyMyFoods: boolean;
}

export interface AppData {
  version: 1;
  entries: DiaryEntry[];
  customFoods: Food[];
  recipes: Recipe[];
  settings: Settings;
}
