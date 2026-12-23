import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';
import { describePlatformError, fetchImaContent } from '../features/platform/platformApi.js';

export function ImaPage() {
  const [content, setContent] = useState<{
    disclaimer: string;
    academyOverview: Array<{ title: string; detail: string }>;
    armyStructure: Array<{ group: string; items: string }>;
    practiceQuestions: Array<{ id: string; question: string; answer: string }>;
  } | null>(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void fetchImaContent()
      .then(setContent)
      .catch((err) => setErrorMsg(describePlatformError(err)));
  }, []);

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-saffron-600">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">Phase 17</Badge>
          <Badge tone="navy">IMA &amp; Indian Army</Badge>
          <Shield className="h-4 w-4 text-navy-900" aria-hidden="true" />
        </div>
        <CardHeader
          title="Indian Military Academy & Indian Army Knowledge"
          subtitle="Heritage, commissioning pathway, Army structure, officer ethics, and interview awareness."
        />
        {content ? <Alert tone="info">{content.disclaimer}</Alert> : null}
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/defence"><Button variant="outline" size="sm">Open Full Defence Academy</Button></Link>
          <Link to="/ssb/interview"><Button variant="outline" size="sm">Personal Interview Prep</Button></Link>
        </div>
      </Card>

      {content ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.academyOverview.map((item) => (
              <Card key={item.title}>
                <h2 className="font-semibold text-navy-900 mb-1">{item.title}</h2>
                <p className="text-sm text-slate-700">{item.detail}</p>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader title="Indian Army Structure & Officer Values" />
            <div className="space-y-3 text-sm">
              {content.armyStructure.map((s) => (
                <div key={s.group} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="font-semibold text-navy-900">{s.group}</p>
                  <p className="text-slate-700 mt-0.5">{s.items}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Practice Awareness Questions" subtitle="Click reveal to check key stable facts" />
            <div className="space-y-3 text-sm">
              {content.practiceQuestions.map((q) => (
                <div key={q.id} className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="font-medium text-navy-900">{q.question}</p>
                  {revealed[q.id] ? (
                    <p className="mt-2 text-xs text-olive-800 bg-olive-50 p-2 rounded">{q.answer}</p>
                  ) : (
                    <Button variant="outline" size="sm" className="mt-2" onClick={() => setRevealed((p) => ({ ...p, [q.id]: true }))}>
                      Reveal Answer
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : !errorMsg ? (
        <Card><p className="text-sm text-slate-600">Loading IMA &amp; Army knowledge...</p></Card>
      ) : null}
    </div>
  );
}
