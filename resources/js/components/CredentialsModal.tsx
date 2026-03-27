import { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';

interface Props {
  appId: string;
  apiKey: string;
  onClose: () => void;
}

const CredentialsModal = ({ appId, apiKey, onClose }: Props) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`App ID: ${appId}\nAPI Key: ${apiKey}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-gradient-to-br from-foreground via-foreground to-foreground/95 flex flex-col items-center justify-center text-card p-8 animate-scale-in">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
        <div className="max-w-lg w-full text-center relative z-10">
          <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-glow">
            <Sparkles className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-card/40 mb-2 font-semibold">Host Application Created</p>
          <h2 className="font-display text-3xl font-bold text-card mb-10 tracking-tight">Credentials Generated</h2>
          <div className="text-left space-y-4 mb-10">
            <div className="border border-card/10 bg-card/5 backdrop-blur-sm rounded-xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-card/30 font-semibold mb-1.5">Application ID</p>
              <p className="font-display text-2xl text-card font-bold">{appId}</p>
            </div>
            <div className="border border-card/10 bg-card/5 backdrop-blur-sm rounded-xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-card/30 font-semibold mb-1.5">Password</p>
              <p className="font-display text-base text-card break-all">{apiKey}</p>
            </div>
          </div>
          <p className="text-xs text-card/30 mb-8">⚠️ These credentials will only be shown once. Copy them now.</p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 bg-card text-foreground px-6 py-3 font-display text-sm font-bold rounded-xl hover:shadow-lg transition-all active:scale-[0.98]"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Credentials'}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 border border-card/20 text-card text-sm rounded-xl hover:bg-card/10 transition-all font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CredentialsModal;
