import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CUSTOMER_SEARCH_FIELD_OPTIONS,
  DELIVERY_AREA_OPTIONS,
  POLY_CAN_SIZE_OPTIONS,
  PREFERRED_DATE_OPTIONS,
  PREFERRED_TIME_SLOT_OPTIONS,
  TOUYU_ORDER_STATUS_OPTIONS,
  TRUCK_OPTIONS,
  calculateOrderTotalLiters,
  formatFuelMethodLabel,
  summarizeTouyuOrders,
} from '../../../shared/touyuOrder';
import type {
  CustomerSearchField,
  CustomerSearchHit,
  DbConnectionConfig,
  TouyuFuelMethod,
  TouyuOrderChannel,
  TouyuOrderRecord,
  TouyuOrderStatus,
} from '../../../shared/types';
import {
  BTN_GHOST,
  BTN_GHOST_SM,
  BTN_SECONDARY,
  CARD_CLASS,
  CODE_CHIP_CLASS,
  INPUT_CLASS,
} from '../styles/uiClasses';

interface TouyuOrderPanelProps {
  dbConfig: DbConnectionConfig;
  isActive: boolean;
}

const DEFAULT_ESTIMATED_LITERS = '150';
const DEFAULT_SPECIFIED_LITERS = '100';
const DEFAULT_POLY_CAN_COUNT = '2';

export function TouyuOrderPanel({ dbConfig, isActive }: TouyuOrderPanelProps) {
  // 左ペイン：顧客検索・入力フォーム状態
  const [channel, setChannel] = useState<TouyuOrderChannel>('電話');
  const [searchField, setSearchField] = useState<CustomerSearchField>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CustomerSearchHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchHit | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerKana, setCustomerKana] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');

  const [fuelMethod, setFuelMethod] = useState<TouyuFuelMethod>('home_full');
  const [estimatedLiters, setEstimatedLiters] = useState(DEFAULT_ESTIMATED_LITERS);
  const [specifiedLiters, setSpecifiedLiters] = useState(DEFAULT_SPECIFIED_LITERS);
  const [polyCanSizeL, setPolyCanSizeL] = useState<number>(18);
  const [polyCanCount, setPolyCanCount] = useState(DEFAULT_POLY_CAN_COUNT);

  const [preferredDate, setPreferredDate] = useState<string>(PREFERRED_DATE_OPTIONS[0]);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(
    PREFERRED_TIME_SLOT_OPTIONS[1],
  );
  const [memo, setMemo] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // 右ペイン：注文一覧・フィルタ状態
  const [orders, setOrders] = useState<TouyuOrderRecord[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | TouyuOrderStatus>('all');
  const [areaFilter, setAreaFilter] = useState('');
  const [listKeyword, setListKeyword] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchReqIdRef = useRef(0);

  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await window.electronAPI.listTouyuOrders(dbConfig);
      if (res.ok) {
        setOrders(res.data);
      } else {
        setOrdersError(res.error);
      }
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoadingOrders(false);
    }
  }, [dbConfig]);

  // タブ表示時および接続先変更時に本日分の注文一覧を自動取得
  useEffect(() => {
    if (!isActive) {
      return;
    }
    let cancelled = false;
    setIsLoadingOrders(true);
    setOrdersError(null);

    void window.electronAPI
      .listTouyuOrders(dbConfig)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setOrders(res.data);
        } else {
          setOrdersError(res.error);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setOrdersError(error instanceof Error ? error.message : String(error));
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingOrders(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isActive, dbConfig.serverRaw, dbConfig.database]);

  const executeCustomerSearch = useCallback(
    async (queryText: string, field: CustomerSearchField) => {
      const trimmed = queryText.trim();
      if (!trimmed) {
        setSearchResults([]);
        setSearchError(null);
        setIsDropdownOpen(false);
        setIsSearching(false);
        return;
      }

      const reqId = ++searchReqIdRef.current;
      setIsSearching(true);
      setSearchError(null);
      try {
        const res = await window.electronAPI.searchCustomersForTouyuOrder(
          dbConfig,
          trimmed,
          field,
        );
        if (reqId !== searchReqIdRef.current) return;
        if (res.ok) {
          setSearchResults(res.data);
          setIsDropdownOpen(true);
        } else {
          setSearchResults([]);
          setSearchError(res.error);
          setIsDropdownOpen(true);
        }
      } catch (error) {
        if (reqId !== searchReqIdRef.current) return;
        setSearchResults([]);
        setSearchError(error instanceof Error ? error.message : String(error));
        setIsDropdownOpen(true);
      } finally {
        if (reqId === searchReqIdRef.current) {
          setIsSearching(false);
        }
      }
    },
    [dbConfig],
  );

  // 300ms デバウンスでリアルタイム顧客検索
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      searchReqIdRef.current += 1;
      setSearchResults([]);
      setSearchError(null);
      setIsDropdownOpen(false);
      setIsSearching(false);
      return;
    }

    const timer = window.setTimeout(() => {
      void executeCustomerSearch(trimmed, searchField);
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchQuery, searchField, executeCustomerSearch]);

  // 外側クリックで候補リストを閉じる
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const handleSelectCustomer = (hit: CustomerSearchHit) => {
    setSelectedCustomer(hit);
    setCustomerName(hit.kokyakuKanji);
    setCustomerKana(hit.kokyakuKana);
    setPhone(hit.phone1 || hit.phone2);
    setAddress(`${hit.address1}${hit.address2}`.trim());
    if (hit.tankCapacityL && hit.tankCapacityL > 0) {
      setEstimatedLiters(String(hit.tankCapacityL));
    }
    setIsDropdownOpen(false);
    setSubmitFeedback(null);
  };

  const handleClearCustomerSelection = () => {
    setSelectedCustomer(null);
    setCustomerKana('');
  };

  const handleClearForm = () => {
    setChannel('電話');
    setSearchQuery('');
    setSearchResults([]);
    setSearchError(null);
    setIsDropdownOpen(false);
    setSelectedCustomer(null);
    setCustomerName('');
    setCustomerKana('');
    setPhone('');
    setAddress('');
    setArea('');
    setFuelMethod('home_full');
    setEstimatedLiters(DEFAULT_ESTIMATED_LITERS);
    setSpecifiedLiters(DEFAULT_SPECIFIED_LITERS);
    setPolyCanSizeL(18);
    setPolyCanCount(DEFAULT_POLY_CAN_COUNT);
    setPreferredDate(PREFERRED_DATE_OPTIONS[0]);
    setPreferredTimeSlot(PREFERRED_TIME_SLOT_OPTIONS[1]);
    setMemo('');
    setSubmitFeedback(null);
  };

  const handleSubmitOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitFeedback(null);

    if (!customerName.trim()) {
      setSubmitFeedback({ ok: false, message: '顧客名を入力してください。' });
      return;
    }
    if (!phone.trim()) {
      setSubmitFeedback({ ok: false, message: '電話番号を入力してください。' });
      return;
    }
    if (!address.trim()) {
      setSubmitFeedback({ ok: false, message: '配達先住所を入力してください。' });
      return;
    }

    const totalLiters = calculateOrderTotalLiters({
      fuelMethod,
      estimatedLiters: fuelMethod === 'home_full' ? Number(estimatedLiters) : null,
      specifiedLiters: fuelMethod === 'home_liter' ? Number(specifiedLiters) : null,
      polyCanSizeL: fuelMethod === 'poly' ? polyCanSizeL : null,
      polyCanCount: fuelMethod === 'poly' ? Number(polyCanCount) : null,
    });

    if (totalLiters <= 0) {
      setSubmitFeedback({ ok: false, message: '給油数量は 0 より大きい値を入力してください。' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await window.electronAPI.createTouyuOrder(dbConfig, {
        kaisyaCode: selectedCustomer ? selectedCustomer.kaisyaCode : 0,
        chikuCode: selectedCustomer ? selectedCustomer.chikuCode : null,
        kokyakuCode: selectedCustomer ? selectedCustomer.kokyakuCode : null,
        edaBangou: selectedCustomer ? selectedCustomer.edaBangou : null,
        channel,
        customerName: customerName.trim(),
        customerKana: customerKana.trim(),
        phone: phone.trim(),
        address: address.trim(),
        area,
        fuelMethod,
        estimatedLiters: fuelMethod === 'home_full' ? Number(estimatedLiters) : null,
        specifiedLiters: fuelMethod === 'home_liter' ? Number(specifiedLiters) : null,
        polyCanSizeL: fuelMethod === 'poly' ? polyCanSizeL : null,
        polyCanCount: fuelMethod === 'poly' ? Number(polyCanCount) : null,
        preferredDate,
        preferredTimeSlot,
        memo: memo.trim(),
      });

      if (!res.ok) {
        setSubmitFeedback({ ok: false, message: res.error });
        return;
      }

      handleClearForm();
      setSubmitFeedback({
        ok: true,
        message: `注文を受付登録しました（受付番号: ${res.data.orderNumber}）`,
      });
      await fetchOrders();
    } catch (error) {
      setSubmitFeedback({
        ok: false,
        message: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateOrder = async (
    id: number,
    patch: { status?: TouyuOrderStatus; assignedTruck?: string },
  ) => {
    setUpdatingOrderId(id);
    setOrdersError(null);
    try {
      const res = await window.electronAPI.updateTouyuOrder(dbConfig, { id, ...patch });
      if (res.ok) {
        setOrders((prev) => prev.map((item) => (item.id === id ? res.data : item)));
      } else {
        setOrdersError(res.error);
      }
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : String(error));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleDeleteOrder = async (order: TouyuOrderRecord) => {
    const confirmed = window.confirm(
      `受付番号「${order.orderNumber}」（${order.customerName}）を削除しますか？`,
    );
    if (!confirmed) return;

    setUpdatingOrderId(order.id);
    setOrdersError(null);
    try {
      const res = await window.electronAPI.deleteTouyuOrder(dbConfig, order.id);
      if (res.ok) {
        setOrders((prev) => prev.filter((item) => item.id !== order.id));
      } else {
        setOrdersError(res.error);
      }
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : String(error));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const kpi = useMemo(() => summarizeTouyuOrders(orders), [orders]);

  const filteredOrders = useMemo(() => {
    const kw = listKeyword.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false;
      }
      if (areaFilter && order.area !== areaFilter) {
        return false;
      }
      if (kw) {
        const haystack = [
          order.orderNumber,
          order.customerName,
          order.customerKana,
          order.phone,
          order.address,
          order.memo,
          order.assignedTruck,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(kw)) {
          return false;
        }
      }
      return true;
    });
  }, [orders, statusFilter, areaFilter, listKeyword]);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
      {/* 左ペイン：新規注文受付フォーム */}
      <section className={`${CARD_CLASS} flex flex-col gap-3.5 self-start`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-50 text-orange-600">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <h2 className="m-0 text-[15px] font-bold text-slate-900">新規注文受付（電話・窓口）</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 text-xs">
              {(['電話', '窓口'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setChannel(item)}
                  className={`cursor-pointer rounded px-2 py-1 font-semibold transition-colors ${
                    channel === item
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <button type="button" className={BTN_GHOST_SM} onClick={handleClearForm}>
              クリア
            </button>
          </div>
        </div>

        <form className="flex flex-col gap-3.5" onSubmit={(e) => void handleSubmitOrder(e)}>
          {/* 1. 顧客検索 */}
          <div ref={searchContainerRef} className="relative flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">1. 顧客検索</span>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                SQL Server 参照
              </span>
            </div>

            <div className="flex gap-1.5">
              <select
                aria-label="検索項目"
                className="h-9 w-[124px] shrink-0 rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-2 focus:outline-blue-300"
                value={searchField}
                onChange={(e) => setSearchField(e.target.value as CustomerSearchField)}
              >
                {CUSTOMER_SEARCH_FIELD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className={INPUT_CLASS}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void executeCustomerSearch(searchQuery, searchField);
                  } else if (e.key === 'Escape') {
                    setIsDropdownOpen(false);
                  }
                }}
                placeholder="顧客コード・漢字名・カナ名・電話・住所"
              />
              <button
                type="button"
                className={`${BTN_SECONDARY} shrink-0 px-3 text-xs`}
                onClick={() => void executeCustomerSearch(searchQuery, searchField)}
                disabled={isSearching || !searchQuery.trim()}
              >
                {isSearching ? '検索中' : '検索'}
              </button>
            </div>

            {/* 顧客検索候補ドロップダウン */}
            {isDropdownOpen && (
              <div className="absolute top-[74px] right-0 left-0 z-30 max-h-64 overflow-y-auto rounded-lg border border-slate-300 bg-white shadow-lg">
                {searchError ? (
                  <div className="px-3 py-2.5 text-xs text-red-700">{searchError}</div>
                ) : searchResults.length === 0 ? (
                  <div className="px-3 py-2.5 text-xs text-slate-500">
                    該当する顧客が見つかりませんでした。
                  </div>
                ) : (
                  <ul className="m-0 divide-y divide-slate-100 p-0 list-none">
                    {searchResults.map((hit) => {
                      const key = `${hit.kaisyaCode}-${hit.chikuCode}-${hit.kokyakuCode}-${hit.edaBangou}`;
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => handleSelectCustomer(hit)}
                            className="flex w-full cursor-pointer flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-blue-50"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-bold text-slate-900">
                                {hit.kokyakuKanji || '（名称なし）'}
                                {hit.kokyakuKana && (
                                  <span className="ml-1.5 text-[11px] font-normal text-slate-500">
                                    {hit.kokyakuKana}
                                  </span>
                                )}
                              </span>
                              <code className={CODE_CHIP_CLASS}>{key}</code>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 text-[11.5px] text-slate-600">
                              <span>TEL: {hit.phone1 || hit.phone2 || '-'}</span>
                              {hit.tankCapacityL && hit.tankCapacityL > 0 ? (
                                <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-orange-700">
                                  タンク: {hit.tankCapacityL}L
                                </span>
                              ) : null}
                            </div>
                            <div className="truncate text-[11.5px] text-slate-500">
                              {hit.address1}
                              {hit.address2}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            {/* 選択中顧客バッジ */}
            {selectedCustomer ? (
              <div className="flex items-center justify-between gap-2 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs text-blue-900">
                <span>
                  紐付顧客:{' '}
                  <strong className="font-mono">
                    {selectedCustomer.kaisyaCode}-{selectedCustomer.chikuCode}-
                    {selectedCustomer.kokyakuCode}-{selectedCustomer.edaBangou}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={handleClearCustomerSelection}
                  className="cursor-pointer font-semibold text-blue-700 hover:underline"
                >
                  解除
                </button>
              </div>
            ) : (
              <div className="text-[11px] text-slate-500">
                顧客未選択時は手入力（会社コード 00 として採番）で登録できます
              </div>
            )}

            {/* 顧客入力欄 */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  顧客名 <span className="text-red-600">*</span>
                </span>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="例: 山田 太郎"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  電話番号 <span className="text-red-600">*</span>
                </span>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="例: 090-1234-5678"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_128px]">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  配達先住所 <span className="text-red-600">*</span>
                </span>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="市区町村・番地・建物名"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">配達エリア</span>
                <select
                  className={INPUT_CLASS}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  <option value="">指定なし</option>
                  {DELIVERY_AREA_OPTIONS.filter(Boolean).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* 2. 給油方法・数量（下部サマリーバーなし） */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-3">
            <span className="text-xs font-bold text-slate-700">2. 給油方法・数量</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFuelMethod('home_full')}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-colors ${
                  fuelMethod === 'home_full'
                    ? 'border-orange-500 bg-orange-50/70 text-orange-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 10h12v10H3z" />
                  <path d="M15 12h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2" />
                  <path d="M6 10V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4" />
                </svg>
                <span className="text-xs font-bold">ホームタンク</span>
                <span className="text-[10.5px] opacity-80">満タン給油</span>
              </button>

              <button
                type="button"
                onClick={() => setFuelMethod('home_liter')}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-colors ${
                  fuelMethod === 'home_liter'
                    ? 'border-orange-500 bg-orange-50/70 text-orange-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20a8 8 0 1 0-8-8" />
                  <path d="M12 12l4-4" />
                </svg>
                <span className="text-xs font-bold">ホームタンク</span>
                <span className="text-[10.5px] opacity-80">リットル指定</span>
              </button>

              <button
                type="button"
                onClick={() => setFuelMethod('poly')}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-colors ${
                  fuelMethod === 'poly'
                    ? 'border-orange-500 bg-orange-50/70 text-orange-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <path d="M3.27 6.96L12 12.01l8.73-5.05" />
                  <path d="M12 22.08V12" />
                </svg>
                <span className="text-xs font-bold">ポリタンク</span>
                <span className="text-[10.5px] opacity-80">18L / 20L缶</span>
              </button>
            </div>

            {fuelMethod === 'home_full' && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800">目安数量（見込計算用）:</span>
                  <span className="text-[10.5px] text-slate-500">
                    ※実数量は配達時にメーター確定
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    aria-label="目安数量"
                    className="h-9 w-20 rounded-md border border-slate-300 bg-white px-2 text-right text-sm font-bold text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-300"
                    value={estimatedLiters}
                    onChange={(e) => setEstimatedLiters(e.target.value)}
                  />
                  <span className="text-xs font-semibold text-slate-600">L (見込)</span>
                </div>
              </div>
            )}

            {fuelMethod === 'home_liter' && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <span className="text-xs font-bold text-slate-800">指定給油数量:</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    aria-label="指定給油数量"
                    className="h-9 w-20 rounded-md border border-slate-300 bg-white px-2 text-right text-sm font-bold text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-300"
                    value={specifiedLiters}
                    onChange={(e) => setSpecifiedLiters(e.target.value)}
                  />
                  <span className="text-xs font-semibold text-slate-600">L</span>
                </div>
              </div>
            )}

            {fuelMethod === 'poly' && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  {POLY_CAN_SIZE_OPTIONS.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPolyCanSizeL(size)}
                      className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        polyCanSizeL === size
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {size}L缶
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    aria-label="ポリタンク本数"
                    className="h-9 w-16 rounded-md border border-slate-300 bg-white px-2 text-right text-sm font-bold text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-300"
                    value={polyCanCount}
                    onChange={(e) => setPolyCanCount(e.target.value)}
                  />
                  <span className="text-xs font-semibold text-slate-600">缶</span>
                </div>
              </div>
            )}
          </div>

          {/* 3. 希望日時・メモ（支払方法なし） */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-3">
            <span className="text-xs font-bold text-slate-700">3. 希望日時・メモ</span>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">希望日</span>
                <select
                  className={INPUT_CLASS}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                >
                  {PREFERRED_DATE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">希望時間帯</span>
                <select
                  className={INPUT_CLASS}
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                >
                  {PREFERRED_TIME_SLOT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">配達メモ</span>
              <textarea
                rows={2}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-[13px] text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-300"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="タンク設置場所・不在時対応などの指示事項"
              />
            </label>
          </div>

          {submitFeedback && (
            <div
              className={`rounded-md border px-3 py-2 text-xs font-semibold ${
                submitFeedback.ok
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-red-300 bg-red-50 text-red-800'
              }`}
            >
              {submitFeedback.message}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-orange-600 px-4 text-sm font-bold text-white shadow-xs transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {isSubmitting ? '登録中...' : '注文を受付登録する'}
          </button>
        </form>
      </section>

      {/* 右ペイン：KPI カード＋フィルタ＋注文一覧 */}
      <div className="flex min-w-0 flex-col gap-3.5">
        {/* KPI 4カード */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <div className={`${CARD_CLASS} flex items-center justify-between gap-2`}>
            <div>
              <div className="text-xs font-semibold text-slate-500">本日受付総数</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {kpi.totalCount} <span className="text-xs font-normal text-slate-500">件</span>
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="6" y="4" width="12" height="16" rx="2" />
                <path d="M9 8h6M9 12h6M9 16h4" />
              </svg>
            </span>
          </div>

          <div className={`${CARD_CLASS} flex items-center justify-between gap-2`}>
            <div>
              <div className="text-xs font-semibold text-slate-500">未配車 (受付済)</div>
              <div className="mt-1 text-2xl font-bold text-orange-600">
                {kpi.unassignedCount} <span className="text-xs font-normal text-slate-500">件</span>
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
          </div>

          <div className={`${CARD_CLASS} flex items-center justify-between gap-2`}>
            <div>
              <div className="text-xs font-semibold text-slate-500">配達中 (タンクローリー)</div>
              <div className="mt-1 text-2xl font-bold text-blue-700">
                {kpi.deliveringCount} <span className="text-xs font-normal text-slate-500">件</span>
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M1 3h15v13H1z" />
                <path d="M16 8h4l3 3v5h-7V8z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </span>
          </div>

          <div className={`${CARD_CLASS} flex items-center justify-between gap-2`}>
            <div>
              <div className="text-xs font-semibold text-slate-500">本日見込総量</div>
              <div className="mt-1 text-2xl font-bold text-emerald-700">
                {kpi.totalLiters} <span className="text-xs font-normal text-slate-500">L</span>
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
            </span>
          </div>
        </div>

        {/* フィルタバー + 一覧テーブル */}
        <section className={`${CARD_CLASS} flex min-w-0 flex-col gap-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', ...TOUYU_ORDER_STATUS_OPTIONS] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                    statusFilter === status
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {status === 'all' ? 'すべて' : status}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="エリア絞込"
                className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-800"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
              >
                <option value="">全エリア</option>
                {DELIVERY_AREA_OPTIONS.filter(Boolean).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="h-8 w-44 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-300"
                value={listKeyword}
                onChange={(e) => setListKeyword(e.target.value)}
                placeholder="注文検索..."
              />
            </div>
          </div>

          {ordersError && (
            <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
              {ordersError}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2 pr-3 whitespace-nowrap">受付番号 / 時刻</th>
                  <th className="py-2 pr-3">顧客・配達先</th>
                  <th className="py-2 pr-3 whitespace-nowrap">注文内容</th>
                  <th className="py-2 pr-3 whitespace-nowrap">希望日時 / 担当車</th>
                  <th className="py-2 text-right whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoadingOrders && orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                      本日の注文データを読み込み中です...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                      該当する灯油注文データはありません。
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const timePart = order.receivedAt.slice(11, 16) || order.receivedAt;
                    const busy = updatingOrderId === order.id;
                    return (
                      <tr key={order.id} className="align-top hover:bg-slate-50/70">
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <div className="font-mono text-xs font-bold text-slate-800">
                            {order.orderNumber}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <span>{timePart}</span>
                            <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-700">
                              {order.channel}
                            </span>
                          </div>
                        </td>

                        <td className="min-w-[200px] py-3 pr-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900">{order.customerName}</span>
                            {order.area && (
                              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                                {order.area}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-600">{order.address}</div>
                          <div className="text-[11px] text-slate-400">TEL: {order.phone}</div>
                          {order.memo && (
                            <div className="mt-1.5 rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11.5px] text-amber-900">
                              メモ: {order.memo}
                            </div>
                          )}
                        </td>

                        <td className="py-3 pr-3 whitespace-nowrap">
                          <div className="font-bold text-slate-900">
                            {formatFuelMethodLabel({
                              fuelMethod: order.fuelMethod,
                              polyCanSizeL: order.polyCanSizeL,
                              polyCanCount: order.polyCanCount,
                            })}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-slate-700">
                            {order.totalLiters}L
                          </div>
                        </td>

                        <td className="py-3 pr-3 whitespace-nowrap">
                          <div className="text-xs text-slate-700">
                            {order.preferredDate} {order.preferredTimeSlot}
                          </div>
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <select
                              aria-label={`${order.orderNumber} 担当車`}
                              disabled={busy}
                              value={order.assignedTruck}
                              onChange={(e) =>
                                void handleUpdateOrder(order.id, {
                                  assignedTruck: e.target.value,
                                })
                              }
                              className="h-7 rounded border border-slate-300 bg-white px-1.5 text-xs text-slate-800"
                            >
                              <option value="">未割当</option>
                              {TRUCK_OPTIONS.filter(Boolean).map((truck) => (
                                <option key={truck} value={truck}>
                                  {truck}
                                </option>
                              ))}
                            </select>
                            <select
                              aria-label={`${order.orderNumber} ステータス`}
                              disabled={busy}
                              value={order.status}
                              onChange={(e) =>
                                void handleUpdateOrder(order.id, {
                                  status: e.target.value as TouyuOrderStatus,
                                })
                              }
                              className="h-7 rounded border border-slate-300 bg-white px-1.5 text-xs font-semibold text-slate-800"
                            >
                              {TOUYU_ORDER_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>

                        <td className="py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDeleteOrder(order)}
                            className={BTN_GHOST}
                          >
                            削除
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
