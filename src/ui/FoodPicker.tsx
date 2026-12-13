import { Fragment, useEffect, useMemo, useState } from 'react';
import type { Food } from '../core/types';
import { BUILTIN_FOODS, BUILTIN_GROUPS } from '../core/builtinFoods';
import { isBarcode, lookupBarcode, searchOpenFoodFacts } from '../core/foodApi';
import { recentFoods, recipeToFood } from '../core/nutrition';
import { searchLocal } from '../core/search';
import { store, useAppData } from '../state';
import { Sheet } from './Sheet';
import { FoodRow } from './FoodRow';
import { CustomFoodSheet } from './CustomFoodSheet';

interface Props {
  title: string;
  onPick: (food: Food) => void;
  onClose: () => void;
  /** Не показывать этот рецепт (чтобы блюдо не стало ингредиентом самого себя) */
  excludeId?: string;
}

type Tab = 'recent' | 'mine' | 'base';
type Status = 'idle' | 'loading' | 'done' | 'error';

export function FoodPicker({ title, onPick, onClose, excludeId }: Props) {
  const data = useAppData();
  const [query, setQuery] = useState('');
  const { onlyMyFoods } = data.settings;
  const [tab, setTab] = useState<Tab>(() => (onlyMyFoods ? 'mine' : data.entries.length ? 'recent' : 'base'));
  const [remote, setRemote] = useState<Food[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [creating, setCreating] = useState(false);

  const term = query.trim();

  useEffect(() => {
    if (onlyMyFoods || term.length < 2) {
      setRemote([]);
      setStatus('idle');
      return;
    }
    const ctrl = new AbortController();
    setStatus('loading');
    const timer = setTimeout(async () => {
      try {
        const res = isBarcode(term)
          ? await lookupBarcode(term, ctrl.signal).then((f) => (f ? [f] : []))
          : await searchOpenFoodFacts(term, ctrl.signal);
        setRemote(res);
        setStatus('done');
      } catch {
        if (!ctrl.signal.aborted) setStatus('error');
      }
    }, 450);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [term, onlyMyFoods]);

  const mine = useMemo(
    () => [...data.recipes.map(recipeToFood), ...data.customFoods].filter((f) => f.id !== excludeId),
    [data.recipes, data.customFoods, excludeId],
  );
  const recent = useMemo(() => {
    const own = (f: Food) => f.source === 'custom' || f.source === 'recipe';
    const entries = onlyMyFoods ? data.entries.filter((e) => own(e.food)) : data.entries;
    return recentFoods(entries).filter((f) => f.id !== excludeId);
  }, [data.entries, excludeId, onlyMyFoods]);
  const local = useMemo(() => (term ? searchLocal(onlyMyFoods ? mine : [...mine, ...BUILTIN_FOODS], term) : []), [term, mine, onlyMyFoods]);

  const list = (foods: Food[], empty: string) =>
    foods.length ? (
      <div className="food-list">
        {foods.map((f) => (
          <FoodRow key={f.id} food={f} onClick={() => onPick(f)} />
        ))}
      </div>
    ) : (
      <p className="empty">{empty}</p>
    );

  const toolbar = (
    <>
      <div className="search-bar">
        <input
          type="search"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // На «Найти» прячем клавиатуру, чтобы открыть весь список
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          placeholder={onlyMyFoods ? 'Поиск в моих продуктах' : 'Поиск продукта или штрихкод'}
          autoFocus
        />
      </div>
      {!term && (
        <div className="segmented full tabs">
          <button className={tab === 'recent' ? 'active' : ''} onClick={() => setTab('recent')}>
            Недавние
          </button>
          <button className={tab === 'mine' ? 'active' : ''} onClick={() => setTab('mine')}>
            Мои
          </button>
          {!onlyMyFoods && (
            <button className={tab === 'base' ? 'active' : ''} onClick={() => setTab('base')}>
              Справочник
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <Sheet title={title} onClose={onClose} toolbar={toolbar} full>
      {term && onlyMyFoods ? (
        <>
          {list(local, 'Среди ваших продуктов и блюд ничего не найдено.')}
          <button className="btn btn-ghost full" onClick={() => setCreating(true)}>
            + Создать свой продукт
          </button>
          <p className="muted small center">Включён режим «Только мои продукты». Отключить его можно в настройках.</p>
        </>
      ) : term ? (
        <>
          {local.length > 0 && (
            <>
              <p className="section-label">Справочник и мои</p>
              {list(local, '')}
            </>
          )}
          <p className="section-label">
            Магазинные продукты (Open Food Facts){' '}
            {status === 'loading' && <span className="spinner" aria-label="Загрузка" />}
          </p>
          {status === 'error' && <p className="empty">Не удалось загрузить данные. Проверьте подключение к интернету.</p>}
          {status === 'done' && list(remote, 'Ничего не найдено. Попробуйте другой запрос или создайте свой продукт.')}
          {status === 'idle' && <p className="empty">Введите хотя бы 2 символа</p>}
          <button className="btn btn-ghost full" onClick={() => setCreating(true)}>
            + Создать свой продукт
          </button>
        </>
      ) : (
        <>
          {tab === 'recent' && list(recent, 'Здесь появятся продукты, которые вы недавно добавляли.')}
          {tab === 'mine' && (
            <>
              <button className="btn btn-ghost full" onClick={() => setCreating(true)}>
                + Создать свой продукт
              </button>
              {list(mine, 'Своих блюд и продуктов пока нет. Блюда создаются во вкладке «Мои блюда».')}
            </>
          )}
          {tab === 'base' &&
            BUILTIN_GROUPS.map((g) => (
              <Fragment key={g.title}>
                <p className="section-label">{g.title}</p>
                {list(g.foods, '')}
              </Fragment>
            ))}
        </>
      )}

      {creating && (
        <CustomFoodSheet
          initialName={isBarcode(term) ? '' : term}
          onClose={() => setCreating(false)}
          onSave={(food) => {
            store.saveCustomFood(food);
            setCreating(false);
            onPick(food);
          }}
        />
      )}
    </Sheet>
  );
}
