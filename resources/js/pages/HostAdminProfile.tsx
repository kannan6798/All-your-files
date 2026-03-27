import { useState, useEffect } from 'react';
import HostAdminLayout from '@/components/HostAdminLayout';
import axios from 'axios';
import { toast } from 'sonner';
import { EyeIcon } from '@heroicons/react/24/outline';
import { EyeSlashIcon } from '@heroicons/react/24/solid';
import { useNavigate } from "react-router-dom";

const HostAdminSettings = () => {
  // Profile & credentials states
  const [adminId, setAdminId] = useState<number | null>(null);
  const [applicationId, setApplicationId] = useState<number | null>(null); // <-- added
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password show/hide toggles
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const [user, setUser] = useState<any | null>(null);

  // Handle image change
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileImageFile(file);

      const reader = new FileReader();
      reader.onload = (ev) => setProfileImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
      const checkSession = async () => {
        try {
          const response = await axios.get("/api/host-check-session", { withCredentials: true });
          if (response.data.logged_in) {
            setUser(response.data.user);
            navigate("/host-admin");
          }
        } catch (error) {
          console.error("Session check failed:", error);
        }
      };
  
      checkSession();
    }, [navigate]);


  // Fetch profile on mount
 useEffect(() => {
  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login again');
      return;
    }

    try {
      const res = await axios.get('/api/host-admin/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      console.log('Raw API response:', res);

      const profile = res.data?.profile || null;
      if (!profile) {
        toast.error('Profile data is missing');
        return;
      }

      console.log('Fetched profile:', profile);

      setAdminId(profile.host_admin_id?.toString() || '');
      setName(profile.name || '');
      setEmail(profile.email || '');
      setMobile(profile.mobile || '');
      setProfileImage(profile.profile_image ? `/storage/${profile.profile_image}` : null);
    } catch (err: any) {
      console.error('Error fetching admin profile:', err);
      if (err.response?.status === 401) {
        toast.error('Session expired. Please login again.');
      } else {
        toast.error(err.response?.data?.message || 'Failed to fetch admin profile');
      }
    }
  };

  fetchProfile();
}, []);


 const handleSaveProfile = async () => {
  // 1️⃣ Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return toast.error('Please enter a valid email address');
  }

  // 2️⃣ Mobile validation
  const mobileRegex = /^\d{10}$/;
  if (!mobileRegex.test(mobile)) {
    return toast.error('Mobile number must be exactly 10 digits');
  }

  // 3️⃣ Password validation
  if (newPassword && newPassword !== confirmPassword) {
    return toast.error('New password and confirmation do not match');
  }

  const token = localStorage.getItem('token');
  if (!token) {
    toast.error('Please login again');
    return;
  }

  const formData = new FormData();

  if (name) formData.append('name', name);
  if (email) formData.append('email', email);
  if (mobile) formData.append('mobile', mobile);
  if (profileImageFile) formData.append('profile_image', profileImageFile);
  if (currentPassword) formData.append('current_password', currentPassword);
  if (newPassword) formData.append('new_password', newPassword);
  if (confirmPassword) formData.append('new_password_confirmation', confirmPassword);
  if (applicationId) formData.append('application_id', applicationId.toString());

  try {
    const res = await axios.post('/api/host-admin/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`, // ✅ Include Sanctum token
      },
    });

    toast.success(res.data.message || 'Profile updated successfully');

    const profile = res.data?.profile;
    if (profile) {
      setName(profile.name || '');
      setEmail(profile.email || '');
      setMobile(profile.mobile || '');
      setProfileImage(profile.profile_image ? `/storage/${profile.profile_image}` : null);
    }

    // Reset password fields
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  } catch (err: any) {
    console.error('Update Profile Error:', err);

    if (err.response?.status === 401) {
      toast.error('Session expired. Please login again.');
    } else {
      toast.error(err.response?.data?.message || 'Error updating profile');
    }
  }
};


  return (
    <HostAdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight">Manage Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update your personal information and password.
        </p>
      </div>

      <div className="glass-card p-6 flex flex-col items-center">
        {/* Profile Image */}
        <div className="mb-6 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-muted mb-3">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                No Image
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="text-sm text-muted-foreground rounded-lg border border-border file:border-0 file:bg-muted/20 file:text-sm file:px-4 file:py-2 file:rounded-lg cursor-pointer"
          />
        </div>

        {/* Profile & Password Form */}
        <div className="w-full space-y-5">
          {/* Name */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
            />
          </div>

          {/* Application ID (read-only) */}
         {/* 
<div>
  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
    Application ID
  </label>
  <input
    type="text"
    value={applicationId ?? 'n'} // string state
    onChange={(e) => setApplicationId(e.target.value)} // no Number() conversion
    placeholder="FA-2026-004"
    className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
  />
</div>   */}

          {/* Email */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Mobile Number</label>
            <input
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
            />
          </div>

          {/* Current Password */}
          <div className="relative">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Current Password</label>
            <input
              type={showCurrentPassword ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all pr-10"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2"
              style={{ transform: 'translateY(-8%)' }}
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
            >
              {showCurrentPassword ? (
                <EyeSlashIcon className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeIcon className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </div>

          {/* New Password */}
          <div className="relative">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">New Password</label>
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all pr-10"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2"
              style={{ transform: 'translateY(-8%)' }}
              onClick={() => setShowNewPassword(!showNewPassword)}
            >
              {showNewPassword ? (
                <EyeSlashIcon className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeIcon className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Confirm Password</label>
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all pr-10"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2"
              style={{ transform: 'translateY(-8%)' }}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeSlashIcon className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeIcon className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveProfile}
            className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-glow transition-all mt-2"
          >
            Save Profile
          </button>
        </div>
      </div>
    </HostAdminLayout>
  );
};

export default HostAdminSettings;