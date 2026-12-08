import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "./GoogleIcon";
import { signInWithProvider } from "@/lib/authMfaFlow";

// Brand marks drawn inline so no extra package is needed.
function FacebookIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z"
      />
    </svg>
  );
}

function AppleIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 1.43c0 1.14-.42 2.2-1.25 3.03-.99.98-2.09 1.55-3.2 1.46-.14-1.12.39-2.27 1.2-3.09.9-.92 2.16-1.55 3.25-1.4zM20.9 17.1c-.55 1.28-.82 1.85-1.53 2.98-.99 1.58-2.38 3.55-4.11 3.56-1.53.02-1.93-1-4.01-.99-2.08.01-2.52 1.01-4.05.99-1.73-.02-3.05-1.8-4.04-3.38-2.78-4.36-3.06-9.28-1.14-11.92C3.38 6.46 5.53 5.36 7.55 5.36c2.06 0 3.35 1.01 5.05 1.01 1.65 0 2.65-1.01 5.03-1.01 1.8 0 3.71.98 5.07 2.68-4.45 2.44-3.73 8.8.2 9.06z" />
    </svg>
  );
}

function MicrosoftIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="10" height="10" fill="#F25022" />
      <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
      <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
      <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
    </svg>
  );
}

const PROVIDERS = [
  { id: "google", label: "Google", icon: GoogleIcon },
  { id: "facebook", label: "Facebook", icon: FacebookIcon },
  { id: "apple", label: "Apple", icon: AppleIcon },
  { id: "microsoft", label: "Microsoft", icon: MicrosoftIcon },
];

// Sign-in (and first-time sign-up) with a social account. The platform creates the
// app account automatically on the first sign-in, so there is no separate form.
export function SocialButtons({ returnTo, onError }) {
  const [pending, setPending] = useState("");

  function start(provider) {
    setPending(provider.id);
    signInWithProvider(provider.id, returnTo).catch((err) => {
      setPending("");
      onError?.(err?.message || `Não foi possível entrar com ${provider.label}`);
    });
  }

  return (
    <div className="mb-4">
      <div className="grid grid-cols-2 gap-2">
        {PROVIDERS.map((provider) => {
          const Icon = provider.icon;
          const busy = pending === provider.id;
          return (
            <Button
              key={provider.id}
              type="button"
              variant="outline"
              className="h-12 justify-center gap-2 px-3 text-sm font-medium"
              onClick={() => start(provider)}
              disabled={Boolean(pending)}
              aria-label={`Entrar com ${provider.label}`}
            >
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Icon className="h-5 w-5 shrink-0" />
              )}
              <span className="truncate">{provider.label}</span>
            </Button>
          );
        })}
      </div>
      <p className="mt-2.5 text-center text-[11px] leading-relaxed text-muted-foreground">
        Sem formulário: sua conta é criada automaticamente no primeiro acesso com uma rede social.
      </p>
    </div>
  );
}