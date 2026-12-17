"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { Download, Copy, Send, Check, LoaderCircle, Mail } from "lucide-react";
import { skills, email, location, cv } from "../../data/portfolio";
import { JellyButton, JellyCard } from "../jelly/ui";
export function Skills() {
  const [selected, set] = useState(skills[0][1]);
  return (
    <div className="skills">
      <div>
        {skills.map(([title, ...items]) => (
          <div key={title}>
            <h3>{title}</h3>
            <div className="chips">
              {items.map((s) => (
                <JellyButton
                  selected={selected === s}
                  key={s}
                  onClick={() => set(s)}
                  kind={selected === s ? "gold" : ""}
                >
                  {s.split("|")[0]}
                </JellyButton>
              ))}
            </div>
          </div>
        ))}
      </div>
      <aside aria-live="polite">
        <motion.div
          key={selected}
          initial={{ scale: 0.93 }}
          animate={{ scale: 1 }}
        >
          <i className="gem" />
          <h3>{selected.split("|")[0]}</h3>
          <p>{selected.split("|")[1]}</p>
        </motion.div>
      </aside>
    </div>
  );
}
function JellyInput({ field, label }: { field: string; label: string }) {
  const attr = {
    name: field,
    placeholder: " ",
    required: true,
    maxLength: field === "message" ? 3000 : 160,
  };
  return (
    <label>
      {field === "message" ? (
        <textarea {...attr} rows={4} />
      ) : (
        <input {...attr} type={field === "email" ? "email" : "text"} />
      )}
      <span>{label}</span>
    </label>
  );
}
export function Contact() {
  const [copy, set] = useState("Copy email"),
    [state, status] = useState(""),
    [draft, save] = useState("");
  return (
    <section id="contact">
      <div>
        <div className="eyebrow">Contact</div>
        <h2>
          Let’s Create Meaningful <em>Business Impact.</em>
        </h2>
        <p>{location}</p>
        <div className="chips">
          {email && (
            <>
              <JellyButton href={"mailto:" + email}>
                <Mail />
                {email}
              </JellyButton>
              <JellyButton
                kind="flat"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(email);
                    set("Copied");
                  } catch {
                    set("Select the email above to copy");
                  }
                  setTimeout(() => set("Copy email"), 3000);
                }}
              >
                <Copy />
                {copy}
              </JellyButton>
            </>
          )}{" "}
          <JellyButton kind="gold contact-cv" href={cv}>
            <Download /> Download CV (PDF)
          </JellyButton>
        </div>
      </div>
      {email ? (
        <JellyCard>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                data = Object.fromEntries(new FormData(form));
              save(
                "mailto:" +
                  email +
                  "?subject=" +
                  encodeURIComponent(String(data.subject)) +
                  "&body=" +
                  encodeURIComponent(
                    [data.message, data.name, data.email].join("\n\n"),
                  ),
              );
              status("sending");
              try {
                const res = await fetch("/api/contact", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(data),
                });
                if (res.ok && (await res.json()).sent) {
                  status("sent");
                  form.reset();
                } else status(res.status === 400 ? "invalid" : "failed");
              } catch {
                status("failed");
              }
            }}
          >
            <JellyInput field="name" label="Full Name" />
            <JellyInput field="email" label="Email Address" />
            <JellyInput field="subject" label="Subject" />
            <JellyInput field="message" label="Message" />
            <input hidden name="website" autoComplete="off" />
            <JellyButton submit kind="gold" disabled={state === "sending"}>
              {state === "sending" ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  Send Message <Send />
                </>
              )}
            </JellyButton>
            <div role="status">
              {state === "sent" && (
                <motion.p initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                  <Check /> Message accepted for delivery.
                </motion.p>
              )}
              {state === "invalid" && (
                <p>Check your email and fill in all fields.</p>
              )}
              {state === "failed" && (
                <>
                  <p>
                    Delivery wasn’t confirmed. You can send your message from
                    your email app.
                  </p>
                  <JellyButton href={draft}>
                    <Mail /> Open email draft
                  </JellyButton>
                </>
              )}
            </div>
          </form>
        </JellyCard>
      ) : (
        <JellyCard>
          <h3>Professional focus</h3>
          <p>Finance, CRM operations and strategic business leadership.</p>
          <JellyButton href="#expertise">Explore expertise</JellyButton>
        </JellyCard>
      )}
    </section>
  );
}
