const { asyncHandler } = require('../../utils/httpErrors');
const editorService = require('../../services/organizer/editorService');

const listEditorFests = asyncHandler(async (req, res) => {
  const fests = await editorService.listEditorFests(req.user.id);
  res.status(200).json({
    success: true,
    data: fests
  });
});

const getEditorFest = asyncHandler(async (req, res) => {
  const fest = editorService.getEditorFestDetail(req.fest);
  res.status(200).json({
    success: true,
    data: fest
  });
});

const leaveFest = asyncHandler(async (req, res) => {
  const result = await editorService.leaveFest(req.festMembership.id);
  res.status(200).json({
    success: true,
    data: result
  });
});

module.exports = {
  listEditorFests,
  getEditorFest,
  leaveFest
};
