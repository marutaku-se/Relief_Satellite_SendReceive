import { INPUT_CLASS } from '../styles/uiClasses';

export interface RangeTextValue {
  from: string;
  to: string;
}

interface RangeFilterFieldProps {
  label: string;
  note?: string;
  value: RangeTextValue;
  fromPlaceholder?: string;
  toPlaceholder?: string;
  separator?: string;
  fromSuffix?: string;
  toSuffix?: string;
  inputMode?: 'numeric' | 'text';
  fromAriaLabel?: string;
  toAriaLabel?: string;
  onChange: (next: RangeTextValue) => void;
}

export function RangeFilterField({
  label,
  note,
  value,
  fromPlaceholder = '開始',
  toPlaceholder = '終了',
  separator = '〜',
  fromSuffix,
  toSuffix,
  inputMode = 'numeric',
  fromAriaLabel,
  toAriaLabel,
  onChange,
}: RangeFilterFieldProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-slate-200 bg-slate-50/70 px-3 py-1 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex shrink-0 items-center justify-between gap-2 sm:w-28">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        {note && <span className="text-[11px] text-slate-500 sm:hidden">{note}</span>}
      </div>
      <div className="flex flex-1 items-center gap-2 sm:max-w-md">
        <div className="flex flex-1 items-center gap-1">
          <input
            type="text"
            inputMode={inputMode}
            aria-label={fromAriaLabel ?? `${label} 範囲開始`}
            className={INPUT_CLASS}
            value={value.from}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            placeholder={fromPlaceholder}
          />
          {fromSuffix && (
            <span className="shrink-0 text-xs font-medium text-slate-600">{fromSuffix}</span>
          )}
        </div>
        <span className="shrink-0 font-semibold text-slate-500">{separator}</span>
        <div className="flex flex-1 items-center gap-1">
          <input
            type="text"
            inputMode={inputMode}
            aria-label={toAriaLabel ?? `${label} 範囲終了`}
            className={INPUT_CLASS}
            value={value.to}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
            placeholder={toPlaceholder}
          />
          {toSuffix && (
            <span className="shrink-0 text-xs font-medium text-slate-600">{toSuffix}</span>
          )}
        </div>
      </div>
      {note && <span className="hidden text-[11px] text-slate-500 sm:inline">{note}</span>}
    </div>
  );
}
