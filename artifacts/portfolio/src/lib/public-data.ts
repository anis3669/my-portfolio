export interface PublicProfile {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  avatarUrl: string;
}

export const defaultCvUrl =
  "https://drive.google.com/drive/folders/1obvZSKQohGQSp5wyQGPCtK6avC4M6T2o?usp=drive_link";

export const fallbackProfile: PublicProfile = {
  name: "Anis Bastola",
  title: "Junior Full Stack Developer",
  email: "bastolaanis1230@gmail.com",
  phone: "9742319857",
  location: "Madhyapur Thimi, Nepal",
  bio: "",
  githubUrl: "https://github.com/anis3669",
  linkedinUrl: "https://linkedin.com/in/anis-bastola",
  cvUrl: defaultCvUrl,
  avatarUrl: "",
};

export function safeWebUrl(value: string | null | undefined): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? value : "";
  } catch {
    return "";
  }
}

export function safeEmailAddress(value: string): string {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : "";
}
