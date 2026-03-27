import { useState, useEffect } from 'react';
import SuperAdminLayout from '@/components/SuperAdminLayout';
import axios from 'axios';
import { toast } from 'sonner';
import { EyeIcon } from '@heroicons/react/24/outline';
import { EyeSlashIcon } from '@heroicons/react/24/solid';
import { useNavigate } from "react-router-dom";


const SuperAdminSettings = () => {
  // Profile & credentials states
  const [adminId, setAdminId] = useState<number | null>(null);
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

   const [user, setUser] = useState< | null>(null);
    const navigate = useNavigate();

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
      const response = await axios.get("/api/check-session", {
        withCredentials: true,
      });

      if (response.data.logged_in) {
        // ✅ store user in state or context
        setUser(response.data.user);
        navigate("/super-admin"); // or host dashboard based on role
      }
    } catch (error) {
      console.error("Session check failed:", error);
    }
  };

  checkSession();
}, [navigate]);


 useEffect(() => {
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Session expired. Please login again.');
        return;
      }

      const res = await axios.get('/api/admin/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      console.log('FULL API RESPONSE:', res);
      console.log('DATA:', res.data);

      // ✅ Directly use res.data (no guessing keys)
      const profile = res.data;

      if (!profile) {
        console.error('Empty response from API');
        return;
      }

      // ✅ Map safely (no crashes even if keys missing)
      setAdminId(profile.admin_id ?? profile.id ?? '');
      setName(profile.name ?? '');
      setEmail(profile.email ?? '');
      setMobile(profile.mobile ?? '');
      setProfileImage(
        profile.profile_image
          ? `/storage/${profile.profile_image}`
          : null
      );

    } catch (err) {
      if (err?.response?.status === 401) {
        toast.error('Unauthorized! Please login again.');
        localStorage.removeItem('token');
      } else {
        console.error('Error fetching admin profile:', err);
        toast.error(err?.message || 'Failed to fetch admin profile');
      }
    }
  };

  fetchProfile();
}, []);

  // Save everything (profile + credentials)
 const handleSaveProfile = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('You are not logged in. Please login first.');
      return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return toast.error('Please enter a valid email address');
    }

    // Validate mobile number
    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(mobile)) {
      return toast.error('Mobile number must be exactly 10 digits');
    }

    // Validate password match
    if (newPassword && newPassword !== confirmPassword) {
      return toast.error('New password and confirmation do not match');
    }

    // Prepare FormData
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('mobile', mobile);
    if (profileImageFile) formData.append('profile_image', profileImageFile);
    if (currentPassword) formData.append('current_password', currentPassword);
    if (newPassword) formData.append('new_password', newPassword);
    if (confirmPassword) formData.append('new_password_confirmation', confirmPassword);

    // Send request to backend
    const response = await fetch('/api/admin/profile/update', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      toast.error(errorData.message || 'Error updating profile');
      console.error('Error updating profile:', errorData);
      return;
    }

    // Parse JSON response
    const data = await response.json();
    toast.success(data.message || 'Profile updated successfully');

    // Update state from response
    const profile = data.profile;
    setName(profile.name || '');
    setEmail(profile.email || '');
    setMobile(profile.mobile || '');
    setProfileImage(profile.profile_image ? `/storage/${profile.profile_image}` : null);

    // Clear password fields
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    console.log('Updated profile:', profile);

  } catch (err: any) {
    console.error('Failed to update profile:', err);
    toast.error(err.message || 'Failed to update profile. Check console.');
  }
};

  return (
    <SuperAdminLayout>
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
    </SuperAdminLayout>
  );
};

export default SuperAdminSettings;