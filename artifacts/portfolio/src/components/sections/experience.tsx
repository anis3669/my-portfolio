import { motion } from "framer-motion";
import { useInView } from "@/hooks/use-in-view";
import { usePublicData } from "@/hooks/use-public-data";
import { GraduationCap, Briefcase } from "lucide-react";

interface ExperienceRecord {
  id: number;
  company: string;
  position: string;
  period: string;
  location: string;
  description: string;
  technologies: string[] | string;
  order: number;
  type?: "work" | "education";
}

const fallbackTimeline: ExperienceRecord[] = [
  {
    type: "education",
    id: 1,
    position: "Bachelor of Science in Computer Science and Information Technology",
    company: "Tribhuvan University",
    location: "Bhaktapur, Nepal",
    period: "2022 – Present",
    description:
      "Pursuing a Bachelor's degree in Computer Science, covering data structures, algorithms, web technologies, database systems, and software engineering fundamentals.",
    technologies: ["Algorithms", "Data Structures", "Web Tech", "DBMS", "C Programming", "C++", "Java", "Python"],
    order: 1,
  },
  {
    type: "work",
    id: 2,
    position: "Full Stack Web Developer",
    company: "Code IT",
    location: "Remote",
    period: "Oct 2025 – Mar 2026",
    description:
      "Designed and developed custom web applications for small businesses and individuals using Laravel, Livewire, Filament, and Tailwind CSS. Delivered complete solutions including admin panels, e-commerce sites, and management systems.",
    technologies: ["Laravel", "Filament", "Livewire", "Tailwind CSS"],
    order: 2,
  },
  {
    type: "education",
    id: 3,
    position: "+2 Science (NEB)",
    company: "Premier College",
    location: "Kathmandu, Nepal",
    period: "2020 – 2022",
    description:
      "Completed higher secondary education with a focus on Science, Computer Science and Mathematics, building a strong analytical foundation for software development.",
    technologies: ["Science", "Mathematics", "Computer Science"],
    order: 3,
  },
];

function toStringArray(value: string[] | string): string[] {
  if (Array.isArray(value)) return value;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.every((item) => typeof item === "string")
      ? parsed
      : value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
  } catch {
    return value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
  }
}

export function ExperienceSection() {
  const { ref, inView } = useInView({ threshold: 0.15 });
  const timeline = usePublicData<ExperienceRecord[]>("/experiences", fallbackTimeline).map((item) => ({
    ...item,
    technologies: toStringArray(item.technologies),
  }));

  return (
    <section id="experience" ref={ref} className="py-32 relative">
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-20"
        >
          <p className="text-primary font-mono text-sm tracking-widest uppercase mb-3">04. Experience</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight" data-testid="experience-heading">
            My Journey
          </h2>
        </motion.div>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-linear-to-b from-primary/30 via-border to-transparent hidden md:block" />

          <div className="space-y-10">
            {timeline.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -30 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className="relative flex gap-10 md:pl-16"
                data-testid={`experience-item-${i}`}
              >
                {/* Icon dot */}
                <div className="hidden md:flex absolute left-0 top-1 w-12 h-12 rounded-full border-2 border-primary/30 bg-card items-center justify-center shrink-0">
                  {item.type === "education" ? (
                    <GraduationCap size={18} className="text-primary" />
                  ) : (
                    <Briefcase size={18} className="text-primary" />
                  )}
                </div>

                {/* Card */}
                <div className="flex-1 p-6 md:p-8 rounded-2xl border border-border bg-card hover:border-primary/30 transition-all duration-300">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs font-mono text-primary uppercase tracking-widest">
                        {item.type === "education" ? "Education" : "Work"}
                      </span>
                      <h3 className="text-lg font-bold text-foreground mt-1">{item.position}</h3>
                      <p className="text-primary font-medium">{item.company}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono text-foreground bg-primary/10 px-3 py-1.5 rounded-full">
                        {item.period}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{item.location}</div>
                    </div>
                  </div>

                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {item.technologies.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full text-xs text-muted-foreground bg-muted/50 border border-border"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
