// Generates a clearly-marked placeholder CV PDF so the "Download CV" button
// works out of the box. Replace public/uploads/full-name-academic-cv.pdf via
// the CMS (Site Settings & SEO -> CV PDF) or swap the file directly.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outputPath = resolve(__dirname, '../public/uploads/full-name-academic-cv.pdf')

const W = 595.28
const H = 841.89
const NAVY = '#142B4A'
const INK = '#252B36'
const MUTED = '#556274'
const GOLD = '#C5A15A'
const GOLD_LIGHT = '#E4D2AA'
const MIST = '#F5F7FA'
const WHITE = '#FFFFFF'

const commands = []

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3)).join(' ')
}

function esc(text) {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function rect(x, y, w, h, color) {
  commands.push(`${rgb(color)} rg ${x} ${y} ${w} ${h} re f`)
}

function line(x1, y1, x2, y2, color, width = 0.8) {
  commands.push(`${rgb(color)} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`)
}

function text(str, x, y, { font = 'F1', size = 9.5, color = INK, charSpace = 0 } = {}) {
  const spacing = charSpace ? `${charSpace} Tc ` : ''
  commands.push(`BT /${font} ${size} Tf ${spacing}${rgb(color)} rg 1 0 0 1 ${x} ${y} Tm (${esc(str)}) Tj ET`)
}

// Header band
rect(0, H - 138, W, 138, NAVY)
rect(0, H - 142, W, 4, GOLD)
text('FULL NAME', 48, H - 64, { font: 'F3', size: 30, color: WHITE })
text('Lecturer  |  Researcher  |  Academic Professional', 48, H - 86, { font: 'F1', size: 10.5, color: GOLD_LIGHT })
text('full.name@university.example  |  +000 000 000 000  |  [City, Country]', 48, H - 106, { font: 'F1', size: 8.5, color: '#D5DEEA' })
text('[Department of Your Discipline]  |  [University Name]', 48, H - 119, { font: 'F1', size: 8.5, color: '#D5DEEA' })

// Monogram block
commands.push(`${rgb(GOLD)} RG 1 w 506 ${H - 94} 44 44 re S`)
text('FN', 517, H - 82, { font: 'F3', size: 19, color: GOLD_LIGHT })

// Placeholder notice
rect(48, H - 206, W - 96, 44, MIST)
rect(48, H - 206, 4, 44, GOLD)
text('PLACEHOLDER DOCUMENT - NOT A REAL CURRICULUM VITAE', 62, H - 179, { font: 'F2', size: 8.6, color: NAVY, charSpace: 0.3 })
text('Replace public/uploads/full-name-academic-cv.pdf with your own PDF via the CMS before publishing.', 62, H - 193, { font: 'F1', size: 8.4, color: MUTED })

let y = H - 238

function section(title) {
  text(title.toUpperCase(), 48, y, { font: 'F2', size: 9.9, color: NAVY, charSpace: 1.1 })
  line(48, y - 7, W - 48, y - 7, GOLD, 0.9)
  y -= 24
}

function entry(title, detail) {
  text(title, 48, y, { font: 'F2', size: 9.6, color: INK })
  y -= 13.5
  if (detail) {
    text(detail, 48, y, { font: 'F1', size: 9.1, color: MUTED })
    y -= 17
  } else {
    y -= 5
  }
}

section('Profile')
text('Lecturer and researcher working at the intersection of [your primary field] and [your', 48, y, { size: 9.6 })
y -= 13
text('specialisation]. Teaching and scholarship focus on [research theme], with a commitment', 48, y, { size: 9.6 })
y -= 13
text('to rigorous inquiry, thoughtful mentorship, and research that contributes beyond the classroom.', 48, y, { size: 9.6 })
y -= 24

section('Education')
entry('Doctor of Philosophy (PhD) - [Field of Study]', '[University Name], [City, Country]  |  [Year]')
entry("Master's Degree - [Field of Study]", '[University Name], [City, Country]  |  [Year]')
entry("Bachelor's Degree - [Field of Study]", '[University Name], [City, Country]  |  [Year]')
y -= 6

section('Academic Experience')
entry('[Current Academic Position] - [University Name]', '[Start Year] - Present  |  [City, Country]')
text('[Summarise your teaching, research, and service responsibilities in one or two lines.]', 58, y, { size: 9.1, color: MUTED })
y -= 13
text('[Add a key responsibility, contribution, or achievement.]', 58, y, { size: 9.1, color: MUTED })
y -= 19
entry('[Previous Teaching or Research Position] - [Institution Name]', '[Start Year] - [End Year]  |  [City, Country]')
y -= 6

section('Research Interests')
text('Primary areas: [Research Area 01], [Research Area 02], [Research Area 03]', 48, y, { size: 9.6 })
y -= 13
text('Current focus: [Current research project, question, or collaboration interest]', 48, y, { size: 9.6 })
y -= 24

section('Selected Publications (Sample Placeholders)')
text('No real publications are listed in this template. Add your published works in', 48, y, { size: 9.6 })
y -= 13
text('the CMS Publications panel and replace this PDF with your full academic CV.', 48, y, { size: 9.6 })
y -= 24

section('Awards, Grants & Certifications')
entry('[Award, Scholarship, or Research Grant]', '[Awarding Institution or Body]  |  [Year]')
entry('[Professional Certification or Training]', '[Issuing Organisation or Provider]  |  [Year]')

// Footer
line(48, 62, W - 48, 62, '#DCE3EC', 0.8)
text('Placeholder CV for the academic portfolio template. Replace with your own PDF before publishing.', 48, 47, { size: 8, color: MUTED })
text('Page 1 of 1', W - 104, 47, { size: 8, color: MUTED })

const content = commands.join('\n')
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> /Contents 4 0 R >>`,
  `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>',
]

let pdf = '%PDF-1.4\n'
const offsets = [0]
objects.forEach((body, index) => {
  offsets.push(pdf.length)
  pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
})
const xrefOffset = pdf.length
pdf += `xref\n0 ${objects.length + 1}\n`
pdf += '0000000000 65535 f \n'
for (let i = 1; i <= objects.length; i += 1) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, pdf, 'latin1')
console.log(`Placeholder CV written to ${outputPath}`)
