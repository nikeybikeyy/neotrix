import { useNavigate } from 'react-router-dom';
import { Bot, ArrowLeft, Home } from 'lucide-react';

const NotFoundPage = ({ title, description }: { title?: string; description?: string }) => {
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
        padding: 32,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Large 404 */}
      <div
        style={{
          fontSize: 'clamp(80px, 15vw, 140px)',
          fontWeight: 900,
          letterSpacing: '-0.06em',
          color: 'var(--bg-secondary)',
          lineHeight: 1,
          marginBottom: 0,
          userSelect: 'none',
        }}
      >
        404
      </div>

      {/* Icon */}
      <div
        style={{
          width: 64,
          height: 64,
          background: 'var(--accent-light)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
          marginTop: -16,
        }}
      >
        <Bot size={28} color="var(--accent)" />
      </div>

      <h1
        style={{
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: 'var(--text-primary)',
          marginBottom: 10,
          textAlign: 'center',
        }}
      >
        {title || 'Page not found'}
      </h1>
      <p
        style={{
          fontSize: 15,
          color: 'var(--text-muted)',
          textAlign: 'center',
          maxWidth: 360,
          lineHeight: 1.6,
          marginBottom: 36,
        }}
      >
        {description || "The page you're looking for doesn't exist or has been moved. Let's get you back on track."}
      </p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
        >
          <ArrowLeft size={15} />
          Go back
        </button>
        <button
          onClick={() => navigate('/')}
          className="btn btn-primary"
        >
          <Home size={15} />
          Back to home
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
