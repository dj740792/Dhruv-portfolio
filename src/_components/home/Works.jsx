import ProjectCard from "../ui/ProjectCard";
import { projects } from "@/constants/project";

export default function Works() {
  return (
    <section id="works" className="mx-auto w-full max-w-180 px-6 pt-30">
      <div className="flex flex-col gap-10 border-t border-dotted border-neutral-300 sm:flex-row sm:items-end sm:justify-between pt-10"></div>
      <h2 className="mb-10 text-lg xl:text-xl font-medium">Selected Works</h2>

      <div className="space-y-10">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.slug || project.name || index}
            project={project}
          />
        ))}
      </div>
    </section>
  );
}
