import { Link } from 'react-router-dom';
import { ArrowLeft, CheckSquare, Layers } from 'lucide-react';
import type { NavItemConfig } from '../config/navigation.js';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';

export interface ModuleBlueprintPageProps {
  item: NavItemConfig;
}

export function ModuleBlueprintPage({ item }: ModuleBlueprintPageProps) {
  const Icon = item.icon;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-olive-700">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge tone="navy">Module #{item.number}</Badge>
          <Badge tone={item.officialClassification === 'Official' ? 'olive' : 'neutral'}>
            {item.officialClassification}
          </Badge>
          <Badge tone="neutral">Preview</Badge>
        </div>

        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-navy-900 p-2.5 text-white shrink-0">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-navy-900">{item.label}</h1>
            <p className="mt-1.5 text-slate-600 max-w-2xl leading-relaxed">{item.description}</p>
          </div>
        </div>

        <Alert tone="info" title="Module Availability" className="mt-5">
          This module outline is available for syllabus planning. No unverified lessons,
          questions, or progress figures are displayed here. Reference code:{' '}
          <code>{item.syllabusPrefix}</code>.
        </Alert>
      </Card>

      <Card>
        <CardHeader
          title="Sub-modules & Scope"
          subtitle="Structured outline for CDS, SSB, and IMA preparation"
          action={<Layers className="h-5 w-5 text-slate-400" aria-hidden="true" />}
        />
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {item.subItems.map((sub) => (
            <li
              key={sub}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
            >
              <CheckSquare className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{sub}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
