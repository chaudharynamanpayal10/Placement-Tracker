/**
 * Authoritative backend eligibility evaluation for a student against a placement drive.
 * Never trust eligibility flags sent from the client.
 */
function checkDriveEligibility(studentProfile, drive, existingApplication = null, options = {}) {
  const reasons = [];
  const checkApplicationWindow = options.checkApplicationWindow !== false;

  if (!studentProfile) {
    return {
      eligible: false,
      reasons: ['Student profile not found. Please complete your academic profile first.'],
      alreadyApplied: Boolean(existingApplication),
      applicationStatus: existingApplication?.status || null,
    };
  }

  if (existingApplication) {
    return {
      eligible: false,
      reasons: [`Already applied to this drive (Status: ${existingApplication.status}).`],
      alreadyApplied: true,
      applicationStatus: existingApplication.status,
    };
  }

  if (checkApplicationWindow) {
    if (drive.status !== 'Active') {
      reasons.push(`Drive is currently ${drive.status} and not accepting applications.`);
    }
    if (drive.applicationDeadline && new Date(drive.applicationDeadline) < new Date()) {
      reasons.push('Application deadline has passed.');
    }
  }

  const criteria = drive.eligibility || {};

  if (
    studentProfile.cgpa === null ||
    studentProfile.cgpa === undefined ||
    studentProfile.tenthPercentage === null ||
    studentProfile.tenthPercentage === undefined ||
    studentProfile.twelfthPercentage === null ||
    studentProfile.twelfthPercentage === undefined
  ) {
    reasons.push('Complete your CGPA, 10th %, and 12th % in your profile before applying.');
  } else {
    if (Number(studentProfile.cgpa) < Number(criteria.minCgpa ?? 0)) {
      reasons.push(
        `CGPA below required criteria (Your CGPA: ${studentProfile.cgpa}, Required: ${criteria.minCgpa}).`
      );
    }

    if (
      Number(studentProfile.tenthPercentage) < Number(criteria.minTenthPercentage ?? 0) ||
      Number(studentProfile.twelfthPercentage) < Number(criteria.minTwelfthPercentage ?? 0)
    ) {
      reasons.push(
        `10th or 12th percentage below requirement (Required: 10th ${criteria.minTenthPercentage ?? 0}%, 12th ${criteria.minTwelfthPercentage ?? 0}%).`
      );
    }
  }

  const allowedBranches = (criteria.eligibleBranches || []).map((b) => String(b).toUpperCase());
  const studentBranch = String(studentProfile.branch || '').toUpperCase();
  if (allowedBranches.length > 0 && !allowedBranches.includes(studentBranch)) {
    reasons.push(`Branch not eligible (Your branch: ${studentBranch}, Allowed: ${allowedBranches.join(', ')}).`);
  }

  if (Number(studentProfile.activeBacklogs ?? 0) > Number(criteria.maxBacklogs ?? 0)) {
    reasons.push(
      `Active backlogs exceed the limit (Your backlogs: ${studentProfile.activeBacklogs ?? 0}, Max allowed: ${criteria.maxBacklogs ?? 0}).`
    );
  }

  if (
    criteria.passingYear &&
    Number(studentProfile.passingYear) !== Number(criteria.passingYear)
  ) {
    reasons.push(
      `Passing year does not match drive criteria (Your batch: ${studentProfile.passingYear}, Required: ${criteria.passingYear}).`
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    alreadyApplied: false,
    applicationStatus: null,
  };
}

module.exports = { checkDriveEligibility };
