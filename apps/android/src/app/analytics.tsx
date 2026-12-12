import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function AnalyticsScreen() {
  return (
    <ScreenShell
      title="Knowledge Analytics"
      subtitle="Evidence-based mastery and performance trends are planned for Phase 6.">
      <PlannedFeature
        phase="Phase 6"
        points={['Strong and weak topics from assessment evidence', 'Learning consistency and revision history']}
      />
      <PlannedFeature
        phase="Phase 5"
        points={['Performance trends stored from assessment attempts']}
      />
    </ScreenShell>
  );
}
