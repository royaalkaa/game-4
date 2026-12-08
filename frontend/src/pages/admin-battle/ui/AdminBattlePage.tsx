import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, EyeOff, Play, SkipForward, Square, Users } from 'lucide-react';
import { routePaths, ADMIN_POLL_MS } from '@/shared/config';
import { clockOffsetMs, usePolling } from '@/shared/lib';
import { Button, ButtonLink, Card, Page, StateView } from '@/shared/ui';
import { BattleHeader, getAdminBattle } from '@/entities/battle';
import { ActionButton, finishRound, nextRound, removePhoto, startBattle } from '@/features/battle-controls';
import { DraftPhotoGrid, PhotoUploader } from '@/features/draft-photos';
import { BracketView } from '@/widgets/bracket';
import { PultLayout } from './PultLayout';
import { SwipeAdmin } from './SwipeAdmin';

export function AdminBattlePage() {
  const { battleId = '' } = useParams();
  const load = useCallback(async () => {
    const battle = await getAdminBattle(battleId);
    return { battle, offsetMs: clockOffsetMs(battle.server_time, Date.now()) };
  }, [battleId]);
  const { data, error, refresh } = usePolling(load, ADMIN_POLL_MS);
  const backLink = (
    <ButtonLink to={routePaths.admin} className="w-fit">
      <ArrowLeft aria-hidden size={18} />
      Все батлы
    </ButtonLink>
  );

  if (!data) {
    if (error?.code === 'admin_required') {
      return (
        <StateView
          kind="forbidden"
          title="Нужен вход ведущего"
          action={
            <ButtonLink variant="primary" to={routePaths.admin}>
              Войти
            </ButtonLink>
          }
        />
      );
    }
    if (error?.code === 'not_found') return <StateView kind="empty" title="Батл не найден" action={backLink} />;
    if (error) {
      return (
        <StateView
          kind="error"
          title="Не удалось загрузить батл"
          message={error.message}
          action={<Button onClick={refresh}>Повторить</Button>}
        />
      );
    }
    return <StateView kind="loading" title="Загружаем батл" />;
  }

  const { battle, offsetMs } = data;
  const active = battle.status === 'active';
  // Шапка пульта как в других играх: стеклянная полоса, круглая стрелка к списку и название.
  const pultHeader = (
    <section className="flex items-start gap-3 rounded-xl border border-line-strong bg-surface p-3 shadow-hard sm:p-4">
      <Link
        to={routePaths.admin}
        aria-label="Все батлы"
        title="Все батлы"
        data-button="secondary"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border"
      >
        <ArrowLeft aria-hidden size={18} />
      </Link>
      <div className="min-w-0 flex-1 pt-1">
        <BattleHeader battle={battle} offsetMs={offsetMs} />
      </div>
    </section>
  );
  const runningRound = battle.round_state === 'running' ? battle.current_round : null;

  const errorLine = error && (
    <p role="alert" className="text-danger">
      {error.message}
    </p>
  );

  if (battle.mode === 'swipe') {
    return (
      <Page wide>
        {pultHeader}
        {errorLine}
        <SwipeAdmin battle={battle} battleId={battleId} refresh={refresh} />
      </Page>
    );
  }

  const duelTitle =
    battle.status === 'draft'
      ? 'Подготовка'
      : battle.status === 'finished'
        ? 'Итоги'
        : battle.status !== 'active'
          ? 'Батл остановлен'
          : battle.round_state === 'break'
            ? 'Перерыв между раундами'
            : 'Идёт раунд';

  return (
    <Page wide>
      {pultHeader}
      {errorLine}
      <PultLayout battle={battle} battleId={battleId} refresh={refresh}>
        <Card label="Ход игры">
          <h2 className="text-2xl">{duelTitle}</h2>
          {battle.status === 'draft' && (
            <>
              <p className="text-muted">Загрузи от 2 до 16 фото: сетка дуэлей построится при запуске.</p>
              <ActionButton
                label="Запустить батл"
                icon={<Play aria-hidden size={18} />}
                variant="primary"
                className="w-full"
                confirm={{
                  title: 'Запустить батл?',
                  message: 'Сетка строится сразу, после запуска фото нельзя добавить или удалить.',
                }}
                action={() => startBattle(battleId)}
                onDone={refresh}
              />
            </>
          )}
          {active && (
            <>
              <div className="flex flex-wrap items-center gap-4 text-muted">
                <span className="inline-flex items-center gap-2">
                  <Users aria-hidden size={18} />
                  Вошло зрителей: {battle.voters}
                </span>
                {battle.frozen && (
                  <span className="inline-flex items-center gap-2">
                    <EyeOff aria-hidden size={18} />
                    Заморозка: зрители не видят счёт
                  </span>
                )}
              </div>
              {battle.round_state === 'break' && (
                <ActionButton
                  label="Следующий раунд"
                  icon={<SkipForward aria-hidden size={18} />}
                  variant="primary"
                  className="w-full"
                  action={() => nextRound(battleId)}
                  onDone={refresh}
                />
              )}
              {runningRound !== null && (
                <ActionButton
                  // A new round remounts the button, so an open dialog never closes the next round.
                  key={`finish-${runningRound}`}
                  label="Закончить раунд сейчас"
                  icon={<Square aria-hidden size={18} />}
                  className="w-full"
                  confirm={{
                    title: 'Закончить раунд сейчас?',
                    message: 'Голосование в раунде закроется, победители дуэлей определятся по текущему счёту.',
                  }}
                  action={() => finishRound(battleId, runningRound)}
                  onDone={refresh}
                />
              )}
            </>
          )}
        </Card>

        {battle.status === 'draft' && (
          <Card label="Фото">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl">Фото</h2>
              <PhotoUploader battleId={battleId} onUploaded={refresh} />
            </div>
            <DraftPhotoGrid battleId={battleId} photos={battle.photos} onChanged={refresh} />
          </Card>
        )}

        {battle.status !== 'draft' && battle.total_rounds !== null && (
          <Card label="Сетка">
            <h2 className="text-xl">Сетка</h2>
            <BracketView
              bracket={battle.bracket}
              totalRounds={battle.total_rounds}
              currentRound={battle.current_round}
              photoAction={(match, photo) =>
                active && match.status === 'active' && match.photo_b !== null ? (
                  <ActionButton
                    label="Снять фото"
                    variant="danger"
                    className="min-h-8 px-3 py-1 text-sm"
                    confirm={{
                      title: 'Снять фото?',
                      message: 'Фото проиграет текущую дуэль и выбудет из батла.',
                    }}
                    action={() => removePhoto(battleId, photo.id)}
                    onDone={refresh}
                  />
                ) : null
              }
            />
          </Card>
        )}
      </PultLayout>
    </Page>
  );
}
