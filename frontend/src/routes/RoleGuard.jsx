import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockDb } from '../data/mockData';

export default function RoleGuard({ children, requiredSection = 'owner-only' }) {
  const { currentUser } = useAuth();
  const { festId } = useParams();

  // If this is an editor route, ensure user is invited as editor to this fest
  if (requiredSection === 'editor-events') {
    const allowedFests = currentUser?.editorFests || [];
    if (festId && !allowedFests.includes(festId)) {
      return <Navigate to="/app/editor-access" replace />;
    }
    return children;
  }

  // If this is a fest owner route, ensure the user is the owner/creator of the fest
  if (festId && requiredSection === 'owner-only') {
    const fest = mockDb.getFestById(festId);
    // If fest belongs to another account (external fest where user is only an editor)
    if (fest && fest.ownerId && fest.ownerId !== currentUser?.id) {
      if ((currentUser?.editorFests || []).includes(festId)) {
        return <Navigate to={`/app/editor/fests/${festId}/events`} replace />;
      }
      return <Navigate to="/app/editor-access" replace />;
    }
  }

  return children;
}
