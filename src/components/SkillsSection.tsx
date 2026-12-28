import {
  Camera,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  Film,
  Languages,
  LayoutGrid,
  Palette,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Type,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../content/portfolio';
import { Reveal } from './MotionPrimitives';

const SKILL_ICON_MAP: Record<string, typeof Palette> = {
  canva: Palette,
  typography: Type,
  layout: LayoutGrid,
  photography: Camera,
  'photo-editing': SlidersHorizontal,
  storytelling: Sparkles,
  video: Film,
  social: Share2,
  ai: Compass,
  office: FileSpreadsheet,
  collaboration: CheckCircle2,
  languages: Languages,
};

export function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="bg-[#FFFFFF] text-[#000000] border-t border-[#E5E5E5] py-16 sm:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 pb-8 sm:pb-10 border-b border-[#000000]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#525252] mb-3">
                02 — Capabilities
              </p>
              <h2
                id="skills-heading"
                className="font-heading font-bold uppercase text-3xl sm:text-5xl lg:text-6xl tracking-[-0.03em] text-[#000000] leading-[1.02] sm:leading-[0.98]"
              >
                Skills &amp; Craft
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-[#525252] max-w-md leading-relaxed">
              Practical design, visual storytelling, digital coordination, and academic tools built
              for creative agencies, photography briefs, and sports administration.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 sm:mt-14 space-y-14">
          {SKILL_CATEGORIES.map((group, groupIdx) => (
            <div key={group.category}>
              <Reveal delay={groupIdx * 0.04}>
                <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E5E5E5]">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-[0.24em] text-[#171717]">
                    {group.category}
                  </h3>
                  <span className="text-xs text-[#737373] tabular-nums">
                    {String(group.items.length).padStart(2, '0')}
                  </span>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {group.items.map((skill, idx) => {
                  const Icon = SKILL_ICON_MAP[skill.id] ?? Sparkles;
                  return (
                    <Reveal key={skill.id} delay={idx * 0.04} className="h-full">
                      <div className="h-full bg-[#F5F5F5] border border-[#E5E5E5] hover:border-[#000000] hover:bg-[#FFFFFF] hover:-translate-y-1 transition-all duration-300 p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-8 group">
                        <div className="flex items-start justify-between">
                          <span className="w-11 h-11 border border-[#000000] bg-[#FFFFFF] text-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] transition-colors duration-300 flex items-center justify-center shrink-0">
                            <Icon size={18} strokeWidth={1.75} />
                          </span>
                          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#737373] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-heading font-bold uppercase text-base text-[#000000] tracking-[-0.01em] mb-2">
                            {skill.title}
                          </h4>
                          <p className="text-sm text-[#525252] leading-relaxed">
                            {skill.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
