import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function LearningScreen() {
  return (
    <ScreenShell
      title="My Learning"
      subtitle="Subjects, units, chapters and topics will appear here.">
      <PlannedFeature
        phase="Phase 2"
        points={['Create and manage subjects', 'Store units, chapters and topics']}
      />
      <PlannedFeature
        phase="Phase 4"
        points={['Import a syllabus and review extracted topics', 'Approve a dependency-ordered roadmap']}
      />
      <PlannedFeature
        phase="Phase 6"
        points={['Topic mastery backed by evidence', 'Completed and pending lessons']}
      />
    </ScreenShell>
  );
}
