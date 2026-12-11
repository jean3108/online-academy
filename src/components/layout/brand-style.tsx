import { getActiveBrand } from "@/lib/theme/brand";

/**
 * Injecte le CSS de branding de l'école active (assaini par `themeToCss`) et ses polices Google Fonts.
 * À placer dans le <head> du layout racine.
 */
export async function BrandStyle() {
  const brand = await getActiveBrand();
  if (!brand) return null;
  return (
    <>
      {brand.fontsHref ? (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="stylesheet" href={brand.fontsHref} />
        </>
      ) : null}
      {brand.css ? <style data-brand={brand.school.slug} dangerouslySetInnerHTML={{ __html: brand.css }} /> : null}
    </>
  );
}
