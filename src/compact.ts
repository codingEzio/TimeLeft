import { rangeLabel, TIME_RANGES, unitLabel } from "./engine/index.ts";
import { amountInUnit, displayedMs, snapshot } from "./engine/time.js";
import type { Language } from "./model.ts";

export const compactCopy = {
  en: {
    options: "Clock options",
    range: "Range",
    zone: "Time zone",
    local: "Device time zone",
    all: "Show all ranges",
    unavailable: "Add a birth date and lifespan",
  },
  "zh-Hant": {
    options: "時鐘選項",
    range: "範圍",
    zone: "時區",
    local: "裝置時區",
    all: "顯示所有範圍",
    unavailable: "請設定生日與壽命",
  },
  "zh-Hans": {
    options: "时钟选项",
    range: "范围",
    zone: "时区",
    local: "设备时区",
    all: "显示所有范围",
    unavailable: "请设置生日与寿命",
  },
};

type Clock = {
  range: string;
  timeZone: "local" | "UTC";
  language: Language;
  direction: "remaining" | "elapsed";
  birthDate: string | null;
  lifeHorizonAge: number;
  unit: string | undefined;
};

export function mountCompactClock(host: HTMLElement) {
  const label = host.querySelector<HTMLElement>("#reading-label")!;
  const reading = host.querySelector<HTMLElement>("#reading")!;
  const progress = host.querySelector<HTMLProgressElement>("#progress")!;
  const bounds = host.querySelector<HTMLElement>("#bounds")!;
  let clock: Clock | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let dateFormat: Intl.DateTimeFormat;
  let numberFormat: Intl.NumberFormat;
  let zone: string;
  let lastBounds: number | undefined;
  function refresh() {
    clearTimeout(timer);
    if (!clock || host.hidden || document.hidden) return;
    const now = Date.now();
    const { range, direction, language } = clock;
    const row = snapshot(now, clock, zone).find(({ id }) => id === range)!;
    const unit = clock.unit ??
      TIME_RANGES.find(({ id }) => id === range)!.defaultUnit;
    if (row.unknown) {
      reading.textContent = "—";
      progress.hidden = true;
      bounds.textContent = compactCopy[language].unavailable;
    } else {
      reading.textContent = `${
        numberFormat.format(amountInUnit(displayedMs(row, direction), unit))
      } ${unitLabel(language, unit)}`;
      progress.value = direction === "elapsed" ? row.progress : row.ratio;
      progress.hidden = false;
      if (lastBounds !== row.startMs) {
        lastBounds = row.startMs;
        bounds.textContent = `${dateFormat.format(row.startMs)} – ${
          dateFormat.format(row.endMs)
        } · ${zone}`;
      }
    }
    const interval = range === "second" ? 100 : 1000;
    timer = setTimeout(refresh, interval - (now % interval));
  }
  document.addEventListener("visibilitychange", refresh);
  return {
    update(next: Clock, directionLabel: string) {
      clock = next;
      zone = next.timeZone === "local"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : next.timeZone;
      numberFormat = new Intl.NumberFormat(next.language, {
        maximumFractionDigits: next.range === "second" ? 0 : 2,
      });
      dateFormat = new Intl.DateTimeFormat(next.language, {
        timeZone: zone,
        dateStyle: "medium",
        timeStyle: "medium",
      });
      label.textContent = `${
        rangeLabel(next.language, next.range)
      } · ${directionLabel}`;
      progress.setAttribute("aria-label", label.textContent);
      lastBounds = undefined;
      refresh();
    },
  };
}
