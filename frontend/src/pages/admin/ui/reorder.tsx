/**
 * Up/down ordering for admin lists whose public page follows an order column.
 * Moving a row swaps it with its visible neighbour and saves the whole list's order
 * (POST /api/admin/<resource>/reorder), so filtered views can't scramble the rest.
 */
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Column } from './layout';
import { IconButton } from './primitives';
import { errorMessage, useAdminList } from '../adminApi';

interface Reorderable { id: number }

export function useReorder<T extends Reorderable>(resource: string, visible: T[], reorder: { mutateAsync: (ids: number[]) => Promise<unknown>; isPending: boolean },
  onError: (msg: string) => void, label: (row: T) => string) {
  // Every row in site order (the default sort), not just this page.
  const all = useAdminList<T>(resource, { page_size: 200 });

  const move = async (row: T, dir: -1 | 1) => {
    const other = visible[visible.findIndex((x) => x.id === row.id) + dir];
    const ids = (all.data?.items ?? []).map((x) => x.id);
    const a = ids.indexOf(row.id), b = other ? ids.indexOf(other.id) : -1;
    if (a < 0 || b < 0) return;
    [ids[a], ids[b]] = [ids[b], ids[a]];
    try { await reorder.mutateAsync(ids); }
    catch (e) { onError(errorMessage(e, 'Reordering failed.')); }
  };

  const column: Column<T> = {
    key: 'move', header: <span className="sr-only">Order</span>, width: 'w-[64px]',
    render: (row) => {
      const i = visible.findIndex((x) => x.id === row.id);
      const busy = reorder.isPending || all.isFetching;
      return (
        <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
          <IconButton label={`Move ${label(row)} up`} disabled={i === 0 || busy} onClick={() => move(row, -1)} className="w-6 h-6 disabled:opacity-30"><ArrowUp size={13} /></IconButton>
          <IconButton label={`Move ${label(row)} down`} disabled={i === visible.length - 1 || busy} onClick={() => move(row, 1)} className="w-6 h-6 disabled:opacity-30"><ArrowDown size={13} /></IconButton>
        </div>
      );
    },
  };
  return { column, busy: reorder.isPending };
}
