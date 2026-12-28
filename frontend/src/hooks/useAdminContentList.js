import { useEffect, useState } from 'react';

export function useAdminContentList(fetchPage, isTrash) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({
    scope: null, rows: [], loading: true, error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setResult({ scope: isTrash, rows: [], loading: true, error: null });

    const load = async () => {
      try {
        const rows = [];
        let page = 1;
        let totalPages = 1;
        do {
          const response = await fetchPage({
            page, limit: 100,
            ...(isTrash ? { status: 'TRASHED' } : {}),
          });
          if (cancelled) return;
          rows.push(...(response.data || []));
          totalPages = Number(response.meta?.totalPages ?? 1);
          page += 1;
        } while (page <= totalPages);
        setResult({
          scope: isTrash,
          rows: rows.filter((row) => isTrash ? Boolean(row.deletedAt) : !row.deletedAt),
          loading: false,
          error: null,
        });
      } catch (err) {
        if (cancelled) return;
        setResult({
          scope: isTrash, rows: [], loading: false,
          error: err.response?.data?.message || 'Failed to load content. Please try again.',
        });
      }
    };

    load();
    return () => { cancelled = true; };
  }, [fetchPage, isTrash, version]);

  return {
    records: result.scope === isTrash ? result.rows : [],
    loading: result.scope !== isTrash || result.loading,
    error: result.scope === isTrash ? result.error : null,
    reload: () => setVersion((value) => value + 1),
  };
}