import { useState } from 'react'
import { BookOpenCheck, FileUp, Keyboard } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import CardUpload from '../components/soil/CardUpload.jsx'
import ManualSoilEntry from '../components/soil/ManualSoilEntry.jsx'
import SamplingGuide from '../components/soil/SamplingGuide.jsx'

const TABS = [
  { id: 'manual', label: 'Enter values', hint: 'I have a lab report', icon: Keyboard },
  { id: 'card', label: 'Upload card', hint: 'PDF or photo', icon: FileUp },
  { id: 'guide', label: 'How to test', hint: 'I need a soil test', icon: BookOpenCheck },
]

export default function SoilTest() {
  const [tab, setTab] = useState('manual')
  return (
    <>
      <PageHeader title="Soil test">Nitrogen, phosphorus, potassium and pH can only be measured in a laboratory. Choose what fits you.</PageHeader>
      <div role="tablist" aria-label="Soil test options" className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
        {TABS.map(({ id, label, hint, icon: Icon }) => (
          <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} type="button" onClick={() => setTab(id)}
            className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition sm:flex-row sm:gap-3 sm:p-4 sm:text-left ${tab === id ? 'border-paddy-900 bg-paddy-900 text-white' : 'border-line bg-white hover:border-leaf-600'}`}>
            <Icon className="size-6 shrink-0" aria-hidden />
            <span><span className="block text-sm font-semibold sm:text-base">{label}</span><span className={`hidden text-xs sm:block ${tab === id ? 'text-white/70' : 'text-muted'}`}>{hint}</span></span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'manual' && <ManualSoilEntry />}
        {tab === 'card' && <CardUpload onUseManual={() => setTab('manual')} />}
        {tab === 'guide' && <SamplingGuide />}
      </div>
    </>
  )
}
