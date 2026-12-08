import { generatePath, Link, useNavigate } from 'react-router';
import { useCallback, useState } from 'react';
import { CirclePlus, Monitor, Pencil, SlidersHorizontal } from 'lucide-react';
import { routePaths } from '@/shared/config';
import { usePolling } from '@/shared/lib';
import { Button, ButtonLink, Modal, Page, StateView } from '@/shared/ui';
import { getAdminBattle, listAdminBattles, statusLabels } from '@/entities/battle';
import { getAdminMe, LoginForm } from '@/features/admin-auth';
import { BackgroundPicker } from '@/features/battle-background';
import { CreateBattleForm } from '@/features/create-battle';

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });

/** Окно правки созданного батла: фон экрана зала и телефонов. */
function EditBattleDialog({ battleId, onClose }: { battleId: string; onClose: () => void }) {
  const load = useCallback(() => getAdminBattle(battleId), [battleId]);
  const { data, error, refresh } = usePolling(load, null);
  return (
    <Modal title="Изменить батл" onClose={onClose}>
      {data ? (
        <BackgroundPicker battle={data} battleId={battleId} refresh={refresh} />
      ) : error ? (
        <StateView
          kind="error"
          title="Не удалось загрузить батл"
          message={error.message}
          action={<Button onClick={refresh}>Повторить</Button>}
        />
      ) : (
        <StateView kind="loading" title="Загружаем батл" />
      )}
    </Modal>
  );
}

function BattleList() {
  const { data, error, refresh } = usePolling(listAdminBattles, null);
  const [editing, setEditing] = useState<string | null>(null);

  if (!data) {
    if (error) {
      return (
        <StateView
          kind="error"
          title="Не удалось загрузить батлы"
          message={error.message}
          action={<Button onClick={refresh}>Повторить</Button>}
        />
      );
    }
    return <StateView kind="loading" title="Загружаем батлы" />;
  }
  if (data.length === 0) {
    return <StateView kind="empty" title="Батлов пока нет" message="Нажми «Создать батл», чтобы начать" />;
  }
  return (
    <>
      <ul aria-label="Батлы" className="flex flex-col divide-y divide-line rounded-xl border border-line-strong bg-surface px-5 shadow-hard">
        {data.map((battle) => {
          const battleId = String(battle.id);
          return (
            <li key={battle.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
              <Link to={generatePath(routePaths.adminBattle, { battleId })} className="group min-w-0 flex-1 basis-56">
                <span className="block truncate text-lg font-semibold group-hover:text-primary">{battle.title}</span>
                <span className="block truncate text-sm text-muted">
                  {battle.mode === 'swipe' ? 'Свайпы' : 'Дуэли'} · {statusLabels[battle.status]} · Фото: {battle.photo_count} ·{' '}
                  {dateFormat.format(new Date(battle.created_at))}
                </span>
              </Link>
              <div className="flex flex-wrap gap-2">
                <ButtonLink to={generatePath(routePaths.adminBattle, { battleId })} className="text-sm">
                  <SlidersHorizontal aria-hidden size={16} />
                  Пульт
                </ButtonLink>
                <ButtonLink
                  to={generatePath(routePaths.screen, { battleId })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm"
                >
                  <Monitor aria-hidden size={16} />
                  Экран для зала
                </ButtonLink>
                {/* Выделена цветом: здесь меняется фон созданного батла. */}
                <Button variant="primary" className="text-sm" onClick={() => setEditing(battleId)}>
                  <Pencil aria-hidden size={16} />
                  Изменить батл
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {editing && <EditBattleDialog battleId={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

export function AdminPage() {
  const me = usePolling(getAdminMe, null);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  if (!me.data) {
    if (me.error?.code === 'admin_required') {
      return (
        <Page>
          <LoginForm onSuccess={me.refresh} />
        </Page>
      );
    }
    if (me.error) {
      return (
        <StateView
          kind="error"
          title="Не удалось проверить вход"
          message={me.error.message}
          action={<Button onClick={me.refresh}>Повторить</Button>}
        />
      );
    }
    return <StateView kind="loading" title="Проверяем вход" />;
  }

  return (
    <Page wide>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Батлы</h1>
        <Button variant="primary" onClick={() => setCreating(true)}>
          <CirclePlus aria-hidden size={18} />
          Создать батл
        </Button>
      </header>
      <BattleList />
      {creating && (
        <Modal title="Новый батл" onClose={() => setCreating(false)}>
          <CreateBattleForm
            onCreated={(battleId) =>
              void navigate(generatePath(routePaths.adminBattle, { battleId: String(battleId) }))
            }
          />
        </Modal>
      )}
    </Page>
  );
}
