/**
 * Configuration centralisée de la navigation (en-tête public, barre latérale des espaces connectés).
 * Module sans dépendance serveur : importable côté client comme côté serveur.
 */
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Brain,
  Dumbbell,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Library,
  MessageCircleQuestion,
  Route,
  School,
  Settings,
  StickyNote,
  Trophy,
  User,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/db/schema";

export interface NavLink {
  label: string;
  href: string;
  icon?: LucideIcon;
  /** Si vrai, n'est actif que sur l'URL exacte (ex. pages d'accueil d'un espace). */
  exact?: boolean;
}

export interface NavSection {
  title?: string;
  items: NavLink[];
}

export type Space = "student" | "teacher" | "admin";

export const PUBLIC_NAV: NavLink[] = [
  { label: "Parcours", href: "/parcours" },
  { label: "Cours", href: "/cours" },
  { label: "Écoles", href: "/ecoles" },
  { label: "FAQ", href: "/faq" },
];

export const SPACE_LABELS: Record<Space, string> = {
  student: "Espace étudiant",
  teacher: "Espace enseignant",
  admin: "Administration",
};

export const SPACE_HOME: Record<Space, string> = {
  student: "/tableau-de-bord",
  teacher: "/enseignant",
  admin: "/admin",
};

export const SPACE_ICONS: Record<Space, LucideIcon> = {
  student: GraduationCap,
  teacher: BookMarked,
  admin: BarChart3,
};

export const SPACE_NAV: Record<Space, NavSection[]> = {
  student: [
    {
      items: [
        { label: "Tableau de bord", href: "/tableau-de-bord", icon: LayoutDashboard, exact: true },
        { label: "Mes cours", href: "/mes-cours", icon: BookOpen },
      ],
    },
    {
      title: "Apprendre",
      items: [
        { label: "Révisions", href: "/revisions", icon: Brain },
        { label: "Entraînement", href: "/entrainement", icon: Dumbbell },
        { label: "Classement", href: "/classement", icon: Trophy },
      ],
    },
    {
      title: "Mon espace",
      items: [
        { label: "Mes questions", href: "/mes-questions", icon: MessageCircleQuestion },
        { label: "Mes notes", href: "/mes-notes", icon: StickyNote },
        { label: "Mes certificats", href: "/mes-certificats", icon: Award },
      ],
    },
    {
      title: "Compte",
      items: [
        { label: "Profil", href: "/profil", icon: User },
        { label: "Paramètres", href: "/parametres", icon: Settings },
      ],
    },
  ],
  teacher: [
    {
      items: [
        { label: "Vue d'ensemble", href: "/enseignant", icon: LayoutDashboard, exact: true },
        { label: "Mes cours", href: "/enseignant/cours", icon: BookOpen },
        { label: "Parcours", href: "/enseignant/parcours", icon: Route },
      ],
    },
    {
      title: "Suivi",
      items: [
        { label: "Questions", href: "/enseignant/questions", icon: MessageCircleQuestion },
        { label: "Classes", href: "/enseignant/classes", icon: UsersRound },
      ],
    },
    {
      title: "Compte",
      items: [
        { label: "Profil", href: "/profil", icon: User },
        { label: "Paramètres", href: "/parametres", icon: Settings },
      ],
    },
  ],
  admin: [
    {
      items: [{ label: "Vue d'ensemble", href: "/admin", icon: LayoutDashboard, exact: true }],
    },
    {
      title: "Gestion",
      items: [
        { label: "Utilisateurs", href: "/admin/utilisateurs", icon: Users },
        { label: "Écoles", href: "/admin/ecoles", icon: School },
        { label: "Parcours", href: "/admin/parcours", icon: Route },
        { label: "Cours", href: "/admin/cours", icon: BookOpen },
        { label: "Contenu", href: "/admin/contenu", icon: Library },
      ],
    },
    {
      title: "Ressources",
      items: [
        { label: "FAQ", href: "/faq", icon: HelpCircle },
        { label: "Documentation", href: "/cours", icon: FileText },
      ],
    },
  ],
};

/** Espaces auxquels un rôle a accès (pour basculer de l'un à l'autre). */
export function spacesForRole(role: Role): Space[] {
  if (role === "admin") return ["student", "teacher", "admin"];
  if (role === "teacher") return ["student", "teacher"];
  return ["student"];
}

/** Vrai si `pathname` correspond au lien (avec gestion des sous-chemins). */
export function isActive(pathname: string, link: Pick<NavLink, "href" | "exact">): boolean {
  if (pathname === link.href) return true;
  if (link.exact) return false;
  return pathname.startsWith(`${link.href}/`);
}
