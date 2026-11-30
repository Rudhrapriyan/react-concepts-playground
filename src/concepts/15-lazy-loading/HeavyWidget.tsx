import { useMemo } from 'react';

/**
 * CONCEPT 15b - the component that gets loaded on demand.
 *
 * In a real app this would be a charting library, a rich text editor, or an
 * admin dashboard. Here it just builds a large list, so there is something
 * worth separating out.
 *
 * Because it is only reachable through React.lazy(), its code is not in the
 * initial bundle. Open the Network tab and click the button on the Lazy Loading
 * page - you will see a new chunk arrive before this renders.
 */
export default function HeavyWidget() {
  // useMemo so the array is built once instead of on every render.
  const rows = useMemo(
    () =>
      Array.from({ length: 250 }, (_, index) => ({
        id: index + 1,
        label: `Row ${index + 1}`,
        score: Math.round(Math.sin(index) * 1000) / 10,
      })),
    [],
  );

  return (
    <div className="panel panel--soft" style={{ margin: 0 }}>
      <span className="badge badge--ok">loaded on demand</span>
      <h3 style={{ margin: '.5rem 0 .25rem' }}>HeavyWidget</h3>
      <p className="muted" style={{ fontSize: '.85rem' }}>
        This component built {rows.length} rows - and, more to the point, this component and its
        dependencies were downloaded as their own JavaScript chunk, only after you asked for them.
      </p>
      <div style={{ maxHeight: 180, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
        <table className="grid">
          <thead>
            <tr>
              <th>#</th>
              <th>Label</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 30).map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td>{row.label}</td>
                <td className="mono">{row.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ fontSize: '.8rem', marginTop: '.4rem' }}>
        (showing the first 30 of {rows.length})
      </p>
    </div>
  );
}
