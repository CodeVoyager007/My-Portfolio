import { config } from "@/data/config";

export const allProjects = [...config.featuredProjects, ...config.secondaryProjects];

/** Projects sorted by config.projectOrder; ids missing from the list go last. */
export function orderedProjects() {
  const rank = (id: number) => {
    const i = config.projectOrder.indexOf(id);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return [...allProjects].sort((a, b) => rank(a.id) - rank(b.id));
}
