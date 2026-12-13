import { notFound } from "next/navigation";
import { projects } from "@/constants/project";
import ProjectView from "@/app/work/ProjectView";

export async function generateStaticParams() {
  return projects
    .filter((project) => Boolean(project.slug))
    .map((project) => ({
      slug: project.slug,
    }));
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    notFound();
  }

  return <ProjectView project={project} />;
}
