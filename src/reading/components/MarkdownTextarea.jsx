import { useRef, useCallback } from 'react'

/* ─────────────────────────────────────────────────────────────
   MarkdownTextarea
   Textarea biasa + toolbar markdown di atasnya.
   Tidak mengubah struktur data — value tetap plain markdown string.
   ───────────────────────────────────────────────────────────── */

const TOOLS = [
  { label: 'B',      title: 'Bold (Ctrl+B)',       wrap: ['**','**'],    sample: 'teks tebal' },
  { label: 'I',      title: 'Italic (Ctrl+I)',      wrap: ['*','*'],      sample: 'teks miring', style: { fontStyle: 'italic' } },
  { label: 'S',      title: 'Strikethrough',        wrap: ['~~','~~'],    sample: 'teks coret', style: { textDecoration: 'line-through' } },
  { label: 'H1',     title: 'Heading 1',            prefix: '# ',         sample: 'Judul Besar' },
  { label: 'H2',     title: 'Heading 2',            prefix: '## ',        sample: 'Judul Sedang' },
  { label: 'H3',     title: 'Heading 3',            prefix: '### ',       sample: 'Judul Kecil' },
  { label: '—',      title: 'Separator',            divider: true },
  { label: '• List', title: 'Bullet List',          prefix: '- ',         sample: 'item' },
  { label: '1. List',title: 'Numbered List',        prefix: '1. ',        sample: 'item' },
  { label: '❝',      title: 'Blockquote',           prefix: '> ',         sample: 'kutipan' },
  { label: '`code`', title: 'Inline Code',          wrap: ['`','`'],      sample: 'kode' },
  { label: '```',    title: 'Code Block',           prefix: '```\n',      suffix: '\n```', sample: 'kode blok' },
  { label: '—',      title: 'Separator',            divider: true },
  { label: '🔗',     title: 'Link',                 special: 'link' },
  { label: '—',      title: 'Separator',            divider: true },
  { label: '☐',     title: 'Checkbox (todo)',       prefix: '- [ ] ',    sample: 'tugas' },
  { label: '─',     title: 'Garis Horizontal',     lineReplace: '---' },
]

function applyTool(tool, textarea, onChange) {
  const { selectionStart: s, selectionEnd: e, value } = textarea
  const sel = value.slice(s, e) || ''

  let newVal, newS, newE

  if (tool.special === 'link') {
    const display = sel || 'teks link'
    const inserted = `[${display}](url)`
    newVal = value.slice(0, s) + inserted + value.slice(e)
    // posisikan cursor di "url"
    const urlStart = s + display.length + 3
    newS = urlStart; newE = urlStart + 3
  } else if (tool.lineReplace) {
    // garis horizontal — ganti baris saat ini
    const lineStart = value.lastIndexOf('\n', s - 1) + 1
    const lineEnd = value.indexOf('\n', s)
    const end = lineEnd === -1 ? value.length : lineEnd
    newVal = value.slice(0, lineStart) + tool.lineReplace + value.slice(end)
    newS = newE = lineStart + tool.lineReplace.length
  } else if (tool.prefix) {
    // prefix per-baris — mendukung multi-baris
    const lineStart = value.lastIndexOf('\n', s - 1) + 1
    const lineEnd = s === e ? (value.indexOf('\n', s) === -1 ? value.length : value.indexOf('\n', s)) : e
    const lines = value.slice(lineStart, lineEnd).split('\n')
    const prefixed = lines.map(l => tool.prefix + (l || (tool.sample || ''))).join('\n')
    const after = tool.suffix ? prefixed + tool.suffix : prefixed
    newVal = value.slice(0, lineStart) + after + value.slice(lineEnd)
    newS = lineStart; newE = lineStart + after.length
  } else if (tool.wrap) {
    const [open, close] = tool.wrap
    const text = sel || tool.sample || ''
    const inserted = open + text + close
    newVal = value.slice(0, s) + inserted + value.slice(e)
    newS = s + open.length
    newE = newS + text.length
  } else {
    return
  }

  // Trigger React onChange synthetic event
  const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
  nativeSetter.call(textarea, newVal)
  textarea.dispatchEvent(new Event('input', { bubbles: true }))
  onChange({ target: textarea })

  // Restore selection setelah React re-render
  requestAnimationFrame(() => {
    textarea.focus()
    textarea.setSelectionRange(newS, newE)
  })
}

const btnBase = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  padding: '3px 7px', borderRadius: 5, fontSize: 12, fontWeight: 600,
  border: '1px solid var(--border)', background: 'var(--bg-card)',
  color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.12s',
  whiteSpace: 'nowrap', height: 26, minWidth: 26,
  fontFamily: 'inherit', flexShrink: 0,
}

function ToolbarBtn({ tool, onApply }) {
  if (tool.divider) return <div style={{ width: 1, height: 18, backgroundColor: 'var(--border)', margin: '0 2px', flexShrink: 0 }} />
  return (
    <button
      type="button"
      title={tool.title}
      onMouseDown={e => { e.preventDefault(); onApply(tool) }}
      style={{ ...btnBase, ...tool.style }}
      onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'var(--border-strong)' }}
      onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--bg-card)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)' }}
    >
      {tool.label}
    </button>
  )
}

export default function MarkdownTextarea({
  label, required, error, hint,
  value, onChange, placeholder, rows = 4,
  style = {},
}) {
  const ref = useRef(null)

  const handleApply = useCallback((tool) => {
    if (ref.current) applyTool(tool, ref.current, onChange)
  }, [onChange])

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
      if (e.key === 'b' || e.key === 'B') { e.preventDefault(); handleApply(TOOLS[0]) } // Bold
      if (e.key === 'i' || e.key === 'I') { e.preventDefault(); handleApply(TOOLS[1]) } // Italic
    }
  }, [handleApply])

  const textareaStyle = {
    width: '100%', padding: '10px 14px',
    borderRadius: '0 0 8px 8px',
    fontSize: 13.5, color: 'var(--text-primary)',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-strong)',
    borderTop: 'none',
    outline: 'none', resize: 'vertical',
    fontFamily: 'inherit', boxSizing: 'border-box',
    lineHeight: 1.65,
    transition: 'border-color 0.15s, box-shadow 0.15s',
    minHeight: rows * 24 + 20,
    ...style,
  }

  return (
    <div>
      {label && (
        <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>
          {label}{required && <span style={{ color: 'var(--danger)', marginLeft: 2 }}>*</span>}
        </label>
      )}

      {/* Toolbar */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'center',
        padding: '5px 8px',
        backgroundColor: 'var(--bg-card-alt)',
        border: '1px solid var(--border-strong)',
        borderRadius: '8px 8px 0 0',
        borderBottom: '1px solid var(--border)',
      }}>
        {TOOLS.map((tool, i) => <ToolbarBtn key={i} tool={tool} onApply={handleApply} />)}
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>Markdown</span>
      </div>

      {/* Textarea */}
      <textarea
        ref={ref}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        style={textareaStyle}
        onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-glow)' }}
        onBlur={e => { e.target.style.borderColor = 'var(--border-strong)'; e.target.style.boxShadow = 'none' }}
      />

      {hint && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 5 }}>{hint}</p>}
      {error && <p style={{ fontSize: 12, color: 'var(--danger)', marginTop: 5 }}>{error}</p>}
    </div>
  )
}
