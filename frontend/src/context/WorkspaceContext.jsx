import React, { createContext, useContext, useMemo } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { mockDb } from '../data/mockData';
import { WORKSPACE_TYPES } from '../utils/constants';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const location = useLocation();
  const params = useParams();

  const { festId: routeFestId, eventId: routeEventId } = params;
  const path = location.pathname;

  // Fallback regex parsing to guarantee festId and eventId are always captured even in layout routes
  const festMatch = path.match(/\/(?:editor\/)?fests\/([^/]+)/);
  const festId = routeFestId || (festMatch ? festMatch[1] : null);

  const eventMatch = path.match(/\/events\/([^/]+)/);
  const standaloneMatch = path.match(/\/standalone-events\/([^/]+)/);
  const eventId = routeEventId || (eventMatch ? eventMatch[1] : (standaloneMatch ? standaloneMatch[1] : null));

  const workspaceInfo = useMemo(() => {
    // 1. Editor Fest Workspace: /app/editor/fests/:festId/events
    if (path.startsWith('/app/editor/fests/')) {
      const fest = festId ? mockDb.getFestById(festId) : null;
      return {
        type: WORKSPACE_TYPES.EDITOR_FEST,
        fest,
        event: null,
        title: fest ? fest.name : 'Editor Access',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Editor Access', path: '/app/editor-access' },
          ...(fest ? [{ label: fest.name, path: `/app/editor/fests/${fest.id}/events` }] : []),
          { label: 'Events' }
        ]
      };
    }

    // 2. Child Event Workspace: /app/fests/:festId/events/:eventId/...
    if (path.includes('/events/') && festId && eventId) {
      const fest = mockDb.getFestById(festId);
      const event = mockDb.getChildEventById(eventId);
      return {
        type: WORKSPACE_TYPES.CHILD_EVENT,
        fest,
        event,
        title: event ? event.name : 'Event Workspace',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Fests', path: '/app/fests' },
          ...(fest ? [{ label: fest.name, path: `/app/fests/${fest.id}/overview` }] : []),
          ...(event ? [{ label: event.name }] : [])
        ]
      };
    }

    // 3. Fest Workspace: /app/fests/:festId/...
    if (path.startsWith('/app/fests/') && festId) {
      const fest = mockDb.getFestById(festId);
      const section = path.split('/')[4] || 'overview';
      const sectionLabels = {
        overview: 'Overview',
        events: 'Events',
        orders: 'Orders',
        attendees: 'Attendees',
        team: 'Team Settings',
        settings: 'Settings'
      };

      return {
        type: WORKSPACE_TYPES.FEST,
        fest,
        event: null,
        title: fest ? fest.name : 'Fest Workspace',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Fests', path: '/app/fests' },
          ...(fest ? [{ label: fest.name, path: `/app/fests/${fest.id}/overview` }] : []),
          ...(sectionLabels[section] ? [{ label: sectionLabels[section] }] : [])
        ]
      };
    }

    // 4. Standalone Event Workspace: /app/standalone-events/:eventId/...
    if (path.startsWith('/app/standalone-events/') && eventId) {
      const event = mockDb.getStandaloneEventById(eventId);
      const section = path.split('/')[4] || 'overview';
      const sectionLabels = {
        overview: 'Overview',
        tickets: 'Tickets',
        orders: 'Orders',
        attendees: 'Attendees',
        settings: 'Settings'
      };

      return {
        type: WORKSPACE_TYPES.STANDALONE_EVENT,
        fest: null,
        event,
        title: event ? event.name : 'Standalone Event',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Standalone Events', path: '/app/standalone-events' },
          ...(event ? [{ label: event.name, path: `/app/standalone-events/${event.id}/overview` }] : []),
          ...(sectionLabels[section] ? [{ label: sectionLabels[section] }] : [])
        ]
      };
    }

    // 5. Account Workspace (Default): /app/dashboard, /app/fests, /app/standalone-events, etc.
    const accountSection = path.split('/')[2] || 'dashboard';
    const accountLabels = {
      dashboard: 'Dashboard',
      fests: 'Fests',
      'standalone-events': 'Standalone Events',
      'editor-access': 'Editor Access',
      'account-settings': 'Account Settings'
    };

    return {
      type: WORKSPACE_TYPES.ACCOUNT,
      fest: null,
      event: null,
      title: accountLabels[accountSection] || 'Account',
      breadcrumbs: [
        { label: 'Dashboard', path: '/app/dashboard' },
        ...(accountSection !== 'dashboard' && accountLabels[accountSection] ? [{ label: accountLabels[accountSection] }] : [])
      ]
    };
  }, [path, festId, eventId]);

  return <WorkspaceContext.Provider value={workspaceInfo}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
