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
              <p className="text-xs font-mono uppercase tracking-[0.26em] text-[#525252] mb-3">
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

        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {SKILL_CATEGORIES.map((group, groupIdx) => (
            <Reveal key={group.category} delay={groupIdx * 0.05} className="h-full">
              <div className="h-full bg-[#F5F5F5] border border-[#D4D4D4] hover:border-[#000000] transition-colors duration-300 flex flex-col">
                <div className="px-6 sm:px-8 py-5 border-b border-[#D4D4D4] bg-[#FFFFFF] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono text-xs text-[#737373] tabular-nums">
                      0{groupIdx + 1}
                    </span>
                    <h3 className="font-heading text-sm sm:text-base font-bold uppercase tracking-[0.06em] text-[#000000] truncate">
                      {group.category}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#737373] tabular-nums shrink-0">
                    {String(group.items.length).padStart(2, '0')} Disciplines
                  </span>
                </div>

                <div className="divide-y divide-[#E5E5E5] flex-1">
                  {group.items.map((skill) => {
                    const Icon = SKILL_ICON_MAP[skill.id] ?? Sparkles;
                    return (
                      <div
                        key={skill.id}
                        className="group px-6 sm:px-8 py-5 sm:py-6 flex items-start gap-4 sm:gap-5 hover:bg-[#FFFFFF] transition-colors duration-200"
                      >
                        <span className="w-10 h-10 border border-[#000000] bg-[#FFFFFF] text-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] transition-colors duration-200 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon size={17} strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-heading font-bold uppercase text-sm sm:text-[15px] text-[#000000] tracking-[0.02em] mb-1">
                            {skill.title}
                          </h4>
                          <p className="text-sm text-[#525252] leading-relaxed">
                            {skill.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
