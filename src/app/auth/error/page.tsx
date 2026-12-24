import Link from "next/link";
import { createNoIndexMetadata } from "@/utils/seo";

export const metadata = createNoIndexMetadata(
  "Sign-in Error",
  "Get help if you are having trouble signing in to Massimo."
);

const getErrorMessage = (error: string | string[] | undefined) => {
  const code = Array.isArray(error) ? error[0] : error;

  switch (code) {
    case "AccessDenied":
      return "Your account isn’t allowed to sign in here. Contact the restaurant if you think this is a mistake.";
    case "Configuration":
      return "Sign-in is temporarily unavailable. Please contact the restaurant.";
    case "OAuthSignin":
    case "OAuthCallback":
    case "OAuthCreateAccount":
    case "Callback":
      return "Google sign-in couldn’t be completed. Please try again.";
    default:
      return "We couldn’t sign you in. Please try again.";
  }
};

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;

  return (
    <section className="success-card" role="alert">
      <span className="eyebrow">Account access</span>
      <h1 className="section-heading">Sign-in didn’t work.</h1>
      <p className="section-copy">{getErrorMessage(error)}</p>
      <div className="error-actions">
        <Link href="/login" className="button-primary">
          Try signing in again
        </Link>
        <Link href="/menu" className="button-secondary">
          Browse the menu
        </Link>
      </div>
    </section>
  );
}
