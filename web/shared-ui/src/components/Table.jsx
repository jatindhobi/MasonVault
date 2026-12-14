import React from 'react';

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

/**
 * Clean minimalist data table with subtle hairline dividers.
 */
export function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'No records found.',
  loading = false,
  className = '',
}) {
  return (
    <div
      className={`w-full overflow-x-auto rounded-2xl border border-navy/10 bg-white shadow-soft ${className}`.trim()}
    >
      <table className="min-w-full divide-y divide-navy/10 text-sm">
        <thead className="bg-cream-50">
          <tr>
            {columns.map((col) => {
              const alignCls = ALIGN_CLASSES[col.align] || ALIGN_CLASSES.left;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy/60 ${alignCls}`}
                >
                  {col.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-navy/8 bg-white text-navy">
          {loading ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="px-5 py-10 text-center text-sm text-navy/60"
              >
                Loading records...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="px-5 py-10 text-center text-sm text-navy/55"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => {
              const resolvedKey =
                typeof rowKey === 'function'
                  ? rowKey(row, rowIndex)
                  : row[rowKey] ?? rowIndex;

              return (
                <tr
                  key={resolvedKey}
                  className="transition-colors hover:bg-cream-50/70"
                >
                  {columns.map((col) => {
                    const alignCls = ALIGN_CLASSES[col.align] || ALIGN_CLASSES.left;
                    return (
                      <td
                        key={col.key}
                        className={`whitespace-nowrap px-5 py-4 ${alignCls}`}
                      >
                        {col.render ? col.render(row, rowIndex) : row[col.key]}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
