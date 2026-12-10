import Image from "next/image";
import { notFound } from "next/navigation";
import styles from "@/app/sections.module.scss";
import { EmailButton } from "@/components/EmailButton";
import { MotionController } from "@/components/motion/MotionController";
import { SectionRail } from "@/components/motion/SectionRail";
import {
  cvAvailable,
  DotList,
  PageHeader,
  PageSchema,
  pageMetadata,
  SectionHeader,
} from "@/components/sections";
import { about, home, person, routes, social } from "@/resources";

export function generateMetadata() {
  return pageMetadata(about);
}

const linkedin = social.find((item) => item.name === "LinkedIn")?.link;
const github = social.find((item) => item.name === "GitHub")?.link;

const { work, studies, parascolaire: leadership, technical, certifications } = about;
const showLeadership = Boolean(leadership?.display && leadership.activities.length > 0);

// Order matches the page; sections that are switched off are left out.
const railSections = [
  { id: "what-i-do", label: "What I do", show: true },
  { id: "experience", label: work.title, show: work.display && work.experiences.length > 0 },
  {
    id: "education",
    label: studies.title,
    show: studies.display && studies.institutions.length > 0,
  },
  {
    id: "leadership",
    label: leadership?.title ?? "Leadership",
    show: showLeadership || Boolean(certifications?.length),
  },
  { id: "contact", label: "Contact", show: true },
]
  .filter((section) => section.show)
  .map(({ id, label }) => ({ id, label }));

export default function AboutPage() {
  if (!routes["/about"]) notFound();

  return (
    <div className={styles.page}>
      <MotionController />
      <SectionRail sections={railSections} />
      <PageSchema page={about} />
      <PageHeader page={about} heading="About me" />

      {/* ---------- What I do ---------- */}
      <section id="what-i-do" className={styles.section} aria-labelledby="what-i-do-title">
        <SectionHeader title="What I do" id="what-i-do" />
        <p className={styles.lead}>{home.subline}</p>

        {technical.display && (
          <dl className={styles.skills}>
            {technical.skills.map((group) => (
              <div key={group.title} className={styles.skillRow}>
                <dt className={styles.label}>{group.title}</dt>
                <dd>
                  <DotList items={(group.tags ?? []).map((tag) => tag.name)} />
                </dd>
              </div>
            ))}
            {technical.spokenLanguages && technical.spokenLanguages.length > 0 && (
              <div className={styles.skillRow}>
                <dt className={styles.label}>Languages</dt>
                <dd>
                  <DotList items={technical.spokenLanguages} />
                </dd>
              </div>
            )}
          </dl>
        )}
      </section>

      {/* ---------- Experience ---------- */}
      {work.display && work.experiences.length > 0 && (
        <section
          id="experience"
          className={styles.section}
          data-reveal
          aria-labelledby="experience-title"
        >
          <SectionHeader title={work.title} id="experience" />
          <ol className={styles.timeline}>
            {work.experiences.map((exp, i) => (
              <li
                key={exp.company}
                id={exp.id}
                className={styles.entry}
                data-reveal
                style={{ "--reveal-i": i % 3 } as React.CSSProperties}
              >
                <div className={styles.entryMeta}>
                  <span>{exp.timeframe}</span>
                  {exp.location && <span>{exp.location}</span>}
                </div>
                <div className={styles.entryBody}>
                  <h3 className={styles.entryTitle}>{exp.role}</h3>
                  <p className={styles.entryOrg}>
                    {exp.logo && (
                      <Image
                        src={exp.logo}
                        alt=""
                        width={20}
                        height={20}
                        className={styles.orgLogo}
                      />
                    )}
                    <span>
                      {exp.company}
                      {exp.type && <span className={styles.muted}> · {exp.type}</span>}
                    </span>
                  </p>
                  {exp.description && <p className={styles.body}>{exp.description}</p>}
                  {exp.achievements.length > 0 && (
                    <ul className={styles.bullets}>
                      {exp.achievements.map((achievement, j) => (
                        <li key={`${exp.company}-achievement-${j}`}>{achievement}</li>
                      ))}
                    </ul>
                  )}
                  {exp.skills && exp.skills.length > 0 && (
                    <DotList items={exp.skills} label="Skills" />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ---------- Education ---------- */}
      {studies.display && studies.institutions.length > 0 && (
        <section
          id="education"
          className={styles.section}
          data-reveal
          aria-labelledby="education-title"
        >
          <SectionHeader title={studies.title} id="education" />
          <ol className={styles.timeline}>
            {studies.institutions.map((institution) => (
              <li key={institution.name} className={styles.entry}>
                <div className={styles.entryMeta}>
                  {institution.timeframe && <span>{institution.timeframe}</span>}
                  {institution.location && <span>{institution.location}</span>}
                </div>
                <div className={styles.entryBody}>
                  <h3 className={styles.entryTitle}>{institution.name}</h3>
                  <p className={styles.body}>{institution.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ---------- Leadership & certifications ---------- */}
      {(showLeadership || Boolean(certifications?.length)) && (
        <section
          id="leadership"
          className={styles.section}
          data-reveal
          aria-labelledby="leadership-title"
        >
          <SectionHeader title={leadership?.title ?? "Leadership"} id="leadership" />
          <div className={styles.twoCol}>
            {showLeadership && leadership && (
              <ul className={styles.plainList}>
                {leadership.activities.map((activity) => (
                  <li key={`${activity.role}-${activity.name}`}>
                    <p className={styles.itemTitle}>
                      {activity.role}, {activity.name}
                    </p>
                    {activity.timeframe && <p className={styles.itemMeta}>{activity.timeframe}</p>}
                    {activity.description && (
                      <p className={styles.itemDesc}>{activity.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {certifications && certifications.length > 0 && (
              <div>
                <h3 className={styles.label}>Certifications</h3>
                <DotList items={certifications} />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ---------- Contact ---------- */}
      <section
        id="contact"
        className={`${styles.section} ${styles.sectionCentered}`}
        data-reveal
        aria-labelledby="contact-title"
      >
        <SectionHeader title="Contact" id="contact" />
        <div className={styles.contact}>
          <p className={styles.contactHeadline}>
            Let&apos;s build something secure together
            <span className={styles.accentDot}>.</span>
          </p>
          {home.openTo && (
            <p className={styles.body}>
              <strong>Open to:</strong> {home.openTo}
            </p>
          )}
          <ul className={styles.contactLinks}>
            <li>
              <EmailButton
                label="Email"
                className={`${styles.contactLink} ${styles.contactMail}`}
              />
            </li>
            {linkedin && (
              <li>
                <a
                  href={linkedin}
                  className={styles.contactLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </li>
            )}
            {github && (
              <li>
                <a
                  href={github}
                  className={styles.contactLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            )}
            {cvAvailable && person.cv && (
              <li>
                <a
                  href={person.cv}
                  className={`${styles.contactLink} ${styles.contactMail}`}
                  download
                >
                  CV (PDF)
                </a>
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
