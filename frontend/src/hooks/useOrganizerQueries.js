import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { festService } from '../services/festService';
import { festEventService } from '../services/festEventService';
import { standaloneEventService } from '../services/standaloneEventService';
import { editorService } from '../services/editorService';

export const organizerKeys = {
  fests: ['organizer', 'fests'],
  fest: (festId) => ['organizer', 'fests', festId],
  festEvents: (festId) => ['organizer', 'fests', festId, 'events'],
  festOrders: (festId) => ['organizer', 'fests', festId, 'orders'],
  festAttendees: (festId) => ['organizer', 'fests', festId, 'attendees'],
  festMembers: (festId) => ['organizer', 'fests', festId, 'members'],
  festEvent: (festId, eventId) => ['organizer', 'fests', festId, 'events', eventId],
  festEventOrders: (festId, eventId) => ['organizer', 'fests', festId, 'events', eventId, 'orders'],
  festEventAttendees: (festId, eventId) => ['organizer', 'fests', festId, 'events', eventId, 'attendees'],
  standaloneEvents: ['organizer', 'standalone-events'],
  standaloneEvent: (eventId) => ['organizer', 'standalone-events', eventId],
  standaloneOrders: (eventId) => ['organizer', 'standalone-events', eventId, 'orders'],
  standaloneAttendees: (eventId) => ['organizer', 'standalone-events', eventId, 'attendees'],
  editorFests: ['organizer', 'editor', 'fests'],
  editorFest: (festId) => ['organizer', 'editor', 'fests', festId]
};

const defaultRetry = (failureCount, error) => {
  if (error?.status === 401 || error?.status === 403 || error?.status === 404) {
    return false;
  }
  return failureCount < 1;
};

export function useOwnedFestsQuery(enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.fests,
    queryFn: festService.listFests,
    enabled: isAuthenticated && enabled,
    retry: defaultRetry
  });
}

export function useFestQuery(festId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.fest(festId),
    queryFn: () => festService.getFest(festId),
    enabled: isAuthenticated && Boolean(festId) && enabled,
    retry: defaultRetry
  });
}

export function useFestEventsQuery(festId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festEvents(festId),
    queryFn: () => festEventService.listFestEvents(festId),
    enabled: isAuthenticated && Boolean(festId) && enabled,
    retry: defaultRetry
  });
}

export function useFestOrdersQuery(festId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festOrders(festId),
    queryFn: () => festService.getFestOrders(festId),
    enabled: isAuthenticated && Boolean(festId) && enabled,
    retry: defaultRetry
  });
}

export function useFestAttendeesQuery(festId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festAttendees(festId),
    queryFn: () => festService.getFestAttendees(festId),
    enabled: isAuthenticated && Boolean(festId) && enabled,
    retry: defaultRetry
  });
}

export function useFestMembersQuery(festId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festMembers(festId),
    queryFn: () => festService.listMembers(festId),
    enabled: isAuthenticated && Boolean(festId) && enabled,
    retry: defaultRetry
  });
}

export function useFestEventQuery(festId, eventId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festEvent(festId, eventId),
    queryFn: () => festEventService.getFestEvent(festId, eventId),
    enabled: isAuthenticated && Boolean(festId) && Boolean(eventId) && enabled,
    retry: defaultRetry
  });
}

export function useFestEventOrdersQuery(festId, eventId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festEventOrders(festId, eventId),
    queryFn: () => festEventService.getFestEventOrders(festId, eventId),
    enabled: isAuthenticated && Boolean(festId) && Boolean(eventId) && enabled,
    retry: defaultRetry
  });
}

export function useFestEventAttendeesQuery(festId, eventId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.festEventAttendees(festId, eventId),
    queryFn: () => festEventService.getFestEventAttendees(festId, eventId),
    enabled: isAuthenticated && Boolean(festId) && Boolean(eventId) && enabled,
    retry: defaultRetry
  });
}

export function useStandaloneEventsQuery(enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.standaloneEvents,
    queryFn: standaloneEventService.listStandaloneEvents,
    enabled: isAuthenticated && enabled,
    retry: defaultRetry
  });
}

export function useStandaloneEventQuery(eventId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.standaloneEvent(eventId),
    queryFn: () => standaloneEventService.getStandaloneEvent(eventId),
    enabled: isAuthenticated && Boolean(eventId) && enabled,
    retry: defaultRetry
  });
}

export function useStandaloneEventOrdersQuery(eventId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.standaloneOrders(eventId),
    queryFn: () => standaloneEventService.getStandaloneEventOrders(eventId),
    enabled: isAuthenticated && Boolean(eventId) && enabled,
    retry: defaultRetry
  });
}

export function useStandaloneEventAttendeesQuery(eventId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.standaloneAttendees(eventId),
    queryFn: () => standaloneEventService.getStandaloneEventAttendees(eventId),
    enabled: isAuthenticated && Boolean(eventId) && enabled,
    retry: defaultRetry
  });
}

export function useEditorFestsQuery(enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.editorFests,
    queryFn: editorService.listEditorFests,
    enabled: isAuthenticated && enabled,
    retry: defaultRetry
  });
}

export function useEditorFestQuery(festId, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: organizerKeys.editorFest(festId),
    queryFn: () => editorService.getEditorFest(festId),
    enabled: isAuthenticated && Boolean(festId) && enabled,
    retry: defaultRetry
  });
}
