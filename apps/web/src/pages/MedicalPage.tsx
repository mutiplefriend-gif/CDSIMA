import { useEffect, useState } from 'react';
import { ExternalLink, Stethoscope } from 'lucide-react';
import { Alert, Badge, Card, CardHeader } from '../components/ui/index.js';
import { describePlatformError, fetchMedicalGuide } from '../features/platform/platformApi.js';

export function MedicalPage() {
  const [guide, setGuide] = useState<{
    disclaimer: string;
    officialSources: Array<{ title: string; url: string; verifiedOn: string }>;
    sections: Array<{ title: string; summary: string }>;
    faqs: Array<{ q: string; a: string }>;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void fetchMedicalGuide()
      .then(setGuide)
      .catch((err) => setErrorMsg(describePlatformError(err)));
  }, []);

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">Phase 17</Badge>
          <Badge tone="info">Educational Awareness Only</Badge>
          <Stethoscope className="h-4 w-4 text-navy-900" aria-hidden="true" />
        </div>
        <CardHeader
          title="Medical Examination Awareness"
          subtitle="General preparation guidance — never medical diagnosis or fit/unfit determination."
        />
        {guide ? (
          <Alert tone="warning" title="Non-Diagnostic Medical Disclaimer">
            {guide.disclaimer}
          </Alert>
        ) : null}
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
      </Card>

      {guide ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guide.sections.map((s) => (
              <Card key={s.title}>
                <h2 className="font-semibold text-navy-900 mb-1">{s.title}</h2>
                <p className="text-sm text-slate-700">{s.summary}</p>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader title="Authoritative Official Sources" subtitle="Verify all numerical criteria exclusively in official notifications" />
            <div className="space-y-2 text-sm">
              {guide.officialSources.map((src) => (
                <div key={src.url} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <span>{src.title} <span className="text-xs text-slate-500">(verified {src.verifiedOn})</span></span>
                  <a href={src.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-navy-700 font-medium hover:underline">
                    Visit <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Frequently Asked Questions" />
            <div className="space-y-3 text-sm">
              {guide.faqs.map((f) => (
                <div key={f.q} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="font-semibold text-navy-900">{f.q}</p>
                  <p className="text-slate-700 mt-1">{f.a}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : !errorMsg ? (
        <Card><p className="text-sm text-slate-600">Loading medical awareness guide...</p></Card>
      ) : null}
    </div>
  );
}
