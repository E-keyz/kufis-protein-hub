import { useCallback, useEffect, useMemo, useState } from "react";
import { MousePointerClick, RefreshCw } from "lucide-react";
import { WhatsAppIcon } from "../components/Brand";
import { SOURCE_LABEL, fetchWhatsAppClicks } from "../lib/track";

const DAYS = 14;
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const fmtDay = (d) => d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });
const plural = (n) => `${n.toLocaleString("en-NG")} click${n === 1 ? "" : "s"}`;

/** WhatsApp button clicks: totals, a 14-day chart and which buttons people use. */
export default function WhatsAppClicks() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hover, setHover] = useState(null); // index of the bar under the pointer / focus

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setData(await fetchWhatsAppClicks(30));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    if (!data) return null;
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() - (DAYS - 1 - i));
      return { date: d, key: dayKey(d), count: 0 };
    });
    const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
    const bySource = {};
    let today = 0;
    let week = 0;
    const weekStart = new Date(start);
    weekStart.setDate(weekStart.getDate() - 6);
    for (const r of data.rows) {
      const t = new Date(r.created_at);
      const k = dayKey(t);
      if (byKey[k]) byKey[k].count += 1;
      if (t >= start) today += 1;
      if (t >= weekStart) week += 1;
      bySource[r.source || "other"] = (bySource[r.source || "other"] || 0) + 1;
    }
    const sources = Object.entries(bySource)
      .map(([source, count]) => ({ source, label: SOURCE_LABEL[source] || source, count }))
      .sort((a, b) => b.count - a.count);
    return { days, today, week, month: data.rows.length, total: data.total, sources, max: Math.max(1, ...days.map((d) => d.count)) };
  }, [data]);

  const tiles = stats
    ? [
        { label: "Today", value: stats.today },
        { label: "Last 7 days", value: stats.week },
        { label: "Last 30 days", value: stats.month },
        { label: "All time", value: stats.total },
      ]
    : [];

  return (
    <section className="mt-8 rounded-[28px] bg-white p-5 shadow-tile ring-1 ring-line sm:p-7" aria-labelledby="wa-clicks-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#1FA855] text-white">
            <WhatsAppIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 id="wa-clicks-title" className="font-display text-2xl text-ink">
              WhatsApp clicks
            </h2>
            <p className="text-sm text-ink-soft">Each time a shopper taps a WhatsApp button on the site.</p>
          </div>
        </div>
        <button onClick={load} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft ring-1 ring-line hover:text-navy hover:ring-navy disabled:opacity-60">
          <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && <p className="mt-5 rounded-2xl bg-[#FCE4E1] p-4 text-sm text-[#A3261F]">Clicks couldn't load: {error}</p>}

      {!stats && !error ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-mist-soft" />
      ) : stats ? (
        <div className={busy ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Headline numbers */}
          <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {tiles.map((t) => (
              <div key={t.label} className="rounded-2xl bg-shell px-4 py-3.5">
                <dt className="text-sm text-ink-soft">{t.label}</dt>
                <dd className="mt-0.5 font-display text-3xl text-ink">{t.value.toLocaleString("en-NG")}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            {/* Clicks per day: one series, so the title names it and there's no legend box */}
            <figure>
              <figcaption className="text-sm font-semibold text-ink">Clicks per day, last {DAYS} days</figcaption>
              <div className="relative mt-3">
                <div className="flex h-40 items-end gap-[2px] border-b border-line" onPointerLeave={() => setHover(null)}>
                  {stats.days.map((d, i) => {
                    const h = d.count ? Math.max(4, (d.count / stats.max) * 100) : 0;
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onPointerEnter={() => setHover(i)}
                        onFocus={() => setHover(i)}
                        onBlur={() => setHover(null)}
                        aria-label={`${fmtDay(d.date)}: ${plural(d.count)}`}
                        className="group relative flex h-full flex-1 items-end focus:outline-none"
                      >
                        <span
                          className={`block w-full rounded-t-[4px] transition-colors ${hover === i ? "bg-navy" : "bg-navy-light"} ${d.count ? "" : "h-0"}`}
                          style={{ height: `${h}%` }}
                        />
                      </button>
                    );
                  })}
                </div>
                {hover !== null && (
                  <div
                    className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-center text-white shadow-lift"
                    style={{ left: `${((hover + 0.5) / DAYS) * 100}%` }}
                    role="status"
                  >
                    <span className="block text-base font-bold">{plural(stats.days[hover].count)}</span>
                    <span className="block text-xs text-white/70">{fmtDay(stats.days[hover].date)}</span>
                  </div>
                )}
                <div className="mt-1.5 flex justify-between text-xs text-ink-faint">
                  <span>{fmtDay(stats.days[0].date)}</span>
                  <span>Today</span>
                </div>
              </div>
              {/* The same numbers as a table, for screen readers */}
              <table className="sr-only">
                <caption>WhatsApp clicks per day</caption>
                <tbody>
                  {stats.days.map((d) => (
                    <tr key={d.key}>
                      <th scope="row">{fmtDay(d.date)}</th>
                      <td>{d.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </figure>

            {/* Which buttons: a labelled table with a bar per row */}
            <div>
              <p className="text-sm font-semibold text-ink">Which buttons, last 30 days</p>
              {stats.sources.length === 0 ? (
                <div className="mt-3 flex items-start gap-3 rounded-2xl bg-shell p-4 text-sm text-ink-soft">
                  <MousePointerClick className="mt-0.5 h-5 w-5 shrink-0 text-navy-light" />
                  No clicks yet. Once shoppers start tapping WhatsApp buttons on the site, you'll see which ones they use here.
                </div>
              ) : (
                <table className="mt-3 w-full text-sm">
                  <tbody>
                    {stats.sources.slice(0, 7).map((s) => (
                      <tr key={s.source}>
                        <th scope="row" className="py-1.5 pr-3 text-left font-normal text-ink-soft">
                          {s.label}
                          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-shell" aria-hidden="true">
                            <span className="block h-full rounded-full bg-navy-light" style={{ width: `${(s.count / stats.sources[0].count) * 100}%` }} />
                          </span>
                        </th>
                        <td className="w-12 py-1.5 text-right font-semibold text-ink">{s.count.toLocaleString("en-NG")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
