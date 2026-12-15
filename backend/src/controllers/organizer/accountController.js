const { asyncHandler } = require('../../utils/httpErrors');
const accountService = require('../../services/organizer/accountService');

const updateProfile = asyncHandler(async (req, res) => {
  const user = await accountService.updateProfile(req.user.id, req.body || {});
  res.status(200).json({
    success: true,
    data: user
  });
});

const updatePassword = asyncHandler(async (req, res) => {
  const result = await accountService.updatePassword(req.user.id, req.body || {});
  res.status(200).json({
    success: true,
    data: result
  });
});

module.exports = {
  updateProfile,
  updatePassword
};
