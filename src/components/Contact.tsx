import { useState } from "react";
import { profile as p } from "../data/profile";
import { CV, Heading } from "./Shared";
export default function Contact() {
  const [state, set] = useState("");
  return (
    <section id="Contact">
      <Heading n={5} title="Let's work together" />
      <p>{p.location}</p>
      <div className="actions">
        {p.email && (
          <>
            <a className="pill solid" href={"mailto:" + p.email}>
              {p.email}
            </a>
            <button
              aria-label="Copy email"
              className={"copy " + (state === "Copied" ? "spark" : "")}
              onAnimationEnd={() => set("")}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(p.email);
                  set("Copied");
                } catch {
                  set("Select the email to copy it manually");
                }
              }}
            >
              {state === "Copied" ? "✓" : "⧉"}
            </button>
          </>
        )}
        {p.linkedin && (
          <a className="pill" href={p.linkedin}>
            LinkedIn
          </a>
        )}
        <CV />
      </div>
      <p role="status">{state}</p>
    </section>
  );
}
