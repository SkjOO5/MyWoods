import { useState } from "react";

const API = "http://localhost:5000/api/messages";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // "idle" | "sending" | "sent" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (status === "error") setStatus("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }

      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setErrorMsg("Cannot connect to server. Please try again later.");
      setStatus("error");
    }
  };

  return (
    <section className="contact">
      <div className="contact-container">
        <div className="contact-info">
          <h2>Get in Touch</h2>

          <p>
            Questions about a stay, a group booking, or just want directions
            to the trailhead? Send us a note and we'll write back within a
            day.
          </p>

          <div className="info-box">
            <h4>Address</h4>
            <p>New Delhi, India</p>
          </div>

          <div className="info-box">
            <h4>Email</h4>
            <p>hello@mywoods.example</p>
          </div>

          <div className="info-box">
            <h4>Phone</h4>
            <p>+91 98765 43210</p>
          </div>
        </div>

        <form id="contact-form" className="contact-form" onSubmit={handleSubmit}>
          <h2>Send a Message</h2>

          {status === "sent" && (
            <div className="form-success" role="status">
              ✅ Thanks — your message is on its way. We'll reply soon.
            </div>
          )}

          {status === "error" && (
            <div className="form-error" role="alert">
              ❌ {errorMsg}
            </div>
          )}

          <input
            id="contact-name"
            type="text"
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            id="contact-email"
            type="email"
            name="email"
            placeholder="Your Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            id="contact-subject"
            type="text"
            name="subject"
            placeholder="Subject"
            value={form.subject}
            onChange={handleChange}
            required
          />

          <textarea
            id="contact-message"
            name="message"
            rows="6"
            placeholder="Write your message..."
            value={form.message}
            onChange={handleChange}
            required
          ></textarea>

          <button id="contact-submit" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send Message"}
          </button>
        </form>
      </div>
    </section>
  );
}
