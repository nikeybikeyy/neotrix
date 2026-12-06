import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { MailCheck } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { authenticationApi } from '@/lib/authentication-api';
import { CreateOtpRequestBody, OtpType } from '@neotrix/ee-shared';

const CheckEmailNote = ({ email, type }: CreateOtpRequestBody) => {
  const { mutate: resendVerification, isPending } = useMutation({
    mutationFn: authenticationApi.sendOtpEmail,
    onSuccess: () => {
      toast.success(
        type === OtpType.EMAIL_VERIFICATION
          ? t('Verification email resent, if previous one expired.')
          : t('Password reset link resent, if previous one expired.'),
        {
          duration: 3000,
        },
      );
    },
  });
  return (
    <div className="gap-6 w-full flex flex-col items-center py-4">
      <div className="gap-6 w-full flex flex-col items-center justify-center">
        <div className="p-4 rounded-full bg-purple-500/20 border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
          <MailCheck className="w-12 h-12 text-purple-400 animate-pulse" />
        </div>
        <div className="space-y-2 text-center">
          <h2 className="text-2xl font-black text-white tracking-tight uppercase">
            {t('Check your email')}
          </h2>
          <p className="text-slate-300 text-sm font-medium leading-relaxed max-w-[300px] mx-auto">
            {type === OtpType.EMAIL_VERIFICATION
              ? t('We sent you a link to complete your registration to')
              : t('We sent you a link to reset your password to')}
            <br />
            <span className="text-purple-400 font-bold block mt-1">{email}</span>
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 w-full border-t border-white/5 pt-6">
        <p className="text-slate-400 text-xs font-medium italic">
          {t("Didn't receive an email or it expired?")}
        </p>
        <Button
          loading={isPending}
          variant="outline"
          onClick={() =>
            resendVerification({
              email,
              type,
            })
          }
          className="w-full border-white/10 text-slate-100 hover:bg-white/5 rounded-xl uppercase tracking-widest text-[10px] font-black"
        >
          {t('Resend Link')}
        </Button>
      </div>
    </div>
  );
};

CheckEmailNote.displayName = 'CheckEmailNote';
export { CheckEmailNote };
