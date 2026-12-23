import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ResourceItemDTO } from '@cdsima/shared';
import { ExternalLink, Library } from 'lucide-react';
import { Alert, Badge, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { describePlatformError, fetchResources } from '../features/platform/platformApi.js';

const CLASS_LABEL: Record<ResourceItemDTO['classification'], { label: string; tone: 'olive' | 'info' | 'neutral' }> = {
  official: { label: 'Official', tone: 'olive' },
  educational: { label: 'General Educational', tone: 'info' },
  original_cdsima: { label: 'Original CDSIMA', tone: 'neutral' },
};

export function ResourcesPage() {
  const [items, setItems] = useState<ResourceItemDTO[]>([]);
  const [classFilter, setClassFilter] = useState('');
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void fetchResources({ classification: classFilter || undefined })
      .then(setItems)
      .catch((err) => setErrorMsg(describePlatformError(err)));
  }, [classFilter]);

  const filtered = items.filter((r) =>
    !search.trim() ||
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">Phase 17</Badge>
          <Badge tone="navy">Resource Library</Badge>
          <Library className="h-4 w-4 text-navy-900" aria-hidden="true" />
        </div>
        <CardHeader title="Categorized Resources Library" subtitle="Clearly separating official portals, general educational links, and original CDSIMA modules." />
        <div className="flex flex-wrap gap-2 mt-3">
          <input aria-label="Search resources" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or category..." className="rounded border border-slate-300 px-3 py-1.5 text-sm" />
          <select aria-label="Filter classification" value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm">
            <option value="">All Classifications</option>
            <option value="official">Official</option>
            <option value="educational">General Educational</option>
            <option value="original_cdsima">Original CDSIMA</option>
          </select>
        </div>
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No resources match your filter" description="Clear search or classification filter to view all resources." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((r) => {
            const cls = CLASS_LABEL[r.classification];
            const isInternal = r.url?.startsWith('/');
            return (
              <Card key={r.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h2 className="font-semibold text-navy-900">{r.title}</h2>
                  <Badge tone={cls.tone}>{cls.label}</Badge>
                </div>
                <p className="text-xs text-slate-500 mb-1">{r.category} · {r.resourceType} · {r.source}</p>
                <p className="text-sm text-slate-700">{r.description}</p>
                {r.url ? (
                  isInternal ? (
                    <Link to={r.url} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:underline">
                      Open Module
                    </Link>
                  ) : (
                    <a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:underline">
                      Visit Source <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
