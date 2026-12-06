import { typeboxResolver } from '@hookform/resolvers/typebox';
import { Type, Static } from '@sinclair/typebox';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckEmailNote } from '@/features/authentication/components/check-email-note';
import { HttpError } from '@/lib/api';
import { authenticationApi } from '@/lib/authentication-api';
import { CreateOtpRequestBody, OtpType } from '@neotrix/ee-shared';

const FormSchema = Type.Object({
  email: Type.String({
    errorMessage: t('Please enter your email'),
  }),
  type: Type.Enum(OtpType),
});

type FormSchema = Static<typeof FormSchema>;

const ResetPasswordForm = () => {
  const [isSent, setIsSent] = useState<boolean>(false);
  const form = useForm<FormSchema>({
    resolver: typeboxResolver(FormSchema),
    defaultValues: {
      type: OtpType.PASSWORD_RESET,
    },
  });

  const { mutate, isPending } = useMutation<
    void,
    HttpError,
    CreateOtpRequestBody
  >({
    mutationFn: authenticationApi.sendOtpEmail,
    onSuccess: () => setIsSent(true),
  });

  const onSubmit: SubmitHandler<CreateOtpRequestBody> = (data) => {
    mutate(data);
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
          {isSent ? t('Check Your Inbox') : t('Reset Password')}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          {isSent ? (
            <CheckEmailNote
              email={form.getValues().email.trim().toLocaleLowerCase()}
              type={OtpType.PASSWORD_RESET}
            />
          ) : (
            t(`If the user exists we'll send you an email with a link to reset your password.`)
          )}
        </p>
      </div>

      {!isSent && (
        <Form {...form}>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); form.handleSubmit(onSubmit)(e); }}>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="w-full grid gap-2">
                  <Label htmlFor="email" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {t('Email')}
                  </Label>
                  <Input
                    {...field}
                    type="text"
                    placeholder="email@example.com"
                    className="input"
                    style={{ background: 'var(--bg-sunken)' }}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              className="btn btn-primary w-full"
              loading={isPending}
              type="submit"
              style={{ marginTop: 8 }}
            >
              {t('Send Reset Link')}
            </Button>
          </form>
        </Form>
      )}
      <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13 }}>
        <Link to="/sign-in" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
          {t('Back to sign in')}
        </Link>
      </div>
    </div>
  );
};

ResetPasswordForm.displayName = 'ResetPassword';

export { ResetPasswordForm };
