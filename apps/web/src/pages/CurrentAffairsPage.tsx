import { useParams } from 'react-router-dom';
import { CurrentAffairsAcademy } from '../features/currentAffairs/CurrentAffairsAcademy.js';

export function CurrentAffairsPage() {
  const { section } = useParams<{ section?: string }>();
  return <CurrentAffairsAcademy initialSection={section} />;
}
