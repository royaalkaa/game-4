import { Camera, Flag, Play, Vote } from 'lucide-react';
import type { AdminBattle } from '@/shared/api';
import { Card } from '@/shared/ui';
import { ActionButton, finishRound, removePhoto, startBattle, startVoting } from '@/features/battle-controls';
import { DraftPhotoGrid, PhotoUploader } from '@/features/draft-photos';
import { StandingsList } from '@/widgets/swipe-reveal';
import { PultLayout, Stat } from './PultLayout';

interface SwipeAdminProps {
  battle: AdminBattle;
  battleId: string;
  refresh: () => void;
}

function stage(battle: AdminBattle): { title: string; hint: string } {
  if (battle.status === 'draft') {
    return {
      title: 'Подготовка',
      hint: 'Гости сканируют QR на экране для зала, загружают фото с именем, потом свайпают: вправо да, влево нет.',
    };
  }
  if (battle.status === 'active' && battle.phase === 'collecting') {
    return { title: 'Приём фото', hint: 'Гости присылают фото. Когда все загрузили, начни голосование.' };
  }
  if (battle.status === 'active') {
    return { title: 'Голосование', hint: 'Гости свайпают фото. Счёт видишь только ты, зал увидит его в конце.' };
  }
  if (battle.status === 'finished') return { title: 'Итоги', hint: 'Подсчёт и победитель на экране для зала.' };
  return { title: 'Батл остановлен', hint: 'Батл закончился без победителя.' };
}

/** Пульт режима свайпов: слева ход игры и фото, справа экран, фон и остановка. */
export function SwipeAdmin({ battle, battleId, refresh }: SwipeAdminProps) {
  const active = battle.status === 'active';
  const collecting = active && battle.phase === 'collecting';
  const voting = active && battle.phase === 'voting';
  const { title, hint } = stage(battle);

  return (
    <PultLayout battle={battle} battleId={battleId} refresh={refresh}>
      <Card label="Ход игры">
        <h2 className="text-2xl">{title}</h2>
        <p className="text-muted">{hint}</p>
        {battle.status === 'draft' && (
          <ActionButton
            label="Открыть приём фото"
            icon={<Camera aria-hidden size={18} />}
            variant="primary"
            className="w-full"
            action={() => startBattle(battleId)}
            onDone={refresh}
          />
        )}
        {collecting && (
          <ActionButton
            label="Начать голосование"
            icon={<Play aria-hidden size={18} />}
            variant="primary"
            className="w-full"
            confirm={{
              title: 'Начать голосование?',
              message: 'Приём фото закроется, гости начнут свайпать. Нужно хотя бы 2 фото.',
            }}
            action={() => startVoting(battleId)}
            onDone={refresh}
          />
        )}
        {voting && (
          <ActionButton
            label="Закончить и подвести итоги"
            icon={<Flag aria-hidden size={18} />}
            variant="primary"
            className="w-full"
            confirm={{
              title: 'Закончить голосование?',
              message: 'Голосование закроется, на экране для зала начнётся подсчёт.',
            }}
            action={() => finishRound(battleId, 1)}
            onDone={refresh}
          />
        )}
      </Card>

      {active && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Вошло гостей" value={battle.voters} />
          <Stat label="Прислали фото" value={battle.participants} />
          {voting && <Stat label="Проголосовало" value={battle.swipers} />}
        </div>
      )}

      {(battle.status === 'draft' || collecting) && (
        <Card label="Фото">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl">Фото</h2>
            <PhotoUploader battleId={battleId} onUploaded={refresh} />
          </div>
          <DraftPhotoGrid
            battleId={battleId}
            photos={battle.photos}
            onChanged={refresh}
            emptyMessage="Фото пришлют гости после входа по QR. Можно добавить и свои"
          />
        </Card>
      )}

      {(voting || battle.status === 'finished') && (
        <Card label="Счёт">
          <h2 className="inline-flex items-center gap-2 text-xl">
            <Vote aria-hidden size={22} />
            {voting ? 'Счёт видишь только ты' : 'Итоги'}
          </h2>
          <StandingsList
            entries={battle.standings}
            action={(photo) =>
              voting ? (
                <ActionButton
                  label="Снять"
                  variant="danger"
                  className="min-h-8 px-3 py-1 text-sm"
                  confirm={{ title: 'Снять фото?', message: 'Фото выпадет из голосования и итогов.' }}
                  action={() => removePhoto(battleId, photo.id)}
                  onDone={refresh}
                />
              ) : null
            }
          />
        </Card>
      )}
    </PultLayout>
  );
}
