import { person, social } from "@/resources";
import { CrabParade } from "./crabs";
import styles from "./Footer.module.scss";
import { SubscribeForm } from "./writing/SubscribeForm";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <CrabParade />
      <div className={styles.newsletter}>
        <SubscribeForm id="footer-subscribe" compact />
      </div>
      <div className={styles.inner}>
        <span>
          © {currentYear} {person.name}
        </span>
        <ul className={styles.links}>
          {social
            .filter((item) => item.link)
            .map((item) => (
              <li key={item.name}>
                <a href={item.link} rel="noopener noreferrer" target="_blank">
                  {item.name.toLowerCase()}
                </a>
              </li>
            ))}
        </ul>
      </div>
    </footer>
  );
};
