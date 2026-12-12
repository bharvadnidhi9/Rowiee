import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function ExamsScreen() {
  return (
    <ScreenShell
      title="Examination Centre"
      subtitle="Quizzes, chapter tests and mock examinations will appear here.">
      <PlannedFeature
        phase="Phase 5"
        points={['Objective questions with deterministic checking', 'Rubric-based evaluation for open answers']}
      />
      <PlannedFeature
        phase="Phase 6"
        points={['Weak-topic analysis from stored attempts', 'Revision recommendations']}
      />
    </ScreenShell>
  );
}
