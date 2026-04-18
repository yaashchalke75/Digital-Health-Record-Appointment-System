import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

function pagesAround(page, pages, span = 1) {
  const set = new Set([1, pages, page]);
  for (let d = 1; d <= span; d++) {
    set.add(page - d);
    set.add(page + d);
  }
  const cleaned = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (i > 0 && cleaned[i] - cleaned[i - 1] > 1) out.push("…");
    out.push(cleaned[i]);
  }
  return out;
}

export default function Pagination({
  page,
  pages,
  total,
  limit,
  onPage,
  onLimit,
  limits = [10, 25, 50],
}) {
  if (pages <= 1 && total <= limits[0]) return null;
  const items = pagesAround(page, pages, 1);
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-4 mt-2 border-t border-slate-100">
      <div className="text-xs text-slate-500">
        {total === 0 ? "No results" : <>Showing <b>{from}</b>–<b>{to}</b> of <b>{total}</b></>}
      </div>
      <div className="flex items-center gap-4 flex-wrap">
        {onLimit && (
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Rows
            <select
              value={limit}
              onChange={(e) => onLimit(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white text-slate-700 text-sm px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            >
              {limits.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPage(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="btn-ghost !px-2 !py-1.5 disabled:opacity-40"
            aria-label="Previous page"
          >
            <FiChevronLeft />
          </button>
          {items.map((p, i) =>
            p === "…" ? (
              <span key={`e${i}`} className="px-2 text-slate-400 text-sm">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPage(p)}
                className={`min-w-8 h-8 px-2 rounded-lg text-sm font-semibold transition ${
                  p === page
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() => onPage(Math.min(pages, page + 1))}
            disabled={page >= pages}
            className="btn-ghost !px-2 !py-1.5 disabled:opacity-40"
            aria-label="Next page"
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
