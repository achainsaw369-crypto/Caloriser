import { useState } from 'react';
import type { Meal } from '../core/types';
import { MAX_MEALS, mealsForDate, nextMeal } from '../core/meals';
import { uid } from '../core/store';
import { today } from '../core/dates';
import { store, useAppData } from '../state';
import { Sheet } from './Sheet';

/** Строка «Мои приёмы пищи» в настройках: открывает форму со списком */
export function MealsSettings() {
  const [open, setOpen] = useState(false);
  const meals = mealsForDate(useAppData().settings.mealPlans, today());
  return (
    <section className="card nav-card">
      <button className="nav-row" onClick={() => setOpen(true)}>
        <span className="nav-row-text">
          <b>Мои приёмы пищи</b>
          <span className="muted small">{meals.map((m) => m.title).join(', ')}</span>
        </span>
        <svg className="chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M5.5 3 10.5 8l-5 5" />
        </svg>
      </button>
      {open && <MealsSheet onClose={() => setOpen(false)} />}
    </section>
  );
}

function MealsSheet({ onClose }: { onClose: () => void }) {
  const { mealPlans } = useAppData().settings;
  const meals = mealsForDate(mealPlans, today());
  const save = (next: Meal[]) => store.setMeals(today(), next);

  const move = (i: number, to: number) => {
    const next = [...meals];
    next.splice(to, 0, ...next.splice(i, 1));
    save(next);
  };

  return (
    <Sheet
      title="Мои приёмы пищи"
      onClose={onClose}
      footer={
        <button className="btn btn-primary grow" onClick={onClose}>
          Готово
        </button>
      }
    >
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
      <p className="muted small plain">
        Изменения сохраняются сразу и действуют с сегодняшнего дня. Прошлые дни и их записи остаются как были.
      </p>
    </Sheet>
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
