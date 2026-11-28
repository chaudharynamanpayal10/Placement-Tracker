import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { adminService } from '../../services/adminService';
import { DEFAULT_BRANCHES } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';
import { validateStudentRegistration } from '../../utils/validators';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    rollNumber: '',
    branch: 'CSE',
    currentSemester: '6',
    passingYear: String(new Date().getFullYear() + 1),
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    adminService
      .getPublicDepartments()
      .then((res) => {
        if (Array.isArray(res.departments) && res.departments.length > 0) {
          const codes = res.departments.filter((d) => d.isActive !== false).map((d) => d.code);
          if (codes.length > 0) {
            setBranches(codes);
            setForm((prev) => ({ ...prev, branch: codes[0] }));
          }
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_BRANCHES if backend is unreachable during preview
      });
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStudentRegistration(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        rollNumber: form.rollNumber.trim().toUpperCase(),
        branch: form.branch,
        currentSemester: Number(form.currentSemester),
        passingYear: Number(form.passingYear),
      });
      toast.success('Registration successful! Complete your academic profile.');
      navigate('/student/profile', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <div className="card w-full max-w-2xl p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-royal-600 text-white shadow">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-navy-900 dark:text-white">
            Student Registration
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create your campus placement profile to check drive eligibility and apply
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <label className="label-text">Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="input-field"
              placeholder="e.g., Aarav Sharma"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label className="label-text">College Email Address *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="input-field"
              placeholder="aarav.cse@college.edu"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label className="label-text">Phone Number *</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="input-field"
              placeholder="9876543210"
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div>
            <label className="label-text">University / College Roll Number *</label>
            <input
              type="text"
              value={form.rollNumber}
              onChange={(e) => handleChange('rollNumber', e.target.value)}
              className="input-field uppercase"
              placeholder="e.g., 21CSE045"
            />
            {errors.rollNumber && <p className="mt-1 text-xs text-rose-600">{errors.rollNumber}</p>}
          </div>

          <div>
            <label className="label-text">Branch *</label>
            <select
              value={form.branch}
              onChange={(e) => handleChange('branch', e.target.value)}
              className="input-field"
            >
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            {errors.branch && <p className="mt-1 text-xs text-rose-600">{errors.branch}</p>}
          </div>

          <div>
            <label className="label-text">Current Semester *</label>
            <select
              value={form.currentSemester}
              onChange={(e) => handleChange('currentSemester', e.target.value)}
              className="input-field"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
            {errors.currentSemester && (
              <p className="mt-1 text-xs text-rose-600">{errors.currentSemester}</p>
            )}
          </div>

          <div>
            <label className="label-text">Passing Year *</label>
            <input
              type="number"
              min={2020}
              max={2035}
              value={form.passingYear}
              onChange={(e) => handleChange('passingYear', e.target.value)}
              className="input-field"
            />
            {errors.passingYear && <p className="mt-1 text-xs text-rose-600">{errors.passingYear}</p>}
          </div>

          <div>
            <label className="label-text">Password *</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              className="input-field"
              placeholder="Min 6 characters"
            />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
          </div>

          <div>
            <label className="label-text">Confirm Password *</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              className="input-field"
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword}</p>
            )}
          </div>

          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : 'Create Student Account'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-royal-600 hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
