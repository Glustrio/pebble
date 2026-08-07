import { resources, type Resource } from '../../data/resources'

const KIND_LABEL: Record<Resource['kind'], string> = {
  textbook: 'Textbook',
  lectures: 'Lectures',
  course: 'Course',
  cheatsheet: 'Cheatsheet',
  practice: 'Practice',
}

export function ResourcesRoute() {
  return (
    <div className="resources">
      <h2>Textbook &amp; official resources</h2>
      <p className="hint-text">
        Pebble is grounded in <em>Introduction to Probability</em> (Blitzstein &amp; Hwang, 2nd ed.).
        Every concept and problem cites its section (e.g. <code>B&amp;H §4.4</code>). The book is
        copyrighted, so rather than rehost it, Pebble links the authors’ free materials and Harvard’s
        public course pages — click through to read or watch the exact section.
      </p>

      <div className="resource-list">
        {resources.map((r) => (
          <a key={r.url} className="resource card" href={r.url} target="_blank" rel="noreferrer noopener">
            <div className="resource-head">
              <span className="pill pill-strategy">{KIND_LABEL[r.kind]}</span>
              <strong>{r.title}</strong>
            </div>
            <p className="resource-note">{r.note}</p>
            {r.license && <span className="pill small">{r.license}</span>}
          </a>
        ))}
      </div>

      <p className="hint-text">
        Tip: in <strong>Learn</strong>, each concept links straight to its section and lecture.
      </p>
    </div>
  )
}
