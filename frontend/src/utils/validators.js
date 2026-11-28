export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

export const isValidPhone = (phone) => /^[0-9+\-\s]{10,15}$/.test(String(phone || '').trim());

export const isValidUrl = (url) => {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateStudentRegistration = (form) => {
  const errors = {};
  if (!form.name?.trim() || form.name.trim().length < 2) errors.name = 'Full name is required (min 2 characters).';
  if (!isValidEmail(form.email)) errors.email = 'Enter a valid email address.';
  if (!form.password || form.password.length < 6) errors.password = 'Password must be at least 6 characters.';
  if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  if (!isValidPhone(form.phone)) errors.phone = 'Enter a valid 10-15 digit phone number.';
  if (!form.rollNumber?.trim()) errors.rollNumber = 'University/College roll number is required.';
  if (!form.branch?.trim()) errors.branch = 'Branch is required.';
  const sem = Number(form.currentSemester);
  if (!sem || sem < 1 || sem > 8) errors.currentSemester = 'Semester must be between 1 and 8.';
  const yr = Number(form.passingYear);
  if (!yr || yr < 2020 || yr > 2035) errors.passingYear = 'Enter a valid passing year.';
  return errors;
};

export const validateStudentProfile = (form) => {
  const errors = {};
  const cgpa = Number(form.cgpa);
  if (form.cgpa === '' || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.cgpa = 'CGPA must be between 0 and 10.';
  }
  const tenth = Number(form.tenthPercentage);
  if (form.tenthPercentage === '' || Number.isNaN(tenth) || tenth < 0 || tenth > 100) {
    errors.tenthPercentage = '10th percentage must be between 0 and 100.';
  }
  const twelfth = Number(form.twelfthPercentage);
  if (form.twelfthPercentage === '' || Number.isNaN(twelfth) || twelfth < 0 || twelfth > 100) {
    errors.twelfthPercentage = '12th percentage must be between 0 and 100.';
  }
  if (Number(form.activeBacklogs) < 0) errors.activeBacklogs = 'Active backlogs cannot be negative.';
  if (Number(form.totalBacklogs) < Number(form.activeBacklogs)) {
    errors.totalBacklogs = 'Total backlogs cannot be less than active backlogs.';
  }
  if (!isValidUrl(form.linkedInUrl)) errors.linkedInUrl = 'Enter a valid http(s) LinkedIn URL.';
  if (!isValidUrl(form.githubUrl)) errors.githubUrl = 'Enter a valid http(s) GitHub URL.';
  return errors;
};
