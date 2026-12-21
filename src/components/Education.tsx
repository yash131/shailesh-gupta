import { profile as p } from "../data/profile";
import { Heading } from "./Shared";
export default function Education() {
  return (
    <section id="Education">
      <Heading n={4} title="Education" />
      <div className="qual">
        {p.education.map(([date, title, org]) => (
          <article key={title}>
            <small>{date}</small>
            <h3>{title}</h3>
            {org}
          </article>
        ))}
      </div>
    </section>
  );
}
