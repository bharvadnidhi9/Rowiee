import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function SettingsScreen() {
  return (
    <ScreenShell
      title="Settings"
      subtitle="Configuration will be added as the corresponding backend features land.">
      <PlannedFeature
        phase="Phase 2"
        points={['Secure session token storage', 'Learning preferences synced with the backend']}
      />
      <PlannedFeature
        phase="Phase 3"
        points={['Provider and model selection read from backend capabilities', 'No API keys stored in the app']}
      />
    </ScreenShell>
  );
}
