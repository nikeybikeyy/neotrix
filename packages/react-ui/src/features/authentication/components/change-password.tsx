import { Popover } from '@radix-ui/react-popover';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { PasswordValidator } from '@/features/authentication/components/password-validator';
import { passwordValidation } from '@/features/authentication/lib/password-validation-utils';
import { HttpError } from '@/lib/api';
import { authenticationApi } from '@/lib/authentication-api';
import { ResetPasswordRequestBody } from '@neotrix/ee-shared';

const ChangePasswordForm = () => {
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(window.location.search);
  const [serverError, setServerError] = useState('');
  const [isPasswordFocused, setPasswordFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const form = useForm<{
    otp: string;
    identityId: string;
    newPassword: string;
  }>({
    defaultValues: {
      otp: queryParams.get('otpcode') || '',
      identityId: queryParams.get('identityId') || '',
      newPassword: '',
    },
  });

  const { mutate, isPending } = useMutation<
    void,
    HttpError,
    ResetPasswordRequestBody
  >({
    mutationFn: authenticationApi.resetPassword,
    onSuccess: () => {
      toast.success(t('Your password was changed successfully'), {
        duration: 3000,
      });
      navigate('/sign-in');
    },
    onError: (error) => {
      setServerError(
        t('Your password reset request has expired, please request a new one'),
      );
      console.error(error);
    },
  });

  const onSubmit: SubmitHandler<ResetPasswordRequestBody> = (data) => {
    mutate(data);
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
          {t('Reset Password')}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          {t('Enter your new password below')}
        </p>
      </div>

      <Form {...form}>
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); form.handleSubmit(onSubmit)(e); }}>
          <FormField
            control={form.control}
            name="newPassword"
            rules={{
              required: t('Password is required'),
              validate: passwordValidation,
            }}
            render={({ field }) => (
              <FormItem
                className="grid gap-2 relative"
                onClick={() => inputRef?.current?.focus()}
                onFocus={() => setPasswordFocused(true)}
              >
                <Label htmlFor="newPassword" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {t('New Password')}
                </Label>
                <Popover open={isPasswordFocused}>
                  <PopoverTrigger asChild>
                    <Input
                      {...field}
                      required
                      id="newPassword"
                      type="password"
                      placeholder="********"
                      className="input"
                      style={{ background: 'var(--bg-sunken)' }}
                      ref={inputRef}
                      onBlur={() => setPasswordFocused(false)}
                      onChange={(e) => field.onChange(e)}
                    />
                  </PopoverTrigger>
                  <PopoverContent className="absolute border bg-bg-elevated p-3 rounded-md right-0 top-full mt-2 shadow-lg z-50">
                    <PasswordValidator password={form.getValues().newPassword} />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          {serverError && <FormMessage style={{ color: 'var(--danger)' }}>{serverError}</FormMessage>}
          <Button
            className="btn btn-primary w-full"
            loading={isPending}
            type="submit"
            style={{ marginTop: 8 }}
          >
            {t('Confirm Password')}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export { ChangePasswordForm };
