import { toast as sonnerToast } from 'sonner'

export const toast = {
  success: (message: string, description?: string) =>
    sonnerToast.success(message, { description }),

  error: (message: string, description?: string) =>
    sonnerToast.error(message, { description }),

  warning: (message: string, description?: string) =>
    sonnerToast.warning(message, { description }),

  info: (message: string, description?: string) =>
    sonnerToast.info(message, { description }),

  loading: (message: string) =>
    sonnerToast.loading(message),

  promise: <T>(
    promise: Promise<T>,
    opts: { loading: string; success: string | ((data: T) => string); error: string | ((err: unknown) => string) }
  ) => sonnerToast.promise(promise, opts),

  dismiss: (id?: string | number) =>
    sonnerToast.dismiss(id),
}
