import Image from "next/image";
import { notFound } from "next/navigation";
import styles from "@/app/sections.module.scss";
import { MotionController } from "@/components/motion/MotionController";
import { DotList, PageHeader, PageSchema, pageMetadata } from "@/components/sections";
import { projects, routes } from "@/resources";

export function generateMetadata() {
  return pageMetadata(projects);
}

export default function ProjectsPage() {
  if (!routes["/projects"]) notFound();

  return (
    <div className={styles.page}>
      <MotionController />
      <PageSchema page={projects} />
      <PageHeader page={projects} />

      <section className={styles.section} aria-label={projects.label}>
        <div className={styles.projectGrid}>
          {projects.items.map((project, i) => (
            <article
              key={project.title}
              data-reveal
              style={{ "--reveal-i": i % 3 } as React.CSSProperties}
              className={`${styles.project} ${project.image ? styles.projectFeatured : ""}`}
            >
              {project.image && (
                <div className={styles.projectImage}>
                  <Image
                    src={project.image}
                    alt={project.imageAlt ?? project.title}
                    fill
                    // First card is above the fold on this page.
                    priority={i === 0}
                    sizes="(max-width: 719px) 100vw, 480px"
                  />
                </div>
              )}
              <div className={styles.projectBody}>
                <h2 className={styles.entryTitle}>{project.title}</h2>
                <p className={styles.body}>{project.description}</p>
                {project.highlight && <p className={styles.highlight}>{project.highlight}</p>}
                <DotList items={project.tags} label={`${project.title} stack`} />
                {(project.links?.github || project.links?.demo || project.links?.details) && (
                  <div className={styles.textLinks}>
                    {project.links.github && (
                      <a
                        href={project.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                      >
                        github ↗
                      </a>
                    )}
                    {project.links.demo && (
                      <a
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live demo`}
                      >
                        demo ↗
                      </a>
                    )}
                    {project.links.details && (
                      <a
                        href={project.links.details}
                        aria-label={`${project.title}: see the details`}
                      >
                        details →
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
