export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'N/A';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatCTC = (lpa) => {
  if (lpa === undefined || lpa === null || Number.isNaN(Number(lpa))) return 'Not disclosed';
  return `${Number(lpa).toFixed(1)} LPA`;
};

export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
};

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (Array.isArray(error?.response?.data?.errors) && error.response.data.errors.length > 0) {
    return error.response.data.errors[0].msg || error.response.data.errors[0].message || fallback;
  }
  if (error?.message === 'Network Error') {
    return 'Unable to connect to the server. Make sure the backend API is running.';
  }
  return error?.message || fallback;
};

export const computeProfileCompletion = (profile) => {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.enrollmentNumber),
    Boolean(profile.branch),
    profile.cgpa !== undefined && profile.cgpa !== null && profile.cgpa !== '',
    profile.tenthPercentage !== undefined && profile.tenthPercentage !== null && profile.tenthPercentage !== '',
    profile.twelfthPercentage !== undefined && profile.twelfthPercentage !== null && profile.twelfthPercentage !== '',
    Array.isArray(profile.skills) && profile.skills.length > 0,
    Array.isArray(profile.programmingLanguages) && profile.programmingLanguages.length > 0,
    Array.isArray(profile.projects) && profile.projects.length > 0,
    Boolean(profile.linkedInUrl || profile.githubUrl),
    Boolean(profile.resume?.filename),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
};
