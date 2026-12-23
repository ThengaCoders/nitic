import { useParams } from 'react-router-dom';
import { useStandaloneEventQuery } from '../../../hooks/useOrganizerQueries';
import VerifierPassesPanel from '../../../components/verifiers/VerifierPassesPanel';

export default function StandaloneCheckInPage() {
  const { eventId } = useParams();
  const { data: event } = useStandaloneEventQuery(eventId);
  return <VerifierPassesPanel scope={{ type: 'standalone', id: eventId, name: event?.name }} />;
}
