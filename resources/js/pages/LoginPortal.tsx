import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Shield, ArrowRight, Lock } from 'lucide-react';

const LoginPortal = () => {
  const [loginType, setLoginType] = useState<'super_admin' | 'host_admin'>('super_admin');

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel — Branding */}
      <div className="w-1/2 bg-gradient-to-br from-foreground via-foreground to-foreground/90 flex flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Decorative shapes */}
        <div className="absolute top-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 -right-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center mb-8 mx-auto shadow-glow">
            <Lock className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="font-display text-4xl font-bold text-card mb-3 tracking-tight">CA Admin Portal</h1>
          <p className="text-card/40 text-sm max-w-xs leading-relaxed">
            Multi-tenant administration platform for managing host applications and their resources.
          </p>
          
          <div className="mt-12 flex items-center gap-6 justify-center">
            <div className="text-center">
              <p className="font-display text-2xl font-bold text-card">99.9%</p>
              <p className="text-[10px] uppercase tracking-widest text-card/30 mt-1">Uptime</p>
            </div>
            <div className="w-px h-10 bg-card/10" />
            <div className="text-center">
              <p className="font-display text-2xl font-bold text-card">256-bit</p>
              <p className="text-[10px] uppercase tracking-widest text-card/30 mt-1">Encryption</p>
            </div>
            <div className="w-px h-10 bg-card/10" />
            <div className="text-center">
              <p className="font-display text-2xl font-bold text-card">24/7</p>
              <p className="text-[10px] uppercase tracking-widest text-card/30 mt-1">Support</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="w-1/2 flex items-center justify-center p-12">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 mb-8 p-1 bg-muted rounded-xl">
            <button
              onClick={() => setLoginType('super_admin')}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                loginType === 'super_admin'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Shield className="w-4 h-4" />
              Super Admin
            </button>
            <button
              onClick={() => setLoginType('host_admin')}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                loginType === 'host_admin'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Host Admin
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold mb-1 tracking-tight">
            {loginType === 'super_admin' ? 'Welcome back' : 'Host Login'}
          </h2>
          <p className="text-sm text-muted-foreground mb-8">
            {loginType === 'super_admin'
              ? 'Sign in to the platform management console.'
              : 'Access your host application dashboard.'}
          </p>

          <div className="space-y-4">
            {loginType === 'host_admin' && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Application ID</label>
                <input
                  className="w-full border border-border bg-card px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                  placeholder="FA-2024-001"
                />
              </div>
            )}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Email</label>
              <input
                type="email"
                className="w-full border border-border bg-card px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                placeholder="admin@organization.com"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Password</label>
              <input
                type="password"
                className="w-full border border-border bg-card px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                placeholder="••••••••"
              />
            </div>
            <Link
              to={loginType === 'super_admin' ? '/super-admin' : '/host'}
              className={`w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-lg transition-all duration-200 hover:shadow-lg active:scale-[0.98] ${
                loginType === 'super_admin'
                  ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:shadow-glow'
                  : 'bg-gradient-to-r from-accent to-accent/80 text-accent-foreground'
              }`}
            >
              Sign In
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-center text-xs text-muted-foreground mt-4">
              Forgot password? <button className="text-primary hover:underline font-medium">Reset</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPortal;
