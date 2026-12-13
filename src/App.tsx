import { useState } from 'react';
import { today } from './core/dates';
import { useUpdate } from './platform/webUpdate';
import { DiaryScreen } from './ui/DiaryScreen';
import { MyFoodsScreen } from './ui/MyFoodsScreen';
import { SettingsScreen } from './ui/SettingsScreen';
import { ForceUpdate } from './ui/UpdateViews';

type Tab = 'diary' | 'foods' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'diary', label: 'Дневник', icon: '📖' },
  { id: 'foods', label: 'Мои блюда', icon: '🍲' },
  { id: 'settings', label: 'Настройки', icon: '⚙️' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('diary');
  const [date, setDate] = useState(today());
  // Развёрнутые приёмы пищи (id); по умолчанию все свёрнуты
  const [expanded, setExpanded] = useState<string[]>([]);
  const update = useUpdate();

  if (update.info && update.mandatory) return <ForceUpdate info={update.info} />;

  return (
    <div className="app">
      {/* key сбрасывает прокрутку при смене вкладки */}
      <main className="scroll" key={tab}>
        <div className="content">
          {tab === 'diary' && (
            <DiaryScreen date={date} setDate={setDate} expanded={expanded} setExpanded={setExpanded} />
          )}
          {tab === 'foods' && <MyFoodsScreen />}
          {tab === 'settings' && <SettingsScreen />}
        </div>
      </main>
      <nav className="bottom-nav">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <span className="nav-icon" aria-hidden="true">
              {t.icon}
              {t.id === 'settings' && update.info && <span className="nav-dot" />}
            </span>
            {t.label}
            {t.id === 'settings' && update.info && <span className="sr-only"> (доступно обновление)</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
