import { QuestionBankView } from '../features/questions/QuestionBankView.js';

export function PracticePage() {
  return (
    <QuestionBankView
      mode="practice"
      title="Question Bank & Practice Drills"
      subtitle="Subject-wise, topic-wise, and difficulty-filtered CDS multiple-choice questions with instant explanations."
    />
  );
}
