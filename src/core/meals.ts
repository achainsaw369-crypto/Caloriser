import type { DiaryEntry, Meal, MealPlan } from './types';

export const MAX_MEALS = 10;

export const DEFAULT_MEALS: Meal[] = [
  { id: 'breakfast', title: 'Завтрак' },
  { id: 'lunch', title: 'Обед' },
  { id: 'dinner', title: 'Ужин' },
  { id: 'snack', title: 'Перекус' },
];

/** Названия, которые предлагаются при добавлении нового приёма пищи */
const PRESETS = ['Завтрак', 'Обед', 'Ужин', 'Перекус', 'Второй завтрак', 'Полдник', 'Второй ужин'];

export function defaultPlans(): MealPlan[] {
  return [{ from: '', meals: DEFAULT_MEALS }];
}

/** Список приёмов пищи, действовавший на указанную дату */
export function mealsForDate(plans: MealPlan[], date: string): Meal[] {
  let current = plans[0];
  for (const p of plans) if (p.from <= date && p.from >= current.from) current = p;
  return current.meals;
}

/**
 * Приёмы пищи для показа за день: действовавшие на эту дату плюс удалённые,
 * в которых за этот день уже есть записи (removed) — чтобы записи не пропадали.
 */
export function dayMeals(
  plans: MealPlan[],
  date: string,
  entries: DiaryEntry[],
): { meal: Meal; removed: boolean }[] {
  const active = mealsForDate(plans, date);
  const out = active.map((meal) => ({ meal, removed: false }));
  for (const e of entries) {
    if (out.some((x) => x.meal.id === e.meal)) continue;
    out.push({ meal: findMeal(plans, e.meal) ?? { id: e.meal, title: 'Другое' }, removed: true });
  }
  return out;
}

function findMeal(plans: MealPlan[], id: string): Meal | undefined {
  for (let i = plans.length - 1; i >= 0; i--) {
    const m = plans[i].meals.find((x) => x.id === id);
    if (m) return m;
  }
  return undefined;
}

/** Новый список действует с указанной даты; более ранние дни остаются с прежним */
export function changeMeals(plans: MealPlan[], date: string, meals: Meal[]): MealPlan[] {
  return [...plans.filter((p) => p.from < date), { from: date, meals }];
}

/**
 * Новый приём пищи с первым незанятым названием. Если такой уже был и его удалили,
 * возвращается он же (тот же id), и записи снова попадают в него.
 */
export function nextMeal(plans: MealPlan[], current: Meal[], newId: () => string): Meal {
  const used = new Set(current.map((m) => m.title.toLowerCase()));
  let title = PRESETS.find((t) => !used.has(t.toLowerCase()));
  for (let n = current.length + 1; !title; n++) {
    if (!used.has(`приём пищи ${n}`)) title = `Приём пищи ${n}`;
  }
  const known = [...plans]
    .reverse()
    .flatMap((p) => p.meals)
    .find((m) => m.title === title && !current.some((c) => c.id === m.id));
  return { id: known?.id ?? newId(), title };
}

/** Проверка данных из хранилища или файла импорта */
export function normalizePlans(raw: unknown): MealPlan[] {
  if (!Array.isArray(raw)) return defaultPlans();
  const plans = raw
    .filter((p): p is MealPlan => !!p && typeof p.from === 'string' && Array.isArray(p.meals))
    .map((p) => ({
      from: p.from,
      meals: p.meals.filter((m) => !!m && typeof m.id === 'string' && typeof m.title === 'string'),
    }))
    .filter((p) => p.meals.length > 0)
    .sort((a, b) => a.from.localeCompare(b.from));
  return plans.length ? plans : defaultPlans();
}
