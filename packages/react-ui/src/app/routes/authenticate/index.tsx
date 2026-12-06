import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { authenticationSession } from '@/lib/authentication-session';

const AuthenticatePage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const response = searchParams.get('response');
  const redirectUrl = searchParams.get('redirectUrl') || '/flows';

  useEffect(() => {
    if (response) {
      const decodedResponse = JSON.parse(response);
      authenticationSession.saveResponse(decodedResponse, false);
      navigate(redirectUrl);
    }
  }, [response, redirectUrl, navigate]);

  return <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-white font-mono text-sm">Transferring secure session...</div>;
};

export default AuthenticatePage;
