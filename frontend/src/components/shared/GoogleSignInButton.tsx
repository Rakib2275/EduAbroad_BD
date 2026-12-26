'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { getDashboardPathByRole, useAuthStore } from '@/store/auth.store';
import { getErrorMessage } from '@/lib/utils';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

export function GoogleSignInButton({ label = 'Continue with Google' }: { label?: string }) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || clientId.startsWith('your_')) return;

    const initGoogle = () => {
      if (!window.google || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) return;
          setLoading(true);
          try {
            const res = await authService.googleAuth({ idToken: response.credential });
            if (res.data) {
              setAuth(
                res.data.user,
                res.data.tokens.accessToken,
                res.data.tokens.refreshToken
              );
              toast.success(
                res.data.isNewUser
                  ? 'Account created with Google!'
                  : 'Signed in with Google!'
              );
              router.push(getDashboardPathByRole(res.data.user.role));
            }
          } catch (err) {
            toast.error(getErrorMessage(err, 'Google authentication failed'));
          } finally {
            setLoading(false);
          }
        },
      });
      buttonRef.current.innerHTML = '';
      const containerWidth = buttonRef.current.offsetWidth;
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        width: containerWidth ? Math.min(400, containerWidth) : 360,
        text: 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', initGoogle);
      return () => existingScript.removeEventListener('load', initGoogle);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.addEventListener('load', initGoogle);
    document.head.appendChild(script);
    return () => script.removeEventListener('load', initGoogle);
  }, [clientId, router, setAuth]);

  if (!clientId || clientId.startsWith('your_')) {
    return (
      <button
        type="button"
        disabled
        title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local to enable Google Sign-In"
        className="flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-500 opacity-75 cursor-not-allowed"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        {label} (Configure Google Client ID)
      </button>
    );
  }

  return (
    <div className="w-full">
      <div ref={buttonRef} className={loading ? 'opacity-60 pointer-events-none' : ''} />
    </div>
  );
}
