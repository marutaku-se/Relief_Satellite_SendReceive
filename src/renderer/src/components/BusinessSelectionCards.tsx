import type { ReactNode } from 'react';

interface BusinessSelectionCardsProps {
  executeKenshin: boolean;
  executeTouyu: boolean;
  executeHaisou: boolean;
  executeNyukin: boolean;
  onChangeKenshin: (checked: boolean) => void;
  onChangeTouyu: (checked: boolean) => void;
  onChangeHaisou: (checked: boolean) => void;
  onChangeNyukin: (checked: boolean) => void;
}

interface CardConfig {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon: ReactNode;
}

function KenshinIcon() {
  return (
    <svg
      className="h-10 w-10 shrink-0"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {/* 配管 */}
      <rect x="6" y="7" width="4" height="6" rx="1" fill="#64748b" />
      <rect x="16" y="7" width="4" height="6" rx="1" fill="#64748b" />
      {/* ガスメーター本体 */}
      <rect x="3" y="12" width="20" height="22" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
      <rect x="3" y="12" width="20" height="6" rx="2" fill="#3b82f6" />
      {/* デジタル表示部 */}
      <rect x="6" y="21" width="14" height="6" rx="1" fill="#0f172a" />
      <rect x="7.5" y="23" width="3" height="2" rx="0.5" fill="#34d399" />
      <rect x="11.5" y="23" width="3" height="2" rx="0.5" fill="#34d399" />
      <rect x="15.5" y="23" width="3" height="2" rx="0.5" fill="#fbbf24" />
      {/* 下部ダイヤル */}
      <circle cx="13" cy="30.5" r="1.8" fill="#94a3b8" />
      {/* チェックリスト */}
      <rect x="20" y="14" width="17" height="22" rx="2.5" fill="#ffffff" stroke="#059669" strokeWidth="1.5" />
      <rect x="24.5" y="11.5" width="8" height="4.5" rx="1.5" fill="#10b981" />
      {/* チェック項目 */}
      <path d="M23.2 21l1.2 1.2 2.4-2.4" stroke="#10b981" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="28.5" y="20.2" width="6" height="1.8" rx="0.9" fill="#94a3b8" />
      <path d="M23.2 26l1.2 1.2 2.4-2.4" stroke="#10b981" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="28.5" y="25.2" width="6" height="1.8" rx="0.9" fill="#94a3b8" />
      <path d="M23.2 31l1.2 1.2 2.4-2.4" stroke="#10b981" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="28.5" y="30.2" width="4.5" height="1.8" rx="0.9" fill="#cbd5e1" />
    </svg>
  );
}

function TouyuIcon() {
  return (
    <svg
      className="h-10 w-10 shrink-0"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {/* 灯油配送車（タンクローリー） */}
      <rect x="16" y="14" width="15" height="11" rx="4.5" fill="#fff7ed" stroke="#f97316" strokeWidth="1.5" />
      <rect x="19" y="11.5" width="4" height="3" rx="0.8" fill="#ea580c" />
      <rect x="25" y="11.5" width="4" height="3" rx="0.8" fill="#ea580c" />
      {/* キャビン */}
      <path d="M30.5 18h5.2c.8 0 1.5.6 1.7 1.4l1.1 4.6V27h-8v-9z" fill="#fb923c" stroke="#c2410c" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M32 19.8h3.4l.7 2.8H32v-2.8z" fill="#e0f2fe" />
      {/* シャーシ・タイヤ */}
      <rect x="16" y="25" width="22.5" height="2.8" rx="1" fill="#334155" />
      <circle cx="21" cy="29" r="3" fill="#1e293b" />
      <circle cx="21" cy="29" r="1.2" fill="#cbd5e1" />
      <circle cx="34.5" cy="29" r="3" fill="#1e293b" />
      <circle cx="34.5" cy="29" r="1.2" fill="#cbd5e1" />
      {/* 赤い灯油ポリタンク */}
      <rect x="2.5" y="13.5" width="15" height="18.5" rx="2.5" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.4" />
      <rect x="5" y="10.2" width="3.5" height="3.5" rx="0.8" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
      <rect x="11" y="10.8" width="4.2" height="2.8" rx="0.8" fill="#fef2f2" stroke="#991b1b" strokeWidth="1" />
      {/* 持ち手・リブ */}
      <rect x="6" y="17" width="8" height="2.8" rx="1.2" fill="#fee2e2" />
      <rect x="5.5" y="22.5" width="9" height="1.6" rx="0.8" fill="#b91c1c" opacity="0.55" />
      <rect x="5.5" y="26" width="9" height="1.6" rx="0.8" fill="#b91c1c" opacity="0.55" />
    </svg>
  );
}

function HaisouIcon() {
  return (
    <svg
      className="h-10 w-10 shrink-0"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {/* 配送トラック */}
      <rect x="16" y="13" width="14.5" height="12.5" rx="1.5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" />
      <rect x="19" y="16.5" width="8.5" height="2" rx="1" fill="#38bdf8" />
      <rect x="19" y="20" width="5.5" height="2" rx="1" fill="#7dd3fc" />
      {/* キャビン */}
      <path d="M30.5 17.5h5.2c.8 0 1.4.5 1.7 1.3l1.1 4.7V27h-8v-9.5z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M32 19.5h3.4l.7 2.8H32v-2.8z" fill="#f0f9ff" />
      {/* シャーシ・タイヤ */}
      <rect x="15.5" y="25.2" width="23" height="2.6" rx="1" fill="#334155" />
      <circle cx="21" cy="29" r="3" fill="#1e293b" />
      <circle cx="21" cy="29" r="1.2" fill="#cbd5e1" />
      <circle cx="34.5" cy="29" r="3" fill="#1e293b" />
      <circle cx="34.5" cy="29" r="1.2" fill="#cbd5e1" />
      {/* LPガスボンベ */}
      <rect x="7" y="8" width="5" height="4" rx="1" fill="#475569" />
      <rect x="8.5" y="6.2" width="2" height="2" rx="0.5" fill="#334155" />
      <rect x="3" y="11.5" width="13" height="20.5" rx="5.5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
      {/* 青帯（LPガス識別） */}
      <rect x="3.5" y="19.5" width="12" height="4.2" fill="#2563eb" />
      <rect x="6.5" y="14.5" width="2" height="12" rx="1" fill="#f8fafc" opacity="0.45" />
      <rect x="5" y="31.5" width="9" height="2.2" rx="1" fill="#475569" />
    </svg>
  );
}

function NyukinIcon() {
  return (
    <svg
      className="h-10 w-10 shrink-0"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {/* 奥の紙幣 */}
      <rect x="3" y="10" width="25" height="15" rx="2" transform="rotate(-7 3 10)" fill="#a7f3d0" stroke="#059669" strokeWidth="1.3" />
      {/* 手前の紙幣 */}
      <rect x="5" y="13.5" width="26" height="16" rx="2" fill="#10b981" stroke="#047857" strokeWidth="1.4" />
      <rect x="7.5" y="16" width="21" height="11" rx="1" fill="#d1fae5" />
      <circle cx="18" cy="21.5" r="3.8" fill="#10b981" opacity="0.28" stroke="#047857" strokeWidth="1.1" />
      {/* 硬貨（積み上げ） */}
      <ellipse cx="31" cy="30.5" rx="6.2" ry="2.6" fill="#d97706" />
      <rect x="24.8" y="27.2" width="12.4" height="3.3" fill="#f59e0b" />
      <ellipse cx="31" cy="27.2" rx="6.2" ry="2.6" fill="#fcd34d" stroke="#b45309" strokeWidth="1.1" />
      {/* 前面のコイン */}
      <circle cx="29" cy="24.5" r="6.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1.3" />
      <circle cx="29" cy="24.5" r="4.6" fill="none" stroke="#fef3c7" strokeWidth="1" />
      <path d="M26.9 21.8L29 24.4l2.1-2.6M26.8 24.7h4.4M26.8 26.3h4.4M29 24.4v3.4" stroke="#92400e" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BusinessSelectionCards({
  executeKenshin,
  executeTouyu,
  executeHaisou,
  executeNyukin,
  onChangeKenshin,
  onChangeTouyu,
  onChangeHaisou,
  onChangeNyukin,
}: BusinessSelectionCardsProps) {
  const cards: CardConfig[] = [
    {
      id: 'kenshin',
      title: '検針業務を実行する',
      description: '日次設定_検針・ガス検針関連ファイルを作成',
      checked: executeKenshin,
      onChange: onChangeKenshin,
      icon: <KenshinIcon />,
    },
    {
      id: 'touyu',
      title: '灯油業務を実行する',
      description: '日次設定_灯油・灯油関連ファイルを作成',
      checked: executeTouyu,
      onChange: onChangeTouyu,
      icon: <TouyuIcon />,
    },
    {
      id: 'haisou',
      title: 'ガス容器配送業務を実行する',
      description: '配送日次設定・ガス容器配送関連ファイルを作成',
      checked: executeHaisou,
      onChange: onChangeHaisou,
      icon: <HaisouIcon />,
    },
    {
      id: 'nyukin',
      title: '入金業務を実行する',
      description: '入金日次設定・入金関連ファイルを作成',
      checked: executeNyukin,
      onChange: onChangeNyukin,
      icon: <NyukinIcon />,
    },
  ];

  return (
    <div className="mb-3.5 border-b border-slate-200 pb-3.5">
      <div className="mb-2.5 text-[13px] font-bold text-slate-800">
        ■ 実行する業務の選択（チェックを入れた業務のファイルを生成します）
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <label
            key={card.id}
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors select-none ${
              card.checked
                ? 'border-blue-500 bg-blue-50/70 shadow-xs'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className={`mt-0.5 shrink-0 transition-opacity ${card.checked ? 'opacity-100' : 'opacity-65'}`}>
              {card.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 shrink-0 accent-blue-600"
                  checked={card.checked}
                  onChange={(e) => card.onChange(e.target.checked)}
                />
                <span
                  className={`text-[12.5px] leading-snug font-bold ${
                    card.checked ? 'text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {card.title}
                </span>
              </div>
              <p className="mt-1 mb-0 text-[11px] leading-snug text-slate-500">
                {card.description}
              </p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
