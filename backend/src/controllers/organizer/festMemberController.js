const { asyncHandler } = require('../../utils/httpErrors');
const festService = require('../../services/organizer/festService');

const listMembers = asyncHandler(async (req, res) => {
  const members = await festService.listMembers(req.fest.id);
  res.status(200).json({
    success: true,
    data: members
  });
});

const inviteMember = asyncHandler(async (req, res) => {
  const member = await festService.inviteMember(req.fest, req.body || {});
  res.status(201).json({
    success: true,
    data: member
  });
});

const removeMember = asyncHandler(async (req, res) => {
  const result = await festService.removeMember(req.fest.id, req.params.memberId);
  res.status(200).json({
    success: true,
    data: result
  });
});

module.exports = {
  listMembers,
  inviteMember,
  removeMember
};
