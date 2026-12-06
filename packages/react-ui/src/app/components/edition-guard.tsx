import { flagsHooks } from '@/hooks/flags-hooks';
import { NtEdition, NtFlagId } from '@neotrix/shared';

type EditionGuardProps = {
  children: React.ReactNode;
  allowedEditions: NtEdition[];
};

const EditionGuard = ({ children, allowedEditions }: EditionGuardProps) => {
  const { data: edition } = flagsHooks.useFlag<NtEdition>(NtFlagId.EDITION);

  if (!edition || !allowedEditions.includes(edition)) {
    return null;
  }
  return children;
};

EditionGuard.displayName = 'EditionGuard';
export { EditionGuard };
