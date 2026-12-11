"use client";
import * as React from "react";
import { BookOpen, Download, Plus, Settings, Trash2, Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { LinkButton } from "@/components/ui/link-button";
import { Logo } from "@/components/ui/logo";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress, ProgressRing } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatCard } from "@/components/ui/stat-card";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { auditTokens, DEFAULT_DARK, DEFAULT_LIGHT, THEME_PRESET_LIST, themeToCss, type ThemeTokens, type TokenMap } from "@/lib/theme";

const COLOR_SWATCHES: { token: string; className: string; label: string }[] = [
  { token: "bg", className: "bg-bg", label: "bg" },
  { token: "bg-subtle", className: "bg-subtle", label: "subtle" },
  { token: "surface", className: "bg-surface", label: "surface" },
  { token: "surface-2", className: "bg-surface-2", label: "surface-2" },
  { token: "primary", className: "bg-primary", label: "primary" },
  { token: "primary-soft", className: "bg-primary-soft", label: "primary-soft" },
  { token: "accent", className: "bg-accent", label: "accent" },
  { token: "accent-soft", className: "bg-accent-soft", label: "accent-soft" },
  { token: "success", className: "bg-success", label: "success" },
  { token: "warning", className: "bg-warning", label: "warning" },
  { token: "danger", className: "bg-danger", label: "danger" },
  { token: "info", className: "bg-info", label: "info" },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 id={id} className="border-b border-border pb-2 font-display text-2xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="space-y-2">
      {label ? <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p> : null}
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "danger", "link"];
const BADGES: BadgeVariant[] = ["neutral", "primary", "accent", "success", "warning", "danger", "info", "outline"];

export function Showcase() {
  const [presetId, setPresetId] = React.useState("atelier");
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(3);

  const preset = THEME_PRESET_LIST.find((p) => p.id === presetId) ?? THEME_PRESET_LIST[0];
  // Les aperçus ne surchargent rien pour le thème par défaut (il vient de globals.css).
  const css = React.useMemo(() => (presetId === "atelier" ? "" : themeToCss(preset.theme as ThemeTokens)), [preset, presetId]);
  const issues = React.useMemo(
    () => [
      ...auditTokens({ ...DEFAULT_LIGHT, ...(preset.theme.light as TokenMap) }).map((i) => ({ ...i, mode: "clair" })),
      ...auditTokens({ ...DEFAULT_DARK, ...(preset.theme.dark as TokenMap) }).map((i) => ({ ...i, mode: "sombre" })),
    ],
    [preset],
  );
  const fonts = preset.theme.googleFonts ?? [];

  return (
    <div className="min-h-screen bg-bg text-fg">
      {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {fonts.map((spec) => (
        // eslint-disable-next-line @next/next/no-page-custom-font
        <link key={spec} rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${spec.replace(/ /g, "+")}&display=swap`} />
      ))}

      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <span className="hidden text-sm text-muted sm:inline">Design system</span>
          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="preset" className="sr-only">
              Préréglage de thème
            </label>
            <Select id="preset" value={presetId} onChange={(e) => setPresetId(e.target.value)} className="h-9 w-48">
              {THEME_PRESET_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6">
        <PageHeader
          title="Kit d'interface"
          description={`${preset.name} — ${preset.description}`}
          breadcrumb={[{ label: "Développement", href: "/dev/design-system" }, { label: "Design system" }]}
          actions={
            <Button variant="outline" onClick={() => toast.info("Thème appliqué", { description: preset.name })}>
              Tester une notification
            </Button>
          }
        />

        <Section id="theme" title="Thème et couleurs">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {COLOR_SWATCHES.map((c) => (
              <div key={c.token} className="overflow-hidden rounded-md border border-border">
                <div className={`h-14 ${c.className}`} />
                <p className="bg-surface px-2 py-1 font-mono text-xs">{c.label}</p>
              </div>
            ))}
          </div>
          {issues.length === 0 ? (
            <Alert variant="success" title="Contrastes AA validés">
              Tous les couples texte/fond obligatoires de « {preset.name} » atteignent 4,5:1 (3:1 pour bordures et focus), en clair et en sombre.
            </Alert>
          ) : (
            <Alert variant="warning" title={`${issues.length} couple(s) sous le seuil AA`}>
              {issues.slice(0, 5).map((i) => `${i.mode} : ${i.fg} sur ${i.bg} = ${i.ratio}`).join(" · ")}
            </Alert>
          )}
          <div className="space-y-2 rounded-lg border border-border bg-surface p-5">
            <p className="font-display text-4xl font-bold">Titre display — Aa Éé Çç</p>
            <p className="font-display text-2xl font-semibold">Sous-titre de section</p>
            <p>
              Texte courant en police body : l&apos;apprentissage de l&apos;informatique passe par la pratique. Voici un{" "}
              <a href="#theme" className="text-primary underline underline-offset-4 hover:opacity-80">
                lien
              </a>{" "}
              et du <code className="rounded-sm bg-subtle px-1.5 py-0.5 text-sm">code_en_ligne()</code>.
            </p>
            <p className="text-muted">Texte secondaire (muted). </p>
            <p className="text-faint">Texte discret (faint).</p>
            <pre className="overflow-x-auto rounded-md bg-subtle p-3 font-mono text-sm">{`def bonjour(nom):\n    return f"Bonjour {nom} !"  # -> ≠ ≥`}</pre>
          </div>
        </Section>

        <Section id="boutons" title="Boutons">
          {(["sm", "md", "lg"] as const).map((size) => (
            <Row key={size} label={`Taille ${size}`}>
              {VARIANTS.map((v) => (
                <Button key={v} variant={v} size={size}>
                  {v === "primary" ? <Plus aria-hidden="true" className="size-4" /> : null}
                  {v}
                </Button>
              ))}
            </Row>
          ))}
          <Row label="États">
            <Button disabled>Désactivé</Button>
            <Button variant="outline" disabled>
              Désactivé
            </Button>
            <Button loading>Enregistrement</Button>
            <Button variant="danger" loading>
              Suppression
            </Button>
            <Tooltip content="Télécharger">
              <Button variant="outline" size="icon" aria-label="Télécharger">
                <Download aria-hidden="true" className="size-4" />
              </Button>
            </Tooltip>
            <LinkButton href="/dev/design-system" variant="secondary">
              LinkButton
            </LinkButton>
            <Button asChild variant="ghost">
              <a href="#boutons">asChild (lien)</a>
            </Button>
          </Row>
        </Section>

        <Section id="formulaires" title="Formulaires">
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Adresse e-mail" hint="Nous ne la partagerons jamais." required>
              <Input type="email" placeholder="vous@exemple.fr" />
            </Field>
            <Field label="Mot de passe" error="Le mot de passe doit contenir au moins 8 caractères." required>
              <Input type="password" defaultValue="abc" />
            </Field>
            <Field label="Champ désactivé">
              <Input disabled defaultValue="Valeur verrouillée" />
            </Field>
            <Field label="Niveau">
              <Select defaultValue="debutant">
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé</option>
              </Select>
            </Field>
            <Field label="Message" className="md:col-span-2" hint="Markdown accepté.">
              <Textarea placeholder="Votre question…" />
            </Field>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox id="c1" defaultChecked />
                <Label htmlFor="c1">Recevoir les rappels de révision</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="c2" />
                <Label htmlFor="c2">Partager ma progression</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="c3" disabled />
                <Label htmlFor="c3">Option indisponible</Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch id="s1" defaultChecked aria-label="Mode concentré" />
                <Label htmlFor="s1">Mode concentré</Label>
              </div>
            </div>
            <RadioGroup defaultValue="b" aria-label="Rythme">
              {[
                ["a", "Quotidien"],
                ["b", "Hebdomadaire"],
                ["c", "Libre"],
              ].map(([v, l]) => (
                <div key={v} className="flex items-center gap-2">
                  <RadioGroupItem value={v} id={`r-${v}`} />
                  <Label htmlFor={`r-${v}`}>{l}</Label>
                </div>
              ))}
            </RadioGroup>
            <div className="md:col-span-2">
              <SearchInput aria-label="Rechercher dans la démo" value={search} onValueChange={setSearch} className="max-w-sm" />
            </div>
          </div>
        </Section>

        <Section id="retours" title="Badges, alertes et indicateurs">
          <Row label="Badges">
            {BADGES.map((b) => (
              <Badge key={b} variant={b}>
                {b}
              </Badge>
            ))}
          </Row>
          <div className="grid gap-3 md:grid-cols-2">
            <Alert variant="info" title="Information">
              Votre prochaine révision est prévue demain.
            </Alert>
            <Alert variant="success" title="Bravo !">
              Leçon terminée, +20 XP.
            </Alert>
            <Alert variant="warning" title="Attention">
              Votre session expire dans 5 minutes.
            </Alert>
            <Alert variant="danger" title="Erreur">
              L&apos;enregistrement a échoué.
            </Alert>
          </div>
          <div className="grid items-center gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <Progress value={35} label="Cours Python" />
              <Progress value={72} tone="success" label="Parcours web" />
              <Progress value={100} tone="accent" size="sm" label="Module terminé" />
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <ProgressRing value={25} />
              <ProgressRing value={68} tone="success" size={80} />
              <ProgressRing value={100} tone="accent" size={48} strokeWidth={5}>
                ✓
              </ProgressRing>
              <Spinner size="sm" />
              <Spinner />
              <Spinner size="lg" />
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </div>
          </div>
          <Row label="Avatars">
            <Avatar name="Camille Durand" size="xs" />
            <Avatar name="Camille Durand" size="sm" />
            <Avatar name="Léa Martin" />
            <Avatar name="Amine" size="lg" />
            <Avatar name="Jean-Pierre Dupont" size="xl" />
            <Avatar name="Image cassée" src="/image-inexistante.png" />
          </Row>
        </Section>

        <Section id="cartes" title="Cartes et statistiques">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Étudiants actifs" value="1 248" icon={<Users />} trend={{ value: "+12 %", direction: "up" }} hint="sur 7 jours" />
            <StatCard label="Cours publiés" value="42" icon={<BookOpen />} hint="dont 3 brouillons" />
            <StatCard label="Taux de réussite" value="86 %" trend={{ value: "−2 pts", direction: "down" }} />
            <StatCard label="Série en cours" value="9 j" icon={<Settings />} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <Badge variant="primary" className="w-fit">
                  Débutant
                </Badge>
                <CardTitle>Introduction à Python</CardTitle>
                <CardDescription>Variables, boucles et fonctions : vos premiers scripts en 12 leçons.</CardDescription>
              </CardHeader>
              <CardContent>
                <Progress value={40} label="Progression Python" />
              </CardContent>
              <CardFooter className="justify-between">
                <span className="text-sm text-muted">4 h 30</span>
                <Button size="sm">Continuer</Button>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-7 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-2.5 w-full" />
                <Skeleton className="h-10 w-32" />
              </CardContent>
            </Card>
          </div>
        </Section>

        <Section id="navigation" title="Onglets, fil d'Ariane, pagination">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Cours", href: "/cours" }, { label: "Python" }]} />
          <Tabs defaultValue="apercu">
            <TabsList aria-label="Sections du cours">
              <TabsTrigger value="apercu">Aperçu</TabsTrigger>
              <TabsTrigger value="programme">Programme</TabsTrigger>
              <TabsTrigger value="avis">Avis</TabsTrigger>
            </TabsList>
            <TabsContent value="apercu">Un aperçu clair du cours et de ses objectifs.</TabsContent>
            <TabsContent value="programme">Modules, leçons et évaluations.</TabsContent>
            <TabsContent value="avis">Les retours des étudiants.</TabsContent>
          </Tabs>
          <Pagination page={page} pageCount={9} hrefFor={(p) => `#page-${p}`} />
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Page − (état : {page})
            </Button>
          </div>
        </Section>

        <Section id="tableau" title="Tableau">
          <Table caption="Derniers inscrits">
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Progression</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ["Camille Durand", "Étudiante", 72, "success", "Actif"],
                ["Yanis Benali", "Enseignant", 100, "info", "Invité"],
                ["Sophie Martin", "Étudiante", 12, "warning", "Inactif"],
              ].map(([name, role, p, tone, status]) => (
                <TableRow key={name as string}>
                  <TableCell className="font-medium">{name}</TableCell>
                  <TableCell>{role}</TableCell>
                  <TableCell className="w-48">
                    <Progress value={p as number} size="sm" label={`Progression de ${name}`} />
                  </TableCell>
                  <TableCell>
                    <Badge variant={tone as BadgeVariant}>{status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        <Section id="overlays" title="Dialogues, menus, info-bulles et notifications">
          <Row>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Ouvrir un dialogue</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Renommer le cours</DialogTitle>
                  <DialogDescription>Le nouveau titre sera visible immédiatement par vos étudiants.</DialogDescription>
                </DialogHeader>
                <Field label="Titre">
                  <Input defaultValue="Introduction à Python" />
                </Field>
                <DialogFooter>
                  <Button variant="outline">Annuler</Button>
                  <Button>Enregistrer</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              <Trash2 aria-hidden="true" className="size-4" /> Supprimer…
            </Button>
            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              tone="danger"
              title="Supprimer ce cours ?"
              description="Cette action est définitive : leçons, quiz et progression associés seront perdus."
              confirmLabel="Supprimer"
              onConfirm={async () => {
                await new Promise((r) => setTimeout(r, 700));
                toast.success("Cours supprimé");
              }}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Menu déroulant</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Settings aria-hidden="true" /> Paramètres
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download aria-hidden="true" /> Exporter
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem danger>
                  <Trash2 aria-hidden="true" /> Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">Popover</Button>
              </PopoverTrigger>
              <PopoverContent>
                <p className="text-sm font-semibold">Astuce</p>
                <p className="mt-1 text-sm text-muted">
                  Appuyez sur <Kbd>Échap</Kbd> pour fermer.
                </p>
              </PopoverContent>
            </Popover>
            <Tooltip content="Je suis une info-bulle">
              <Button variant="ghost">Survolez-moi</Button>
            </Tooltip>
          </Row>
          <Row label="Toasts">
            <Button variant="outline" onClick={() => toast.success("Enregistré", { description: "Vos modifications sont sauvegardées." })}>
              Succès
            </Button>
            <Button variant="outline" onClick={() => toast.error("Échec de l'envoi", { description: "Vérifiez votre connexion." })}>
              Erreur
            </Button>
            <Button variant="outline" onClick={() => toast.info("Nouvelle leçon disponible")}>
              Info
            </Button>
          </Row>
        </Section>

        <Section id="vide" title="État vide">
          <EmptyState
            icon={<BookOpen />}
            title="Aucun cours pour l'instant"
            description="Inscrivez-vous à un parcours pour retrouver ici vos cours en cours."
            action={<LinkButton href="/parcours">Découvrir les parcours</LinkButton>}
          />
        </Section>
      </main>
    </div>
  );
}
