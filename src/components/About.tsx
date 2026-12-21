import { profile as p } from "../data/profile";
import { Heading } from "./Shared";
export default function About() {
  return (
    <section id="About">
      <Heading n={1} title="About me" />
      <article>
        <h3>
          {p.statement.split(" ").map((w, i) => (
            <span key={i}>{w} </span>
          ))}
        </h3>
        <p>{p.summary}</p>
        <div className="chips">
          {p.traits.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <p>
          <b>Languages</b>　{p.languages}
          <br />
          <b>Interests</b>　{p.interests}
        </p>
      </article>
    </section>
  );
}
