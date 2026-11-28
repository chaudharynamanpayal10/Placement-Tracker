const fs = require('fs');
const path = require('path');
const { RESUME_DIR } = require('../middleware/uploadMiddleware');

function removeLocalResume(filename) {
  if (!filename) return;
  const safeName = path.basename(filename);
  const fullPath = path.resolve(RESUME_DIR, safeName);
  if (fullPath.startsWith(RESUME_DIR) && fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

function resolveResumePath(filename) {
  if (!filename) return null;
  const safeName = path.basename(filename);
  const fullPath = path.resolve(RESUME_DIR, safeName);
  if (!fullPath.startsWith(RESUME_DIR) || !fs.existsSync(fullPath)) {
    return null;
  }
  return fullPath;
}

module.exports = { removeLocalResume, resolveResumePath };
