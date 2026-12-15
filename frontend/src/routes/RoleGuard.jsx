import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEditorFestsQuery, useFestQuery } from '../hooks/useOrganizerQueries';

export default function RoleGuard({ children, requiredSection = 'owner-only' }) {
  const { currentUser } = useAuth();
  const { festId } = useParams();

  const isEditorRoute = requiredSection === 'editor-events';
  const isOwnerRoute = requiredSection === 'owner-only';

  const {
    data: fest,
    isLoading: isFestLoading,
    error: festError
  } = useFestQuery(festId, isOwnerRoute && Boolean(festId));

  const {
    data: editorFests = [],
    isLoading: isEditorLoading
  } = useEditorFestsQuery(isEditorRoute && Boolean(festId));

  if (isEditorRoute) {
    if (isEditorLoading) {
      return (
        <div className="p-8 text-center text-xs text-[#64748B]">
          Verifying editor permissions...
        </div>
      );
    }

    const isAssignedEditor = editorFests.some((f) => f.id === festId);
    if (festId && !isAssignedEditor) {
      return <Navigate to="/app/editor-access" replace />;
    }
    return children;
  }

  if (festId && isOwnerRoute) {
    if (isFestLoading) {
      return (
        <div className="p-8 text-center text-xs text-[#64748B]">
          Verifying fest ownership...
        </div>
      );
    }

    if (festError?.status === 403 || (fest && fest.ownerId !== currentUser?.id)) {
      if ((currentUser?.editorFests || []).includes(festId)) {
        return <Navigate to={`/app/editor/fests/${festId}/events`} replace />;
      }
      return <Navigate to="/app/dashboard" replace />;
    }

    if (festError?.status === 404) {
      return <Navigate to="/app/fests" replace />;
    }
  }

  return children;
}
