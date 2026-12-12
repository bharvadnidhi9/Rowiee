import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';

export default function SyllabusScreen() {
  return (
    <ScreenShell
      title="Syllabus Manager"
      subtitle="Upload, extraction and roadmap approval are planned for Phase 4.">
      <PlannedFeature
        phase="Phase 4"
        points={['PDF, DOCX, TXT and image upload with validation', 'Extracted subjects, units and topics for review']}
      />
      <PlannedFeature
        phase="Phase 4"
        points={['Mandatory syllabus vs supplementary material', 'Syllabus coverage tracking']}
      />
    </ScreenShell>
  );
}
