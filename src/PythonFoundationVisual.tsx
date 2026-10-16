import PythonLessonText from './PythonLessonText'
import illustrations from './pythonFoundationVisuals.json'

export default function PythonFoundationVisual({ topicId }: { topicId: string }) {
  const illustration = (illustrations as Record<string, { title: string; steps: string[]; explanation: string; challenge: string }>)[topicId]
  if (!illustration) return null
  return <section className="python-foundation-visual" aria-label="Minh họa Python từng bước">
    <p><PythonLessonText text={illustration.explanation} /></p>
    <ol className="python-lesson-steps">{illustration.steps.map(label => <li key={label}><PythonLessonText text={label} /></li>)}</ol>
    <p className="python-lesson-try"><strong>Thử sửa code:</strong> <PythonLessonText text={illustration.challenge} /></p>
  </section>
}
