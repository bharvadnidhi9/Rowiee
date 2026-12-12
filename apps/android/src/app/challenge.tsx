import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function ChallengeScreen() {
  return (
    <ScreenShell
      title="Challenge of the Week"
      subtitle="Generated from learning progress in Phase 7.">
      <PlannedFeature
        phase="Phase 7"
        points={['Review and accept a weekly challenge', 'Task checklist, submission and feedback']}
      />
      <PlannedFeature
        phase="Phase 7"
        points={['Challenge history stored in the learner profile']}
      />
    </ScreenShell>
  );
}
