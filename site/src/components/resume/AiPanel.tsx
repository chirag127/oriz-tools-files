import { Badge } from '@chirag127/oriz-shell/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@chirag127/oriz-shell/ui/card';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { Progress } from '@chirag127/oriz-shell/ui/progress';
import { Textarea } from '@chirag127/oriz-shell/ui/textarea';
import { useState } from 'react';
import { keywordGap, type ResumeData } from '../../lib/resume';

export default function AiPanel({ data }: { data: ResumeData }) {
  const [jd, setJd] = useState('');
  const gap = jd.trim() ? keywordGap(data, jd) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Job-match check</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm italic text-muted-foreground">
          Paste a job description. Keyword-gap runs instantly, offline.
        </p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="jd">Job description</Label>
          <Textarea
            id="jd"
            className="min-h-24"
            value={jd}
            onChange={(e) => {
              setJd(e.target.value);
              try {
                sessionStorage.setItem('oriz-resume:jd', e.target.value);
              } catch {
                /* ignore */
              }
            }}
            placeholder="Paste the target job posting here…"
            rows={6}
          />
        </div>

        {gap && (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <strong>Keyword coverage</strong>
              <span>{gap.score}%</span>
            </div>
            <Progress value={gap.score} aria-label="Keyword coverage" />
            {gap.missing.length > 0 && (
              <>
                <p className="text-sm italic text-muted-foreground">
                  Missing keywords — weave the true ones into your bullets:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {gap.missing.slice(0, 30).map((k) => (
                    <Badge variant="destructive" key={k}>
                      {k}
                    </Badge>
                  ))}
                </div>
              </>
            )}
            {gap.matched.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {gap.matched.slice(0, 20).map((k) => (
                  <Badge variant="secondary" key={k}>
                    {k}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
