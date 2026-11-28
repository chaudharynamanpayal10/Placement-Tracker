import { useEffect, useState } from 'react';
import {
  Download,
  FileText,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { studentService } from '../../services/studentService';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEFAULT_BRANCHES } from '../../utils/constants';
import { computeProfileCompletion, formatDate, getErrorMessage } from '../../utils/formatters';
import { validateStudentProfile } from '../../utils/validators';
import { Skeleton } from '../../components/common/Skeleton';

const EMPTY_FORM = {
  rollNumber: '',
  enrollmentNumber: '',
  branch: 'CSE',
  currentSemester: 6,
  passingYear: new Date().getFullYear() + 1,
  cgpa: '',
  tenthPercentage: '',
  twelfthPercentage: '',
  activeBacklogs: 0,
  totalBacklogs: 0,
  skillsText: '',
  languagesText: '',
  linkedInUrl: '',
  githubUrl: '',
  projects: [],
  certifications: [],
  internships: [],
};

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [profileMeta, setProfileMeta] = useState(null);
  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    Promise.allSettled([studentService.getProfile(), adminService.getPublicDepartments()])
      .then(([profRes, deptRes]) => {
        if (deptRes.status === 'fulfilled' && Array.isArray(deptRes.value?.departments)) {
          const codes = deptRes.value.departments.map((d) => d.code);
          if (codes.length > 0) setBranches(codes);
        }
        if (profRes.status === 'fulfilled') {
          const p = profRes.value?.profile || profRes.value;
          if (p) {
            setProfileMeta(p);
            setForm({
              rollNumber: p.rollNumber || '',
              enrollmentNumber: p.enrollmentNumber || '',
              branch: p.branch || 'CSE',
              currentSemester: p.currentSemester ?? 6,
              passingYear: p.passingYear ?? new Date().getFullYear() + 1,
              cgpa: p.cgpa ?? '',
              tenthPercentage: p.tenthPercentage ?? '',
              twelfthPercentage: p.twelfthPercentage ?? '',
              activeBacklogs: p.activeBacklogs ?? 0,
              totalBacklogs: p.totalBacklogs ?? 0,
              skillsText: Array.isArray(p.skills) ? p.skills.join(', ') : '',
              languagesText: Array.isArray(p.programmingLanguages)
                ? p.programmingLanguages.join(', ')
                : '',
              linkedInUrl: p.linkedInUrl || '',
              githubUrl: p.githubUrl || '',
              projects: Array.isArray(p.projects) ? p.projects : [],
              certifications: Array.isArray(p.certifications) ? p.certifications : [],
              internships: Array.isArray(p.internships) ? p.internships : [],
            });
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const validationErrors = validateStudentProfile(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix the highlighted form errors.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        enrollmentNumber: form.enrollmentNumber.trim(),
        branch: form.branch,
        currentSemester: Number(form.currentSemester),
        passingYear: Number(form.passingYear),
        cgpa: Number(form.cgpa),
        tenthPercentage: Number(form.tenthPercentage),
        twelfthPercentage: Number(form.twelfthPercentage),
        activeBacklogs: Number(form.activeBacklogs),
        totalBacklogs: Number(form.totalBacklogs),
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        programmingLanguages: form.languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        linkedInUrl: form.linkedInUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        projects: form.projects.filter((p) => p.title?.trim()),
        certifications: form.certifications.filter((c) => c.name?.trim()),
        internships: form.internships.filter((i) => i.company?.trim()),
      };
      const res = await studentService.updateProfile(payload);
      setProfileMeta(res.profile || profileMeta);
      await refreshUser();
      toast.success('Profile saved successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF files are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Resume file size must be under 5 MB.');
      return;
    }

    setUploadingResume(true);
    try {
      const res = await studentService.uploadResume(file);
      setProfileMeta((prev) => ({
        ...(prev || {}),
        resume: res.resume || res.profile?.resume,
      }));
      toast.success('Resume uploaded securely.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleDownloadResume = async () => {
    if (!user?._id && !user?.id) return;
    try {
      const blob = await studentService.downloadResumeBlob(user._id || user.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = profileMeta?.resume?.originalName || 'resume.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to download resume.'));
    }
  };

  const updateArrayItem = (key, idx, field, value) => {
    setForm((prev) => {
      const copy = [...prev[key]];
      copy[idx] = { ...copy[idx], [field]: value };
      return { ...prev, [key]: copy };
    });
  };

  const addArrayItem = (key, template) => {
    setForm((prev) => ({ ...prev, [key]: [...prev[key], template] }));
  };

  const removeArrayItem = (key, idx) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const completion = computeProfileCompletion({
    ...profileMeta,
    ...form,
    skills: form.skillsText.split(',').filter((x) => x.trim()),
    programmingLanguages: form.languagesText.split(',').filter((x) => x.trim()),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            Student Profile &amp; Resume
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Keep your academic and technical credentials accurate for automatic drive eligibility.
          </p>
        </div>
        <div className="card flex items-center gap-3 px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-500">Completion</span>
          <span className="text-sm font-bold text-royal-600">{completion}%</span>
        </div>
      </div>

      {/* Resume Upload Card */}
      <div id="resume" className="card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600 dark:bg-royal-950/60 dark:text-royal-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Resume Document (PDF Only, Max 5 MB)
              </h2>
              {profileMeta?.resume?.filename ? (
                <p className="mt-0.5 text-xs text-emerald-600 dark:text-emerald-400">
                  Uploaded: {profileMeta.resume.originalName} &bull;{' '}
                  {formatDate(profileMeta.resume.uploadedAt)}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  No resume uploaded yet. Stored privately for authorized placement officers only.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {profileMeta?.resume?.filename && (
              <button type="button" onClick={handleDownloadResume} className="btn-secondary">
                <Download className="h-4 w-4" />
                View / Download
              </button>
            )}
            <label className="btn-primary cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploadingResume
                ? 'Uploading...'
                : profileMeta?.resume?.filename
                ? 'Replace Resume'
                : 'Upload PDF'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Academic Information */}
        <div className="card p-6">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
            Academic Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label-text">Roll Number</label>
              <input type="text" value={form.rollNumber} disabled className="input-field" />
            </div>
            <div>
              <label className="label-text">Enrollment Number</label>
              <input
                type="text"
                value={form.enrollmentNumber}
                onChange={(e) => setForm({ ...form, enrollmentNumber: e.target.value })}
                className="input-field"
                placeholder="e.g., ENR20230045"
              />
            </div>
            <div>
              <label className="label-text">Branch *</label>
              <select
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="input-field"
              >
                {branches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Current CGPA (0 - 10) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                className="input-field"
                placeholder="e.g., 8.45"
              />
              {errors.cgpa && <p className="mt-1 text-xs text-rose-600">{errors.cgpa}</p>}
            </div>
            <div>
              <label className="label-text">10th Percentage *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={form.tenthPercentage}
                onChange={(e) => setForm({ ...form, tenthPercentage: e.target.value })}
                className="input-field"
                placeholder="e.g., 88.5"
              />
              {errors.tenthPercentage && (
                <p className="mt-1 text-xs text-rose-600">{errors.tenthPercentage}</p>
              )}
            </div>
            <div>
              <label className="label-text">12th Percentage *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={form.twelfthPercentage}
                onChange={(e) => setForm({ ...form, twelfthPercentage: e.target.value })}
                className="input-field"
                placeholder="e.g., 84.0"
              />
              {errors.twelfthPercentage && (
                <p className="mt-1 text-xs text-rose-600">{errors.twelfthPercentage}</p>
              )}
            </div>
            <div>
              <label className="label-text">Active Backlogs</label>
              <input
                type="number"
                min="0"
                value={form.activeBacklogs}
                onChange={(e) => setForm({ ...form, activeBacklogs: e.target.value })}
                className="input-field"
              />
              {errors.activeBacklogs && (
                <p className="mt-1 text-xs text-rose-600">{errors.activeBacklogs}</p>
              )}
            </div>
            <div>
              <label className="label-text">Total Backlogs</label>
              <input
                type="number"
                min="0"
                value={form.totalBacklogs}
                onChange={(e) => setForm({ ...form, totalBacklogs: e.target.value })}
                className="input-field"
              />
              {errors.totalBacklogs && (
                <p className="mt-1 text-xs text-rose-600">{errors.totalBacklogs}</p>
              )}
            </div>
            <div>
              <label className="label-text">Current Semester &amp; Graduation Year</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.currentSemester}
                  onChange={(e) => setForm({ ...form, currentSemester: e.target.value })}
                  className="input-field"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Sem {s}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={2020}
                  max={2035}
                  value={form.passingYear}
                  onChange={(e) => setForm({ ...form, passingYear: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Professional Skills & Links */}
        <div className="card p-6">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
            Professional Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Technical Skills (comma-separated)</label>
              <input
                type="text"
                value={form.skillsText}
                onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                className="input-field"
                placeholder="React, Node.js, MongoDB, Docker"
              />
            </div>
            <div>
              <label className="label-text">Programming Languages (comma-separated)</label>
              <input
                type="text"
                value={form.languagesText}
                onChange={(e) => setForm({ ...form, languagesText: e.target.value })}
                className="input-field"
                placeholder="JavaScript, Python, Java, C++"
              />
            </div>
            <div>
              <label className="label-text">LinkedIn Profile URL</label>
              <input
                type="url"
                value={form.linkedInUrl}
                onChange={(e) => setForm({ ...form, linkedInUrl: e.target.value })}
                className="input-field"
                placeholder="https://linkedin.com/in/username"
              />
              {errors.linkedInUrl && (
                <p className="mt-1 text-xs text-rose-600">{errors.linkedInUrl}</p>
              )}
            </div>
            <div>
              <label className="label-text">GitHub Profile URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="input-field"
                placeholder="https://github.com/username"
              />
              {errors.githubUrl && (
                <p className="mt-1 text-xs text-rose-600">{errors.githubUrl}</p>
              )}
            </div>
          </div>
        </div>

        {/* Projects */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Projects</h2>
            <button
              type="button"
              onClick={() =>
                addArrayItem('projects', { title: '', description: '', techStack: '', link: '' })
              }
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Project
            </button>
          </div>
          {form.projects.length === 0 ? (
            <p className="text-xs text-slate-500">No projects added yet.</p>
          ) : (
            <div className="space-y-4">
              {form.projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2 dark:border-slate-800"
                >
                  <input
                    type="text"
                    value={proj.title || ''}
                    onChange={(e) => updateArrayItem('projects', idx, 'title', e.target.value)}
                    className="input-field"
                    placeholder="Project Title"
                  />
                  <input
                    type="text"
                    value={proj.techStack || ''}
                    onChange={(e) => updateArrayItem('projects', idx, 'techStack', e.target.value)}
                    className="input-field"
                    placeholder="Tech Stack (e.g., MERN)"
                  />
                  <input
                    type="text"
                    value={proj.description || ''}
                    onChange={(e) =>
                      updateArrayItem('projects', idx, 'description', e.target.value)
                    }
                    className="input-field sm:col-span-2"
                    placeholder="Brief description of impact & features"
                  />
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <input
                      type="url"
                      value={proj.link || ''}
                      onChange={(e) => updateArrayItem('projects', idx, 'link', e.target.value)}
                      className="input-field flex-1"
                      placeholder="Repository / Live Link"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('projects', idx)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                      aria-label="Remove project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Internships & Certifications */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Internship Experience
              </h2>
              <button
                type="button"
                onClick={() =>
                  addArrayItem('internships', {
                    company: '',
                    role: '',
                    duration: '',
                    description: '',
                  })
                }
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {form.internships.length === 0 ? (
              <p className="text-xs text-slate-500">No internships added yet.</p>
            ) : (
              <div className="space-y-3">
                {form.internships.map((intern, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={intern.company || ''}
                        onChange={(e) =>
                          updateArrayItem('internships', idx, 'company', e.target.value)
                        }
                        className="input-field"
                        placeholder="Company"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem('internships', idx)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={intern.role || ''}
                        onChange={(e) => updateArrayItem('internships', idx, 'role', e.target.value)}
                        className="input-field"
                        placeholder="Role"
                      />
                      <input
                        type="text"
                        value={intern.duration || ''}
                        onChange={(e) =>
                          updateArrayItem('internships', idx, 'duration', e.target.value)
                        }
                        className="input-field"
                        placeholder="Duration (e.g., 2 months)"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Certifications
              </h2>
              <button
                type="button"
                onClick={() =>
                  addArrayItem('certifications', { name: '', issuer: '', credentialUrl: '' })
                }
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {form.certifications.length === 0 ? (
              <p className="text-xs text-slate-500">No certifications added yet.</p>
            ) : (
              <div className="space-y-3">
                {form.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cert.name || ''}
                        onChange={(e) =>
                          updateArrayItem('certifications', idx, 'name', e.target.value)
                        }
                        className="input-field"
                        placeholder="Certification Name"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem('certifications', idx)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cert.issuer || ''}
                        onChange={(e) =>
                          updateArrayItem('certifications', idx, 'issuer', e.target.value)
                        }
                        className="input-field"
                        placeholder="Issuing Org"
                      />
                      <input
                        type="url"
                        value={cert.credentialUrl || ''}
                        onChange={(e) =>
                          updateArrayItem('certifications', idx, 'credentialUrl', e.target.value)
                        }
                        className="input-field"
                        placeholder="Credential URL"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Profile...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
