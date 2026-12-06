import { flagsHooks } from '@/hooks/flags-hooks';
import { NtFlagId } from '@neotrix/shared';

type FlagGuardProps = {
  children: React.ReactNode;
  flag: NtFlagId;
};
const FlagGuard = ({ children, flag }: FlagGuardProps) => {
  const { data: flagValue } = flagsHooks.useFlag<boolean>(flag);
  if (!flagValue) {
    return null;
  }
  return children;
};

FlagGuard.displayName = 'FlagGuard';
export { FlagGuard };
