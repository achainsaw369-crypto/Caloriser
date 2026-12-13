import { useState } from 'react';
import type { Meal } from '../core/types';
import { MAX_MEALS, mealsForDate, nextMeal } from '../core/meals';
import { uid } from '../core/store';
import { today } from '../core/dates';
import { store, useAppData } from '../state';

export function MealsSettings() {
  const { mealPlans } = useAppData().settings;
  const meals = mealsForDate(mealPlans, today());
  const save = (next: Meal[]) => store.setMeals(today(), next);

  const move = (i: number, to: number) => {
    const next = [...meals];
    next.splice(to, 0, ...next.splice(i, 1));
    save(next);
  };

  return (
    <section className="card">
      <h3>Приёмы пищи</h3>
      <ul className="meal-settings">
        {meals.map((m, i) => (
          <li key={m.id}>
            <MealName
              meal={m}
              onRename={(title) => save(meals.map((x) => (x.id === m.id ? { ...x, title } : x)))}
            />
            <button className="icon-btn" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Выше: ${m.title}`}>
              ↑
            </button>
            <button
              className="icon-btn"
              disabled={i === meals.length - 1}
              onClick={() => move(i, i + 1)}
              aria-label={`Ниже: ${m.title}`}
            >
              ↓
            </button>
            <button
              className="icon-btn"
              disabled={meals.length === 1}
              onClick={() => save(meals.filter((x) => x.id !== m.id))}
              aria-label={`Удалить: ${m.title}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      <button
        className="btn btn-ghost full"
        disabled={meals.length >= MAX_MEALS}
        onClick={() => save([...meals, nextMeal(mealPlans, meals, uid)])}
      >
        + Добавить приём пищи
      </button>
      <p className="muted small">Изменения действуют с сегодняшнего дня. Прошлые дни и их записи остаются как были.</p>
    </section>
  );
}

function MealName({ meal, onRename }: { meal: Meal; onRename: (title: string) => void }) {
  const [text, setText] = useState(meal.title);
  return (
    <input
      value={text}
      maxLength={30}
      aria-label="Название приёма пищи"
      onChange={(e) => {
        setText(e.target.value);
        const title = e.target.value.trim();
        if (title) onRename(title);
      }}
      onBlur={() => setText(meal.title)}
    />
  );
}
