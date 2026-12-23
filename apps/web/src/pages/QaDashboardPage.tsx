import { useEffect, useState } from 'react';
import type { QaStatusDTO } from '@cdsima/shared';
import { FileCheck } from 'lucide-react';
import { Alert, Badge, Card, CardHeader } from '../components/ui/index.js';
import { describePlatformError, fetchQaStatus } from '../features/platform/platformApi.js';

export function QaDashboardPage() {
  const [status, setStatus] = useState<QaStatusDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void fetchQaStatus()
      .then(setStatus)
      .catch((err) => setErrorMsg(describePlatformError(err)));
  }, []);

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex items-center gap-2 mb-2">
          <Badge tone="navy">Admin / Editor RBAC</Badge>
          <FileCheck className="h-4 w-4 text-navy-900" aria-hidden="true" />
        </div>
        <CardHeader
          title="Testing & Quality Assurance Dashboard"
          subtitle="Honest live operational status (no credentials, secrets, or SQL internals exposed)."
        />
        {errorMsg ? <Alert tone="error">{errorMsg}</Alert> : null}
      </Card>

      {status ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card><p className="text-xs text-slate-500">API Status</p><Badge tone="olive" className="mt-1">{status.apiStatus}</Badge></Card>
            <Card><p className="text-xs text-slate-500">MongoDB Live Probe</p><Badge tone={status.databaseConnected ? 'olive' : 'danger'} className="mt-1">{status.databaseConnected ? 'Connected' : 'Disconnected'}</Badge></Card>
            <Card><p className="text-xs text-slate-500">AI Mentor</p><Badge tone={status.aiConfigured ? 'olive' : 'neutral'} className="mt-1">{status.aiConfigured ? 'Configured' : 'Not Configured'}</Badge></Card>
          </div>

          <Card>
            <CardHeader title="Known Blocked Dependencies" />
            {status.knownBlockers.map((b) => (
              <Alert key={b.id} tone="warning" title={b.id}>{b.summary}</Alert>
            ))}
          </Card>

          <Card>
            <CardHeader title="Historical SQL Migrations Inventory (001–008)" subtitle="Preserved read-only; active runtime database is MongoDB 9.0.4 rs0" />
            <div className="space-y-1.5 text-xs">
              {status.migrationsInventory.map((m) => (
                <div key={m.file} className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="font-mono text-navy-900">{m.file}</span>
                  <Badge tone="saffron">Not Executed</Badge>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
