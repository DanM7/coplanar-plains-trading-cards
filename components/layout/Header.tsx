import Link from "next/link";
import { SignInButtons } from "@/components/auth/SignInButtons";
import { UNIVERSE_BRAND } from "@/constants/project";

import { isDevToolsEnabled } from "@/lib/dev-only";

export function Header() {
  const showEditorLink = isDevToolsEnabled();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-logo">
          {UNIVERSE_BRAND}
          <span className="site-logo__sub">Trading Cards</span>
        </Link>
        <nav className="site-nav">
          <Link href="/pack">Open Pack</Link>
          <Link href="/binder">Binder</Link>
          <Link href="/collection">Collection</Link>
          {showEditorLink && (
            <Link href="/editor" className="site-nav__dev">
              Editor
            </Link>
          )}
        </nav>
        <SignInButtons />
      </div>
    </header>
  );
}
