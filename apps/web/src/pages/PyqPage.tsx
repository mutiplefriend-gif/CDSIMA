import { QuestionBankView } from '../features/questions/QuestionBankView.js';

export function PyqPage() {
  return (
    <QuestionBankView
      mode="pyq"
      title="Previous Year Questions (CDS I & II)"
      subtitle="Verified PYQ archive strictly separated from practice questions, with full provenance and answer explanations."
    />
  );
}
