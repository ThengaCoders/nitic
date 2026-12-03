import { USER_ROLES } from './constants';

/**
 * Checks whether the user can access a specific route or action.
 * Account Admin has full access to their account resources.
 * Fest Editor only has access to Events management within fests they are invited to.
 */
export function canAccessSection(user, section, context = {}) {
  if (!user) return false;

  // Account Admin has access to all sections in their account
  if (user.role === USER_ROLES.ADMIN) {
    return true;
  }

  // Fest Editor restrictions
  if (user.role === USER_ROLES.EDITOR) {
    // Editor can only access the Editor Access listing or the specific Fest Events page
    if (section === 'editor-access') return true;
    if (section === 'fest-events') {
      const allowedFests = user.editorFests || [];
      return context.festId ? allowedFests.includes(context.festId) : true;
    }
    // Blocked from overview, orders, attendees, team, settings, child event workspace, standalone events, account settings
    return false;
  }

  return false;
}
