import { profile as p } from "../data/profile";
import { Arrow, CV } from "./Shared";
export default function Hero() {
  return (
    <section id="Home">
      <div className="hero">
        <div className="intro">
          <small className="place">
            <i /> {p.location}
          </small>
          <h1 aria-label={p.name}>
            {p.name.split(" ").map((word, i) => (
              <span className="name-line" key={word} aria-hidden>
                {[...word].map((l, j) => (
                  <span className="letter" key={j}>
                    {l}
                  </span>
                ))}
                {i === 1 && <em />}
              </span>
            ))}
          </h1>
          <div className="role">
            <i />{" "}
            <div>
              {p.roles.map((r) => (
                <strong key={r}>{r}</strong>
              ))}
            </div>
          </div>
          <p>{p.tagline}</p>
          <div className="actions">
            <a className="pill solid" href="#Experience">
              View Experience <Arrow />
            </a>
            <a className="pill" href="#Contact">
              Contact Me <Arrow />
            </a>
            <CV />
          </div>
        </div>
        <div className="diagram" aria-hidden>
          <div className="orbit">
            <i />
          </div>
          <div className="orbit minor">
            <i />
          </div>
          <small>FIG. 01 &nbsp; / &nbsp; SOLAR FIELD</small>
        </div>
        <div className="stats">
          {[
            ["12", "+", "Years Experience"],
            ["100", "%", "Order Accuracy at Agilent"],
            ["MBA", "", "Finance"],
          ].map(([v, u, l]) => (
            <div key={l}>
              <strong>
                <span data-value={u ? v : undefined}>{v}</span>
                {u}
              </strong>
              {l}
            </div>
          ))}
          <a href="#About" data-scroll="true" aria-label="Scroll down">
            <small>Scroll down</small>
            <span>↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
