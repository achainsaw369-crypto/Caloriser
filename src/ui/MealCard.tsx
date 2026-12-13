import type { DiaryEntry, Nutrients } from '../core/types';
import { entriesTotal, fmtG, fmtKcal, forGrams } from '../core/nutrition';

interface Props {
  title: string;
  entries: DiaryEntry[];
  expanded: boolean;
  onToggle: () => void;
  /** Нет у удалённого приёма пищи: его записи видны, но новые не добавляются */
  onAdd?: () => void;
  onEdit: (e: DiaryEntry) => void;
}

/** Приём пищи: строка с общими БЖУ, а в развёрнутом виде — те же колонки по каждой позиции */
export function MealCard({ title, entries, expanded, onToggle, onAdd, onEdit }: Props) {
  const hasEntries = entries.length > 0;
  const open = hasEntries && expanded;
  return (
    <section className="card meal">
      <header className="meal-head">
        {hasEntries ? (
          <button className="meal-toggle" onClick={onToggle} aria-expanded={open}>
            <svg className={open ? 'chevron open' : 'chevron'} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M5.5 3 10.5 8l-5 5" />
            </svg>
            <h3>{title}</h3>
            <span className="meal-count">{entries.length}</span>
          </button>
        ) : (
          <h3 className="meal-empty">{title}</h3>
        )}
        {onAdd && (
          <button className="add-btn" onClick={onAdd} aria-label={`Добавить: ${title}`}>
            +
          </button>
        )}
      </header>
      {hasEntries && (
        <button className="meal-total" onClick={onToggle} tabIndex={-1}>
          <MacroCells n={entriesTotal(entries)} labels />
        </button>
      )}
      {open && (
        <ul className="entries meal-entries">
          {entries.map((e) => (
            <li key={e.id}>
              <button className="meal-entry" onClick={() => onEdit(e)}>
                <span className="meal-entry-name">
                  {e.food.name} <span className="muted small">{fmtG(e.grams)} г</span>
                </span>
                <MacroCells n={forGrams(e.food, e.grams)} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function MacroCells({ n, labels }: { n: Nutrients; labels?: boolean }) {
  const cells: [string, string][] = [
    ['Белки', fmtG(n.protein)],
    ['Жиры', fmtG(n.fat)],
    ['Углеводы', fmtG(n.carbs)],
    ['Ккал', fmtKcal(n.kcal)],
  ];
  return (
    <span className="macro-cells">
      {cells.map(([label, value]) => (
        <span key={label}>
          <span className={labels ? 'macro-label' : 'sr-only'}>{label} </span>
          {value}
        </span>
      ))}
    </span>
  );
}
