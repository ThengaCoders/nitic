import { useParams } from 'react-router-dom';
import { useFestQuery } from '../../../hooks/useOrganizerQueries';
import VerifierPassesPanel from '../../../components/verifiers/VerifierPassesPanel';

export default function FestCheckInPage() {
  const { festId } = useParams();
  const { data: fest } = useFestQuery(festId);
  return <VerifierPassesPanel scope={{ type: 'fest', id: festId, name: fest?.name }} />;
}
