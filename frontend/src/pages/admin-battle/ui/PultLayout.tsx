import type { ReactNode } from 'react';
import { generatePath } from 'react-router';
import { Ban, MonitorPlay } from 'lucide-react';
import type { AdminBattle } from '@/shared/api';
import { routePaths } from '@/shared/config';
import { ButtonLink, Card } from '@/shared/ui';
import { ActionButton, stopBattle } from '@/features/battle-controls';
import { BackgroundPicker } from '@/features/battle-background';

interface PultLayoutProps {
  battle: AdminBattle;
  battleId: string;
  refresh: () => void;
  children: ReactNode;
}

/** Раскладка пульта как в других играх: слева ход игры, справа экран для зала, фон и остановка. */
export function PultLayout({ battle, battleId, refresh, children }: PultLayoutProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] 2xl:grid-cols-[minmax(0,1fr)_440px]">
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
      <div className="flex flex-col gap-6">
        <Card label="Экран">
          <ButtonLink
            to={generatePath(routePaths.screen, { battleId })}
            target="_blank"
            rel="noopener"
            className="w-full"
          >
            <MonitorPlay aria-hidden size={18} />
            Открыть экран для зала
          </ButtonLink>
          <p className="text-sm text-muted">На экране QR для гостей, ход игры и итоги.</p>
        </Card>
        <BackgroundPicker battle={battle} battleId={battleId} refresh={refresh} />
        {battle.status === 'active' && (
          <Card label="Остановка">
            <ActionButton
              label="Остановить батл"
              icon={<Ban aria-hidden size={18} />}
              variant="danger"
              className="w-full"
              confirm={{
                title: 'Остановить батл?',
                message: 'Батл завершится без победителя, голосование закроется для всех.',
              }}
              action={() => stopBattle(battleId)}
              onDone={refresh}
            />
          </Card>
        )}
      </div>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-line-strong bg-surface p-4 shadow-hard-sm">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-3xl font-bold tabular-nums">{value}</span>
    </div>
  );
}
