import { apiClient } from './apiClient';

export const editorService = {
  listEditorFests: () => apiClient.get('/organizer/editor/fests'),
  getEditorFest: (festId) => apiClient.get(`/organizer/editor/fests/${festId}`),
  leaveFest: (festId) => apiClient.delete(`/organizer/editor/fests/${festId}/leave`)
};
