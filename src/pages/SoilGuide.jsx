import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, ExternalLink, Info, Microscope, ShieldCheck } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import { Bullets, DataTiles, GuideSection, Item, Toc } from '../components/guide/GuideParts.jsx'
import { FIELDS } from '../config/fields.js'
import { DATASET_UNITS_NOTE, OFFICE_ADVICE, RESOURCES } from '../content/soilTesting.js'
import {
  FERTILITY, GUIDE_UI as UI, MANAGEMENT, NUTRIENT_GUIDE, PH_BANDS, PH_BANDS_NOTE, SOIL_HEALTH_CARD, SOIL_TEST_BASED_NOTE,
  SYMPTOMS_CAVEAT, TEST_LIMITS, WEATHER_GUIDE, WHEN_TO_TEST, WHY_TEST,
} from '../content/soilGuide.js'

const SECTION_ORDER = ['why', 'card', 'ph', 'nutrients', 'fertility', 'care', 'weather', 'where']

/** One "too little" or "too much" card. The label and arrow carry the meaning, not only the colour. */
function SignsCard({ tone, title, items }) {
  const little = tone === 'little'
  const Arrow = little ? ArrowDown : ArrowUp
  return (
    <div className={`rounded-xl border p-4 ${little ? 'border-turmeric/60 bg-turmeric-100/40' : 'border-rain/40 bg-[#f2f8fb]'}`}>
      <h4 className="mb-2 flex items-center gap-2 font-semibold"><Arrow className="size-4" aria-hidden />{title}</h4>
      <Bullets items={items} />
    </div>
  )
}

export default function SoilGuide() {
  const soil = FIELDS.filter((f) => f.group === 'soil')
  const weather = FIELDS.filter((f) => f.group === 'weather')
  return (
    <>
      <PageHeader title={UI.title}>{UI.intro}</PageHeader>

      <p className="mb-6 flex gap-2.5 rounded-xl bg-turmeric-100 p-4 text-sm leading-relaxed text-turmeric-900"><ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />{SOIL_TEST_BASED_NOTE}</p>

      <Toc items={SECTION_ORDER.map((id) => [`guide-${id}`, UI.tocShort[id]])} />

      <GuideSection id="guide-why" title={UI.sections.why} className="panel mb-6 p-5">
        <div className="max-w-prose text-sm leading-relaxed"><Bullets items={WHY_TEST} /></div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div><h3 className="mb-2 font-semibold">{UI.whenToTest}</h3><div className="text-sm leading-relaxed"><Bullets items={WHEN_TO_TEST} /></div></div>
          <div><h3 className="mb-2 font-semibold">{UI.testLimits}</h3><div className="text-sm leading-relaxed"><Bullets items={TEST_LIMITS} /></div></div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/soil" className="btn btn-primary min-h-11"><Microscope className="size-4" aria-hidden />{UI.howToTest}</Link>
        </div>
      </GuideSection>

      <GuideSection id="guide-card" title={UI.sections.card} className="panel mb-6 p-5">
        <p className="max-w-prose text-sm leading-relaxed">{SOIL_HEALTH_CARD.intro}</p>
        <h3 className="mb-2 mt-4 font-semibold">{SOIL_HEALTH_CARD.parametersTitle}</h3>
        <dl className="grid gap-2 sm:grid-cols-2">
          {SOIL_HEALTH_CARD.parameters.map((p) => (
            <div key={p.group} className="rounded-xl bg-mist p-3"><dt className="text-xs font-medium text-muted">{p.group}</dt><dd className="mt-1 text-sm">{p.items}</dd></div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">{SOIL_HEALTH_CARD.parametersNote}</p>
        <h3 className="mb-2 mt-4 font-semibold">{SOIL_HEALTH_CARD.readingTitle}</h3>
        <div className="max-w-prose text-sm leading-relaxed"><Bullets items={SOIL_HEALTH_CARD.reading} /></div>
      </GuideSection>

      <GuideSection id="guide-ph" title={UI.sections.ph} className="panel mb-6 p-5">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {PH_BANDS.map((b) => <li key={b.name} className="border-t-8 pt-2.5" style={{ borderColor: b.color }}><p className="text-sm font-semibold">{b.name}</p><p className="text-xs text-muted">{UI.phPrefix} {b.range}</p></li>)}
        </ul>
        <p className="mt-3 text-xs text-muted">{PH_BANDS_NOTE}</p>
      </GuideSection>

      <GuideSection id="guide-nutrients" title={UI.sections.nutrients} className="mb-8">
        <p className="-mt-1 mb-3 flex gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{SYMPTOMS_CAVEAT}</p>
        <div className="space-y-3">
          {soil.map((f, i) => {
            const g = NUTRIENT_GUIDE[f.key]
            const isPh = f.key === 'ph'
            return (
              <Item key={f.key} field={f} open={i === 0}>
                <div className="grid gap-5 md:grid-cols-[1.6fr_1fr]">
                  <div className="space-y-4 text-sm leading-relaxed">
                    <p>{g.role}</p>
                    <div className="grid gap-3 lg:grid-cols-2">
                      <SignsCard tone="little" title={isPh ? UI.tooAcidic : UI.tooLittle} items={g.low} />
                      <SignsCard tone="much" title={isPh ? UI.tooAlkaline : UI.tooMuch} items={g.high} />
                    </div>
                    <p className="text-muted">{g.note}</p>
                    <p className="rounded-xl bg-leaf-50 p-3"><strong>{UI.offTitle}</strong> {UI.offText}</p>
                  </div>
                  <DataTiles field={f} />
                </div>
              </Item>
            )
          })}
        </div>
      </GuideSection>

      <GuideSection id="guide-fertility" title={FERTILITY.title} className="panel mb-8 p-5">
        <p className="text-sm">{FERTILITY.intro}</p>
        <div className="mt-2 max-w-prose text-sm leading-relaxed"><Bullets items={FERTILITY.points} /></div>
      </GuideSection>

      <GuideSection id="guide-care" title={UI.sections.care} className="mb-8">
        <ul className="grid gap-3 sm:grid-cols-2">
          {MANAGEMENT.map((m) => <li key={m.title} className="panel p-4"><h3 className="font-semibold">{m.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{m.text}</p></li>)}
        </ul>
      </GuideSection>

      <GuideSection id="guide-weather" title={UI.sections.weather} className="mb-8">
        <div className="space-y-3">
          {weather.map((f) => (
            <Item key={f.key} field={f}>
              <div className="grid gap-5 md:grid-cols-[1.6fr_1fr]">
                <p className="max-w-prose text-sm leading-relaxed">{WEATHER_GUIDE[f.key]}</p>
                <DataTiles field={f} />
              </div>
            </Item>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="guide-where" title={UI.sections.where} className="panel mb-6 p-5">
        <p className="max-w-prose text-sm leading-relaxed text-muted">{OFFICE_ADVICE}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {RESOURCES.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-leaf-700 underline underline-offset-4">{r.name}<ExternalLink className="size-4" aria-hidden /><span className="sr-only">{UI.opensNewTab}</span></a>
              <p className="text-muted">{r.use}</p>
            </li>
          ))}
        </ul>
      </GuideSection>

      <p className="flex gap-2 text-xs leading-relaxed text-muted"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />{DATASET_UNITS_NOTE}</p>
    </>
  )
}
