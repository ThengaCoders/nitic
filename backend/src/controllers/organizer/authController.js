const { asyncHandler } = require('../../utils/httpErrors');
const authService = require('../../services/organizer/authService');

const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body || {});
  res.status(201).json({
    success: true,
    data: result
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body || {});
  res.status(200).json({
    success: true,
    data: result
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    data: user
  });
});

module.exports = {
  register,
  login,
  me
};
