import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function TeacherScreen() {
  return (
    <ScreenShell
      title="AI Teacher"
      subtitle="Interactive, structured teaching is planned for Phase 3.">
      <PlannedFeature
        phase="Phase 3"
        points={['Typed lessons with examples and follow-up questions', 'Conversation history in the learner profile']}
      />
      <PlannedFeature
        phase="Phase 8"
        points={['Voice interaction and speech-to-text', 'Diagrams and curated video resources']}
      />
    </ScreenShell>
  );
}
