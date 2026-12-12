import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function OnboardingScreen() {
  return (
    <ScreenShell
      title="Onboarding"
      subtitle="Profile setup arrives with backend authentication.">
      <PlannedFeature
        phase="Phase 1"
        points={['Welcome flow and department selection', 'Learning goals and preferences']}
      />
      <PlannedFeature
        phase="Phase 2"
        points={['Account creation and saved profile', 'Initial knowledge assessment']}
      />
    </ScreenShell>
  );
}
