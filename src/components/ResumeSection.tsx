import { Download, Printer } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  INTERESTS,
  LANGUAGES,
  PROFILE,
  SKILLS,
} from '../content/portfolio';

export function ResumeSection() {
  return (
    <section
      id="resume"
      className="py-20 sm:py-24 bg-white border-t border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-slate-200">
          <div>
            <p className="text-sm font-medium text-[#1D4ED8] mb-2">
              Curriculum Vitae
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
              Education, Training &amp; Skills
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer size={16} />
              Print CV
            </button>
            <a
              href={PROFILE.cvPdfPath}
              download="Siddhant_Chaudhary_CV.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download size={16} />
              Download PDF
            </a>
          </div>
        </div>

        {/* Two-Column Editorial Resume Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Primary Column: Education, Experience, Certifications */}
          <div className="lg:col-span-7 space-y-12">
            {/* Education */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                01. Education
              </h3>
              <div className="divide-y divide-slate-200/80">
                {EDUCATION.map((item) => (
                  <article key={item.degree} className="py-6 first:pt-5 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="text-base font-semibold text-[#0F172A]">
                        {item.degree}
                      </h4>
                      <span className="text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">
                      {item.institution}
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-[#1D4ED8] tabular-nums">
                      {item.meta}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {item.details}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                02. Experience &amp; Workshops
              </h3>
              <div className="pt-5 space-y-6">
                {EXPERIENCE.map((item) => (
                  <article key={item.title}>
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="text-base font-semibold text-[#0F172A]">
                        {item.title}
                      </h4>
                      <span className="text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap">
                        {item.date}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">
                      {item.organization}
                      <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                      {item.location}
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600 leading-relaxed list-disc pl-5">
                      {item.highlights.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                03. Certifications
              </h3>
              <div className="pt-5 space-y-6">
                {CERTIFICATIONS.map((cert) => (
                  <article key={cert.title}>
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="text-base font-semibold text-[#0F172A]">
                        {cert.title}
                      </h4>
                      <span className="text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap">
                        {cert.date}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{cert.issuer}</p>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {cert.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Secondary Column: Skills, Languages, Interests */}
          <div className="lg:col-span-5 space-y-12">
            {/* Technical Skills */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                Technical Skills
              </h3>
              <ul className="mt-4 divide-y divide-slate-100">
                {SKILLS.technical.map((skill) => (
                  <li key={skill} className="py-2.5 text-sm text-slate-700">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            {/* Personal Strengths */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                Personal Strengths
              </h3>
              <ul className="mt-4 divide-y divide-slate-100">
                {SKILLS.personal.map((skill) => (
                  <li key={skill} className="py-2.5 text-sm text-slate-700">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            {/* Languages */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                Languages
              </h3>
              <dl className="mt-4 divide-y divide-slate-100">
                {LANGUAGES.map((lang) => (
                  <div
                    key={lang.name}
                    className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 text-sm"
                  >
                    <dt className="font-medium text-[#0F172A]">{lang.name}</dt>
                    <dd className="text-slate-600 tabular-nums">
                      {lang.level}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Interests */}
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F172A] pb-3 border-b border-slate-200">
                Interests
              </h3>
              <p className="mt-4 text-sm text-slate-600 leading-7">
                {INTERESTS.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
