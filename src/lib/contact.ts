import { serviceIds } from "@/content/services";

export type ContactField = "name" | "email" | "service" | "message";

export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; fieldErrors?: Partial<Record<ContactField, true>>; values?: Record<string, string> };

// Same EmailJS account and template as mamdouh-portfolio. These identifiers are
// public by design: EmailJS is called from the browser and, by default, rejects
// requests from servers, so this must not become a server action.
const EMAILJS = {
  service_id: "service_a2qhbkf",
  template_id: "template_6yil7fe",
  user_id: "3MRu-SjkSc1Mx-NWK",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedServices = new Set<string>([...serviceIds, "other"]);

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get("company")) return { status: "success" };

  const values = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    service: String(formData.get("service") ?? ""),
    message: String(formData.get("message") ?? "").trim(),
  };

  const fieldErrors: Partial<Record<ContactField, true>> = {};
  if (values.name.length < 2 || values.name.length > 100) fieldErrors.name = true;
  if (!EMAIL_RE.test(values.email) || values.email.length > 200) fieldErrors.email = true;
  if (!allowedServices.has(values.service)) fieldErrors.service = true;
  if (values.message.length < 10 || values.message.length > 5000) fieldErrors.message = true;

  if (Object.keys(fieldErrors).length > 0) return { status: "error", fieldErrors, values };

  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...EMAILJS,
        template_params: {
          name: values.name,
          email: values.email,
          phone: "",
          // The shared template has no service field, so tag the message. The tag
          // also tells these leads apart from the portfolio's.
          message: `[Mountain · ${values.service}] ${values.message}`,
        },
      }),
    });
    if (!res.ok) throw new Error(`EmailJS responded ${res.status}: ${await res.text()}`);
    return { status: "success" };
  } catch (err) {
    console.error("[contact] failed to send", err);
    return { status: "error", values };
  }
}
