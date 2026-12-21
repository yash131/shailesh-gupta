import { profile as p } from "../data/profile";
import { Heading } from "./Shared";
import { motion } from "../hooks/useLenis";
export default function Experience() {
  return (
    <section id="Experience">
      <Heading n={3} title="Experience" />
      <div className="timeline">
        <i />
        <b />
        {p.jobs.map(([date, company, role, body], i) => (
          <article
            key={company}
            onMouseEnter={() => (motion.job = i)}
            onMouseLeave={() => (motion.job = -1)}
          >
            <small>{date}</small>
            <h3>{company}</h3>
            <strong>{role}</strong>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
