import { motion } from "framer-motion";
import { useInView } from "@/hooks/use-in-view";
import { usePublicData } from "@/hooks/use-public-data";
import type { IconType } from "react-icons";
import {
  SiPhp, SiLaravel, SiVuedotjs, SiTailwindcss, SiAlpinedotjs,
  SiJavascript, SiTypescript, SiMysql, SiPostgresql, SiGit,
  SiDocker, SiLinux, SiHtml5, SiCss, SiComposer
} from "react-icons/si";
import { Zap } from "lucide-react";

interface SkillRecord {
  id: number;
  name: string;
  category: string;
  iconKey: string;
  level: number;
  order: number;
}

const fallbackSkills: SkillRecord[] = [
  { id: 1, name: "PHP", category: "Backend", iconKey: "SiPhp", level: 85, order: 1 },
  { id: 2, name: "Laravel", category: "Backend", iconKey: "SiLaravel", level: 88, order: 2 },
  { id: 3, name: "Livewire", category: "Backend", iconKey: "Livewire", level: 80, order: 3 },
  { id: 4, name: "Filament", category: "Backend", iconKey: "Filament", level: 82, order: 4 },
  { id: 5, name: "Vue.js", category: "Frontend", iconKey: "SiVuedotjs", level: 78, order: 5 },
  { id: 6, name: "Alpine.js", category: "Frontend", iconKey: "SiAlpinedotjs", level: 75, order: 6 },
  { id: 7, name: "JavaScript", category: "Frontend", iconKey: "SiJavascript", level: 80, order: 7 },
  { id: 8, name: "TypeScript", category: "Frontend", iconKey: "SiTypescript", level: 65, order: 8 },
  { id: 9, name: "Tailwind CSS", category: "Frontend", iconKey: "SiTailwindcss", level: 90, order: 9 },
  { id: 10, name: "HTML", category: "Frontend", iconKey: "SiHtml5", level: 92, order: 10 },
  { id: 11, name: "CSS", category: "Frontend", iconKey: "SiCss", level: 88, order: 11 },
  { id: 12, name: "MySQL", category: "Database & DevOps", iconKey: "SiMysql", level: 80, order: 12 },
  { id: 13, name: "PostgreSQL", category: "Database & DevOps", iconKey: "SiPostgresql", level: 70, order: 13 },
  { id: 14, name: "Git", category: "Database & DevOps", iconKey: "SiGit", level: 85, order: 14 },
  { id: 15, name: "Docker", category: "Database & DevOps", iconKey: "SiDocker", level: 60, order: 15 },
  { id: 16, name: "Linux", category: "Database & DevOps", iconKey: "SiLinux", level: 72, order: 16 },
  { id: 17, name: "Composer", category: "Database & DevOps", iconKey: "SiComposer", level: 82, order: 17 },
];

const skillIcons: Record<string, IconType> = {
  SiPhp,
  SiLaravel,
  SiVuedotjs,
  SiTailwindcss,
  SiAlpinedotjs,
  SiJavascript,
  SiTypescript,
  SiMysql,
  SiPostgresql,
  SiGit,
  SiDocker,
  SiLinux,
  SiHtml5,
  SiCss,
  SiComposer,
};

/** Inline SVG for Livewire — distinctive pink lightning bolt from their brand */
function LivewireIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z" />
    </svg>
  );
}

/** Inline SVG for Filament — simplified "F" panel icon */
function FilamentIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7 8h10M7 12h6M7 16h4" />
    </svg>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const, delay: i * 0.05 },
  }),
};

function SkillIcon({ skill, size = 28 }: { skill: SkillRecord; size?: number }) {
  if (skill.name === "Livewire") return <LivewireIcon size={size} />;
  if (skill.name === "Filament") return <FilamentIcon size={size} />;
  const Icon = skillIcons[skill.iconKey];
  if (Icon) return <Icon size={size} />;
  return <Zap size={size} />;
}

export function SkillsSection() {
  const { ref, inView } = useInView({ threshold: 0.15 });
  const skills = usePublicData<SkillRecord[]>("/skills", fallbackSkills);
  const categories = [...new Set(skills.map((skill) => skill.category))];

  return (
    <section id="skills" ref={ref} className="py-32 relative">
      {/* Subtle divider gradient */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-20"
        >
          <p className="text-primary font-mono text-sm tracking-widest uppercase mb-3">02. Skills</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight" data-testid="skills-heading">
            My Tech Stack
          </h2>
        </motion.div>

        <div className="space-y-16">
          {categories.map((category, catIdx) => (
            <div key={category}>
              <motion.h3
                initial={{ opacity: 0, x: -20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.5, delay: catIdx * 0.1 }}
                className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-8 flex items-center gap-3"
              >
                <span className="w-8 h-px bg-primary inline-block" />
                {category}
              </motion.h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {skills.filter((skill) => skill.category === category).map((skill, i) => (
                  <motion.div
                    key={skill.name}
                    custom={i + catIdx * 4}
                    variants={fadeUp}
                    initial="hidden"
                    animate={inView ? "visible" : "hidden"}
                    className="group p-5 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-primary/5 transition-all duration-300 cursor-default"
                    data-testid={`skill-${skill.name.toLowerCase().replace(/[\s.]/g, '-')}`}
                  >
                    <div className="text-muted-foreground group-hover:text-primary transition-colors duration-300 mb-3">
                      <SkillIcon skill={skill} size={28} />
                    </div>
                    <div className="text-sm font-medium text-foreground mb-3">{skill.name}</div>
                    {/* Skill bar */}
                    <div className="h-1 rounded-full bg-border overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={inView ? { width: `${skill.level}%` } : { width: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 + i * 0.04 }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-blue-400"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
