import { useParams, useNavigate } from 'react-router-dom';
import { Workspace } from '@/components/workspace/Workspace';

export function WorkspacePage() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  return <Workspace agentId={agentId} onBack={() => navigate('/dashboard')} />;
}
