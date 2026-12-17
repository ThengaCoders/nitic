import { createContext, useContext, useMemo } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import {
  useEditorFestQuery,
  useFestEventQuery,
  useFestQuery,
  useStandaloneEventQuery
} from '../hooks/useOrganizerQueries';
import { WORKSPACE_TYPES } from '../utils/constants';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const location = useLocation();
  const params = useParams();

  const { festId: routeFestId, eventId: routeEventId } = params;
  const path = location.pathname;

  const festMatch = path.match(/\/(?:editor\/)?fests\/([^/]+)/);
  const festId = routeFestId || (festMatch ? festMatch[1] : null);

  const eventMatch = path.match(/\/events\/([^/]+)/);
  const standaloneMatch = path.match(/\/standalone-events\/([^/]+)/);
  const eventId =
    routeEventId || (eventMatch ? eventMatch[1] : standaloneMatch ? standaloneMatch[1] : null);

  const isEditorFestRoute = path.startsWith('/app/editor/fests/');
  const isChildEventRoute = path.includes('/events/') && Boolean(festId) && Boolean(eventId);
  const isFestRoute = !isEditorFestRoute && path.startsWith('/app/fests/') && Boolean(festId);
  const isStandaloneRoute = path.startsWith('/app/standalone-events/') && Boolean(eventId);

  const { data: editorFest } = useEditorFestQuery(festId, isEditorFestRoute);
  const { data: ownerFest } = useFestQuery(festId, isFestRoute || isChildEventRoute);
  const { data: childEvent } = useFestEventQuery(festId, eventId, isChildEventRoute);
  const { data: standaloneEvent } = useStandaloneEventQuery(eventId, isStandaloneRoute);

  const workspaceInfo = useMemo(() => {
    // 1. Editor Fest Workspace: /app/editor/fests/:festId/events
    if (isEditorFestRoute) {
      return {
        type: WORKSPACE_TYPES.EDITOR_FEST,
        fest: editorFest || null,
        event: null,
        title: editorFest ? editorFest.name : 'Editor Access',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Editor Access', path: '/app/editor-access' },
          ...(editorFest
            ? [{ label: editorFest.name, path: `/app/editor/fests/${editorFest.id}/events` }]
            : []),
          { label: 'Events' }
        ]
      };
    }

    // 2. Child Event Workspace: /app/fests/:festId/events/:eventId/...
    if (isChildEventRoute) {
      return {
        type: WORKSPACE_TYPES.CHILD_EVENT,
        fest: ownerFest || null,
        event: childEvent || null,
        title: childEvent ? childEvent.name : 'Event Workspace',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Fests', path: '/app/fests' },
          ...(ownerFest
            ? [{ label: ownerFest.name, path: `/app/fests/${ownerFest.id}/overview` }]
            : []),
          ...(childEvent ? [{ label: childEvent.name }] : [])
        ]
      };
    }

    // 3. Fest Workspace: /app/fests/:festId/...
    if (isFestRoute) {
      const section = path.split('/')[4] || 'overview';
      const sectionLabels = {
        overview: 'Overview',
        events: 'Events',
        orders: 'Orders',
        attendees: 'Attendees',
        team: 'Team Settings',
        'check-in': 'Gate Check-in',
        settings: 'Settings'
      };

      return {
        type: WORKSPACE_TYPES.FEST,
        fest: ownerFest || null,
        event: null,
        title: ownerFest ? ownerFest.name : 'Fest Workspace',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Fests', path: '/app/fests' },
          ...(ownerFest
            ? [{ label: ownerFest.name, path: `/app/fests/${ownerFest.id}/overview` }]
            : []),
          ...(sectionLabels[section] ? [{ label: sectionLabels[section] }] : [])
        ]
      };
    }

    // 4. Standalone Event Workspace: /app/standalone-events/:eventId/...
    if (isStandaloneRoute) {
      const section = path.split('/')[4] || 'overview';
      const sectionLabels = {
        overview: 'Overview',
        tickets: 'Tickets',
        orders: 'Orders',
        attendees: 'Attendees',
        'check-in': 'Gate Check-in',
        settings: 'Settings'
      };

      return {
        type: WORKSPACE_TYPES.STANDALONE_EVENT,
        fest: null,
        event: standaloneEvent || null,
        title: standaloneEvent ? standaloneEvent.name : 'Standalone Event',
        breadcrumbs: [
          { label: 'Dashboard', path: '/app/dashboard' },
          { label: 'Standalone Events', path: '/app/standalone-events' },
          ...(standaloneEvent
            ? [
                {
                  label: standaloneEvent.name,
                  path: `/app/standalone-events/${standaloneEvent.id}/overview`
                }
              ]
            : []),
          ...(sectionLabels[section] ? [{ label: sectionLabels[section] }] : [])
        ]
      };
    }

    // 5. Account Workspace (Default)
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
        ...(accountSection !== 'dashboard' && accountLabels[accountSection]
          ? [{ label: accountLabels[accountSection] }]
          : [])
      ]
    };
  }, [
    path,
    isEditorFestRoute,
    isChildEventRoute,
    isFestRoute,
    isStandaloneRoute,
    editorFest,
    ownerFest,
    childEvent,
    standaloneEvent
  ]);

  return <WorkspaceContext.Provider value={workspaceInfo}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
