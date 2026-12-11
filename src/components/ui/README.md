# Kit UI — Online Academy

Tous les composants sont pilotés par les tokens CSS (classes `bg-surface`, `text-muted`, `bg-primary`…). Importer depuis `@/components/ui/<fichier>`.
Démo complète : `/dev/design-system` (sélecteur de préréglage + clair/sombre). Composants avec état/radix = `"use client"` (utilisables depuis un Server Component).

| Composant | Fichier | Exemple |
|---|---|---|
| Button | `button` | `<Button variant="primary\|secondary\|outline\|ghost\|danger\|link" size="sm\|md\|lg\|icon" loading asChild>` ; `buttonVariants()` pour styler un `<a>` |
| LinkButton | `link-button` | `<LinkButton href="/cours" variant="outline">Voir</LinkButton>` |
| Input / Textarea / Select | `input` `textarea` `select` | `<Input invalid />` (select natif stylé) |
| Label / Field | `label` `field` | `<Field label="E-mail" hint="…" error={err} required><Input type="email" /></Field>` (relie id/aria) ; fonction enfant possible |
| Checkbox / Switch / RadioGroup | `checkbox` `switch` `radio-group` | `<Checkbox id="x" /><Label htmlFor="x">…</Label>` |
| Card | `card` | `<Card><CardHeader><CardTitle/><CardDescription/></CardHeader><CardContent/><CardFooter/></Card>` |
| Badge | `badge` | `variant="neutral\|primary\|accent\|success\|warning\|danger\|info\|outline"` |
| Alert | `alert` | `<Alert variant="danger" title="Erreur">Message</Alert>` |
| Avatar | `avatar` | `<Avatar name={user.name} src={user.avatarUrl} size="md" />` (initiales en repli) |
| Progress / ProgressRing | `progress` | `<Progress value={40} label="Cours Python" />` |
| Tabs | `tabs` | `<Tabs defaultValue="a"><TabsList><TabsTrigger value="a"/></TabsList><TabsContent value="a"/></Tabs>` |
| Dialog / ConfirmDialog | `dialog` `confirm-dialog` | `<ConfirmDialog open onOpenChange tone="danger" title onConfirm={async()=>…} />` |
| DropdownMenu / Popover / Tooltip | `dropdown-menu` `popover` `tooltip` | `<Tooltip content="Aide"><Button/></Tooltip>` |
| Toast | `toast` | `import { toast } from "@/components/ui/toast"` puis `toast.success("Enregistré")` (client ; `<Toaster/>` déjà dans le layout racine) |
| Skeleton / Spinner | `skeleton` `spinner` | `<Skeleton className="h-5 w-32" />` |
| EmptyState | `empty-state` | `<EmptyState icon={<BookOpen/>} title description action />` |
| Table | `table` | `<Table caption="…"><TableHeader>…` (défilement horizontal interne) |
| Pagination | `pagination` | `<Pagination page pageCount hrefFor={(p)=>`/cours?page=${p}`} />` (liens, serveur) |
| Breadcrumb / PageHeader | `breadcrumb` `page-header` | `<PageHeader title description breadcrumb actions />` |
| StatCard | `stat-card` | `<StatCard label value icon trend hint />` |
| SearchInput | `search-input` | `<SearchInput aria-label="Rechercher" onValueChange={…} />` |
| Kbd / Logo | `kbd` `logo` | `<Logo variant="full\|mark" />` |

## Mises en page (`@/components/layout`)
- `SiteHeader` / `SiteFooter` : déjà dans `(public)/layout.tsx` (co-branding école automatique).
- `AppShell` (`space="student|teacher|admin"`) : déjà dans les layouts `(app)`, `enseignant`, `admin`. Navigation : `nav.ts`.
- `ThemeToggle`, `BrandStyle` (layout racine).

## Branding (`@/lib/theme`)
`THEME_PRESETS`, `deriveTheme({primary, accent, radius, fontDisplay, fontBody})`, `themeToCss(theme)` (valeurs assainies), `auditTokens`.
Côté serveur : `getActiveBrand()` (`@/lib/theme/brand`). Activer une école : `/api/brand?ecole=<slug>&next=/chemin` (`ecole=none` pour la désactiver).
Utilitaires : `cn`, `formatDate`, `formatRelative`, `pluralize`, `safeInternalPath` (`@/lib/utils`).
