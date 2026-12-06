import { typeboxResolver } from '@hookform/resolvers/typebox';
import { Static, Type } from '@sinclair/typebox';
import { t } from 'i18next';
import { Plus, Edit2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { oauthAppsMutations } from '@/features/connections/lib/oauth-apps-hooks';
import { PieceIcon } from '@/features/pieces/components/piece-icon';
import { piecesHooks } from '@/features/pieces/lib/pieces-hooks';
import { OAuthApp } from '@neotrix/ee-shared';
import { PropertyType, PieceMetadataModelSummary } from '@neotrix/pieces-framework';
import { OAuth2GrantType, isNil } from '@neotrix/shared';

type ConfigureOAuth2DialogProps = {
  existingApp?: OAuthApp;
  onConfigurationDone: () => void;
};

const OAuth2FormValues = Type.Object({
  pieceName: Type.String({ minLength: 1 }),
  clientId: Type.String({ minLength: 1 }),
  clientSecret: Type.String({ minLength: 1 }),
});
type OAuth2FormValues = Static<typeof OAuth2FormValues>;

export const ConfigureOAuth2Dialog = ({ existingApp, onConfigurationDone }: ConfigureOAuth2DialogProps) => {
  const [open, setOpen] = useState(false);
  const isEditing = !!existingApp;

  const form = useForm<OAuth2FormValues>({
    resolver: typeboxResolver(OAuth2FormValues),
    defaultValues: {
      pieceName: existingApp?.pieceName ?? '',
      clientId: existingApp?.clientId ?? '',
      clientSecret: '', // Always require re-entry of secret
    },
  });

  const { pieces } = piecesHooks.usePieces({
    searchQuery: '',
    includeTags: false,
    includeHidden: false,
  });

  const oauth2Pieces = (pieces ?? []).filter(shouldShowOauth2SettingForPiece);

  const { mutate: upsert, isPending: isUpserting } =
    oauthAppsMutations.useUpsertOAuthApp(() => {}, setOpen, onConfigurationDone);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          form.reset();
        }
        setOpen(isOpen);
      }}
    >
      <DialogTrigger asChild>
        {isEditing ? (
          <Button variant="ghost" size="sm" className="hover:bg-accent">
            <Edit2 className="size-4" />
          </Button>
        ) : (
          <Button size="sm">
            <Plus className="mr-2 size-4" />
            {t('Add Provider')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? t('Edit OAuth App') : t('Add OAuth Provider')}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            className="grid space-y-4 mt-4"
            onSubmit={form.handleSubmit((data) => {
              upsert({
                clientId: data.clientId,
                clientSecret: data.clientSecret,
                pieceName: data.pieceName,
              });
            })}
          >
            <FormField
              name="pieceName"
              control={form.control}
              render={({ field }) => (
                <FormItem className="grid space-y-2">
                  <Label htmlFor="pieceName">{t('Provider Piece')}</Label>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isEditing}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('Select an OAuth Integration')} />
                    </SelectTrigger>
                    <SelectContent>
                      {oauth2Pieces.map((p) => (
                        <SelectItem key={p.name} value={p.name}>
                          <div className="flex items-center gap-2">
                            <PieceIcon
                              circle={true}
                              size={'sm'}
                              border={true}
                              displayName={p.displayName}
                              logoUrl={p.logoUrl}
                              showTooltip={false}
                            />
                            {p.displayName}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="clientId"
              control={form.control}
              render={({ field }) => (
                <FormItem className="grid space-y-2">
                  <Label htmlFor="clientId">{t('Client ID')}</Label>
                  <Input {...field} required id="clientId" className="rounded-sm" />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="clientSecret"
              control={form.control}
              render={({ field }) => (
                <FormItem className="grid space-y-2">
                  <Label htmlFor="clientSecret">{t('Client Secret')}</Label>
                  <Input {...field} required id="clientSecret" type="password" className="rounded-sm" />
                  <FormMessage />
                </FormItem>
              )}
            />
            {form?.formState?.errors?.root?.serverError && (
              <FormMessage>
                {form.formState.errors.root.serverError.message}
              </FormMessage>
            )}

            <DialogFooter className="mt-4">
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>
                {t('Cancel')}
              </Button>
              <Button loading={isUpserting} disabled={!form.formState.isValid} type="submit">
                {t('Save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

ConfigureOAuth2Dialog.displayName = 'ConfigureOAuth2Dialog';

function shouldShowOauth2SettingForPiece(piece: PieceMetadataModelSummary) {
  const pieceAuth = Array.isArray(piece.auth)
    ? piece.auth.find((auth) => auth.type === PropertyType.OAUTH2)
    : piece.auth;
  if (isNil(pieceAuth)) {
    return false;
  }
  if (pieceAuth.type !== PropertyType.OAUTH2) {
    return false;
  }
  if (pieceAuth.grantType === OAuth2GrantType.CLIENT_CREDENTIALS) {
    return false;
  }
  return true;
}
