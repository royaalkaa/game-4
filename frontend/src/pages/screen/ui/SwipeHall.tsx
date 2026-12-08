import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Camera, Flame, Heart, Timer, Users, X } from 'lucide-react';
import type { AdminBattle, Photo } from '@/shared/api';
import { nameFit } from '@/shared/lib';
import { RoundTimer } from '@/entities/battle';
import { SwipeReveal } from '@/widgets/swipe-reveal';
import { JoinLinkText } from './JoinLinkText';

interface SwipeHallProps {
  battle: AdminBattle;
  battleId: string;
  offsetMs: number;
  qrSrc: string;
}

function TopBar({ battle, offsetMs }: { battle: AdminBattle; offsetMs: number }) {
  const voting = battle.status === 'active' && battle.phase === 'voting';
  const phase =
    battle.status === 'finished' ? 'Итоги' : battle.phase === 'collecting' ? 'Приём фото' : 'Голосование';
  return (
    <header className="flex shrink-0 items-center gap-[2vh] rounded-xl border border-line-strong bg-surface px-[2.4vh] py-[1.6vh] shadow-hard">
      <span className="bg-brand flex size-[8vh] shrink-0 items-center justify-center rounded-full text-[#fff] shadow-[0_0_40px_rgb(253_38_122/0.35)]">
        <Flame aria-hidden className="size-[4.6vh]" fill="currentColor" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[5.4vh] leading-tight">{battle.title}</h1>
        {battle.theme && <p className="truncate text-[2.8vh] text-muted">{battle.theme}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-[1.6vh]">
        <span className="bg-brand rounded-full px-[2.4vh] py-[0.8vh] text-[3vh] font-extrabold text-[#fff]">{phase}</span>
        {voting && battle.round_ends_at && (
          <span className="inline-flex items-center gap-[1.2vh] rounded-full border border-line-strong bg-surface px-[2.4vh] py-[0.8vh] text-[3.6vh] font-extrabold">
            <Timer aria-hidden className="size-[3.4vh] text-primary" />
            <RoundTimer endsAt={battle.round_ends_at} offsetMs={offsetMs} />
          </span>
        )}
      </div>
    </header>
  );
}

function QrPanel({ qrSrc, battleId, title, children }: { qrSrc: string; battleId: string; title: string; children?: ReactNode }) {
  return (
    <aside className="flex w-[42vh] shrink-0 flex-col items-center justify-center gap-[1.8vh] overflow-hidden rounded-xl border border-line-strong bg-surface p-[2.6vh] text-center shadow-hard">
      {/* Градиентная рамка делает код самым ярким пятном на экране. */}
      <div className="bg-brand w-[30vh] shrink-0 rounded-[3vh] p-[0.8vh] shadow-[0_0_60px_rgb(253_38_122/0.3)]">
        <img src={qrSrc} alt="QR-код для входа" className="aspect-square w-full rounded-[2.4vh] bg-qr p-[2vh]" />
      </div>
      <p className="text-[3.2vh] leading-tight font-extrabold">{title}</p>
      {children}
      <JoinLinkText battleId={battleId} />
    </aside>
  );
}

function BigCount({ value, label }: { value: number; label: string }) {
  return (
    <p className="flex items-baseline gap-4">
      <span className="text-brand text-[11vh] leading-none font-black tabular-nums">{value}</span>
      <span className="text-[3.6vh] font-bold text-muted">{label}</span>
    </p>
  );
}

function Steps() {
  const steps = ['Сфоткайся или выбери фото', 'Впиши имя', 'Жди голосования'];
  return (
    <ol className="flex flex-col gap-[1.2vh] text-left text-[2.6vh]">
      {steps.map((text, index) => (
        <li key={text} className="flex items-center gap-4">
          <span className="bg-brand flex size-[4.4vh] shrink-0 items-center justify-center rounded-full text-[2.2vh] font-black text-[#fff]">
            {index + 1}
          </span>
          {text}
        </li>
      ))}
    </ol>
  );
}

function PhotoCard({ photo, className = '' }: { photo: Photo; className?: string }) {
  return (
    <div className={`relative aspect-[3/4] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-hard ${className}`}>
      <img src={photo.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgb(0_0_0/0.8)] to-transparent px-3 pt-12 pb-3">
        <span
          className={`line-clamp-3 leading-tight font-extrabold text-[#fff] ${
            { short: 'text-[2.4vh]', medium: 'text-[2vh]', long: 'text-[1.7vh]' }[nameFit(photo.caption ?? '')]
          }`}
        >
          {photo.caption ?? 'Без имени'}
        </span>
      </span>
    </div>
  );
}

// Свободное место справа от QR на экране 16:9 примерно вдвое шире, чем выше.
const AREA_ASPECT = 1.9;

function bestGrid(count: number): { columns: number; rows: number } {
  let best = { columns: 1, rows: count, size: 0 };
  for (let columns = 1; columns <= count; columns += 1) {
    const rows = Math.ceil(count / columns);
    const size = Math.min(1 / rows, AREA_ASPECT / (columns * 0.75));
    if (size > best.size + 1e-9) best = { columns, rows, size };
  }
  return { columns: best.columns, rows: best.rows };
}

function Collecting({ battle }: { battle: AdminBattle }) {
  const newestFirst = [...battle.photos].reverse();
  if (newestFirst.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-[4vh]">
        <div className="relative flex size-[30vh] items-center justify-center">
          {[0, 1, 2].map((ring) => (
            <span
              key={ring}
              aria-hidden
              className="bg-brand absolute inset-0 animate-[ping-ring_2.4s_ease-out_infinite] rounded-full"
              style={{ animationDelay: `${ring * 0.8}s` }}
            />
          ))}
          <span className="bg-brand relative flex size-[15vh] items-center justify-center rounded-full text-[#fff]">
            <Camera aria-hidden className="size-[7vh]" />
          </span>
        </div>
        <p className="text-[4.6vh] font-extrabold">Ждём первые фото</p>
      </div>
    );
  }
  // Сетка подбирается под число фото, чтобы все карточки помещались на экран без прокрутки:
  // перебираем число колонок и берём то, где карточка 3:4 выходит крупнее всего.
  const count = newestFirst.length;
  const { columns, rows } = bestGrid(count);
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-[2vh]">
      <BigCount value={battle.participants} label="в игре" />
      <ul
        className="grid min-h-0 flex-1 gap-[1.6vh]"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
      >
        {newestFirst.map((photo) => (
          // Ячейка — контейнер размера: карточка 3:4 вписывается в неё целиком, не сплющиваясь.
          <li
            key={photo.id}
            className="flex min-h-0 animate-[rise_0.6s_ease-out] items-center justify-center"
            style={{ containerType: 'size' }}
          >
            <PhotoCard photo={photo} className="w-[min(100cqw,75cqh)]" />
          </li>
        ))}
      </ul>
    </div>
  );
}

// A fanned stack of real participant cards, with the same stamps and buttons as on the phones.
function Voting({ battle }: { battle: AdminBattle }) {
  const fan = battle.photos.slice(0, 5);
  const middle = (fan.length - 1) / 2;
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-[5vh]">
      <div className="relative h-[46vh] w-full">
        {fan.map((photo, index) => {
          const offset = index - middle;
          return (
            <div
              key={photo.id}
              className="absolute top-0 left-1/2 h-full"
              style={{
                transform: `translateX(calc(-50% + ${offset * 15}vh)) rotate(${offset * 7}deg)`,
                transformOrigin: 'bottom center',
                zIndex: 10 - Math.abs(Math.round(offset)),
              }}
            >
              <PhotoCard photo={photo} className="h-full" />
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-[6vh]">
        <span className="inline-flex items-center gap-[2vh] text-[4.6vh] font-extrabold text-danger">
          <ArrowLeft aria-hidden className="size-[5vh]" />
          нет
          <span className="flex size-[11vh] items-center justify-center rounded-full border border-line-strong bg-surface shadow-hard">
            <X aria-hidden className="size-[6vh]" strokeWidth={3.2} />
          </span>
        </span>
        <span className="inline-flex items-center gap-[2vh] text-[4.6vh] font-extrabold text-success">
          <span className="flex size-[11vh] items-center justify-center rounded-full border border-line-strong bg-surface shadow-hard">
            <Heart aria-hidden className="size-[5.6vh]" strokeWidth={0} fill="currentColor" />
          </span>
          да
          <ArrowRight aria-hidden className="size-[5vh]" />
        </span>
      </div>
    </div>
  );
}

// The hall never shows live counts during voting: guests would follow the leader.
export function SwipeHall({ battle, battleId, offsetMs, qrSrc }: SwipeHallProps) {
  if (battle.status === 'finished') {
    return (
      <div className="flex h-full flex-col gap-[2.4vh]">
        <TopBar battle={battle} offsetMs={offsetMs} />
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-line-strong bg-surface p-[3vh] shadow-hard">
          <SwipeReveal large entries={battle.standings} />
        </div>
      </div>
    );
  }

  const collecting = battle.phase === 'collecting';
  return (
    <div className="flex h-full flex-col gap-[2.4vh]">
      <TopBar battle={battle} offsetMs={offsetMs} />
      <div className="flex min-h-0 flex-1 gap-[3vh]">
        <QrPanel qrSrc={qrSrc} battleId={battleId} title={collecting ? 'Сканируй и загрузи фото' : 'Сканируй и голосуй'}>
          {collecting ? (
            <Steps />
          ) : (
            <p className="text-[2.8vh] text-muted">
              Проголосовало: <span className="font-extrabold text-fg">{battle.swipers}</span>
            </p>
          )}
          <p className="inline-flex items-center gap-[1vh] text-[2.2vh] text-muted">
            <Users aria-hidden className="size-[2.6vh]" />
            Вошло: {battle.voters}
          </p>
        </QrPanel>
        <div className="flex min-h-0 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface p-[3vh] shadow-hard">
          {collecting ? <Collecting battle={battle} /> : <Voting battle={battle} />}
        </div>
      </div>
    </div>
  );
}
