
import { useEffect, useState } from 'react';
import {
  Building2,
  Mail,
  Phone,
  Lock,
  Save,
  User,
  FileText,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Settings() {
  const [profile, setProfile] = useState({
    organizationName: '',
    email: '',
    phone: '',
    description: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/organizations/profile');
        const organization = response.data.organization;

        setProfile({
          organizationName: organization.organizationName || '',
          email: organization.email || '',
          phone: organization.phone || '',
          description: organization.description || '',
        });
      } catch (error) {
        setProfileError(
          error.response?.data?.message || 'Failed to load organization profile.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setSavingProfile(true);
    setProfileMessage('');
    setProfileError('');

    try {
      const response = await api.put('/organizations/profile', profile);

      const updatedOrganization = response.data.organization;

      setProfile({
        organizationName: updatedOrganization.organizationName || '',
        email: updatedOrganization.email || '',
        phone: updatedOrganization.phone || '',
        description: updatedOrganization.description || '',
      });

      // Update the locally stored organization details.
      const storedOrganization = localStorage.getItem(
        'eventhub_organization'
      );

      if (storedOrganization) {
        try {
          const parsedOrganization = JSON.parse(storedOrganization);

          localStorage.setItem(
            'eventhub_organization',
            JSON.stringify({
              ...parsedOrganization,
              ...updatedOrganization,
            })
          );
        } catch {
          console.warn('Could not update locally stored organization details.');
        }
      }

      setProfileMessage('Organization profile updated successfully.');
    } catch (error) {
      setProfileError(
        error.response?.data?.message || 'Failed to update profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage('');
    setPasswordError('');

    if (passwordData.newPassword.length < 8) {
      setPasswordError('New password must contain at least 8 characters.');
      return;
    }

    if (
      passwordData.newPassword !== passwordData.confirmPassword
    ) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setChangingPassword(true);

    try {
      const response = await api.patch(
        '/organizations/change-password',
        passwordData
      );

      setPasswordMessage(response.data.message);

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || 'Failed to change password.'
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100">
        <Sidebar />
        <main className="ml-64 min-h-screen p-8">
          <p className="text-slate-500">Loading settings...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Settings
          </h1>
          <p className="mt-2 text-slate-500">
            Manage your organization profile and account security.
          </p>
        </div>

        {/* Organization Profile */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-200 pb-5">
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <Building2 size={23} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Organization Profile
              </h2>
              <p className="text-sm text-slate-500">
                Update your organization's information.
              </p>
            </div>
          </div>

          {profileMessage && (
            <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {profileMessage}
            </div>
          )}

          {profileError && (
            <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Organization Name
                </label>

                <div className="relative">
                  <Building2
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />

                  <input
                    type="text"
                    name="organizationName"
                    value={profile.organizationName}
                    onChange={handleProfileChange}
                    required
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
                    placeholder="Organization name"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    required
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
                    placeholder="Email address"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />

                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    required
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
                    placeholder="Phone number"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Organization Description
                </label>

                <div className="relative">
                  <FileText
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />

                  <input
                    type="text"
                    name="description"
                    value={profile.description}
                    onChange={handleProfileChange}
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
                    placeholder="Organization description"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Save size={18} />
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-200 pb-5">
            <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
              <Lock size={23} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Change Password
              </h2>
              <p className="text-sm text-slate-500">
                Update your account password.
              </p>
            </div>
          </div>

          {passwordMessage && (
            <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {passwordMessage}
            </div>
          )}

          {passwordError && (
            <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Current Password
                </label>

                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  New Password
                </label>

                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Confirm New Password
                </label>

                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={changingPassword}
                className="flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Lock size={18} />
                {changingPassword
                  ? 'Updating...'
                  : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Settings;
