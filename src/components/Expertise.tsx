import { profile as p } from "../data/profile";
import { Heading } from "./Shared";
export default function Expertise() {
  return (
    <section id="Expertise">
      <Heading n={2} title="Expertise" />
      <div className="grid">
        {Object.entries(p.skills).map(([group, skills], i) => (
          <div key={group}>
            <small>{group}</small>
            {skills.map((s, j) => (
              <article key={s}>
                <small>{String(3 * i + j + 1).padStart(2, "0")}</small>
                {s}
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
