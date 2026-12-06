import { useNavigate } from 'react-router-dom';
import { Bot, ArrowLeft } from 'lucide-react';
import { ChangePasswordForm } from '@/features/authentication/components/change-password';

const ChangePasswordPage = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
      }}
    >
      <button
        onClick={() => navigate('/sign-in')}
        style={{
          position: 'absolute',
          top: 32,
          left: 32,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <ArrowLeft size={16} /> Back to Sign In
      </button>

      <div
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '40px',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            background: 'var(--accent)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <Bot size={24} color="white" />
        </div>
        
        <ChangePasswordForm />
      </div>
    </div>
  );
};

export { ChangePasswordPage };
