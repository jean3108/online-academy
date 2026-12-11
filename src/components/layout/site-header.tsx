import { getCurrentUser } from "@/lib/auth";
import { getActiveBrand } from "@/lib/theme/brand";
import { Logo } from "@/components/ui/logo";
import { PUBLIC_NAV, SPACE_HOME, spacesForRole } from "./nav";
import { SiteHeaderBar } from "./site-header-bar";

/** En-tête public : logo (ou co-branding « École × Online Academy »), navigation, connexion / menu utilisateur. */
export async function SiteHeader() {
  const [user, brand] = await Promise.all([getCurrentUser(), getActiveBrand()]);

  const logo = brand ? (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="flex min-w-0 items-center gap-2">
        {brand.school.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- logos d'écoles : hôtes externes arbitraires
          <img src={brand.school.logoUrl} alt="" className="h-8 w-auto max-w-28 object-contain" referrerPolicy="no-referrer" />
        ) : null}
        <span className="truncate font-display text-base font-bold tracking-tight">{brand.school.shortName ?? brand.school.name}</span>
      </span>
      <span aria-hidden="true" className="text-lg font-light text-faint">
        ×
      </span>
      <Logo variant="mark" size={26} />
      <span className="sr-only">en partenariat avec Online Academy</span>
    </span>
  ) : (
    <Logo />
  );

  return (
    <SiteHeaderBar
      logo={logo}
      links={PUBLIC_NAV}
      user={user ? { name: user.name, email: user.email, avatarUrl: user.avatarUrl } : null}
      homeHref={user ? (user.role === "admin" ? SPACE_HOME.admin : user.role === "teacher" ? SPACE_HOME.teacher : SPACE_HOME.student) : "/connexion"}
      otherSpaces={user ? spacesForRole(user.role).filter((s) => s !== "student") : []}
      leaveBrandHref={brand?.source === "cookie" ? "/api/brand?ecole=none&next=/" : undefined}
      brandName={brand?.school.shortName ?? brand?.school.name}
    />
  );
}
