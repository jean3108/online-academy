import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getManagedCourse } from "@/lib/teaching/access";
import { StatusBadge } from "../../_components/status-badge";
import { CourseTabs } from "./_components/course-tabs";

export default async function CourseBuilderLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { course } = await getManagedCourse(id);
  return (
    <div>
      <Breadcrumb className="mb-3" items={[{ label: "Mes cours", href: "/enseignant/cours" }, { label: course.title }]} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span aria-hidden="true" className="text-3xl">
          {course.emoji ?? "📘"}
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{course.title}</h1>
        <StatusBadge status={course.status} />
        {course.status === "published" ? (
          <Link href={`/cours/${course.slug}`} className="inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4">
            Voir dans le catalogue <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
      <CourseTabs courseId={id} />
      <div className="mt-6">{children}</div>
    </div>
  );
}
