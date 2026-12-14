// Used by both the form (browser) and the API route (server).

export const PROJECT_TYPES = [
  "Full-time role",
  "Freelance video editing",
  "Wedding or event",
  "Automobile or product shoot",
  "Social media content",
  "Photography",
  "Something else",
] as const;

export type ContactValues = { name: string; email: string; projectType: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const oneLine = (value: unknown) => String(value ?? "").replace(/[\r\n\t]+/g, " ").trim();

export function validateContact(input: Partial<Record<keyof ContactValues, unknown>>) {
  const value: ContactValues = {
    name: oneLine(input.name),
    email: oneLine(input.email),
    projectType: oneLine(input.projectType),
    message: String(input.message ?? "").trim(),
  };
  const errors: ContactErrors = {};

  if (value.name.length < 2 || value.name.length > 80) errors.name = "Enter your name (2 to 80 characters).";
  if (value.email.length > 120 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(value.email)) {
    errors.email = "Enter an email address like name@example.com.";
  }
  if (!(PROJECT_TYPES as readonly string[]).includes(value.projectType)) {
    errors.projectType = "Choose a project type.";
  }
  if (value.message.length < 10 || value.message.length > 3000) {
    errors.message = "Write a message of 10 to 3000 characters.";
  }

  return { ok: Object.keys(errors).length === 0, errors, value };
}

export function contactText({ name, email, projectType, message }: ContactValues) {
  return `Name: ${name}\nEmail: ${email}\nProject type: ${projectType}\n\n${message}`;
}
