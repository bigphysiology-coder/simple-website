import { useRef, useState } from 'react'
import {
  ArrowUpRight,
  CircleAlert,
  Clock,
  Info,
  Landmark,
  LoaderCircle,
  Mail,
  MailCheck,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import {
  isContactEndpointConfigured,
  sendContactMessage,
} from '../services/contactService'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { site, contact, academicProfiles } = lecturerData
const linkedinProfile = academicProfiles.items.find(
  (item) => item.id === 'linkedin' && item.url && item.url.trim(),
)

const initialValues = { name: '', email: '', subject: '', message: '' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values) {
  const next = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const subject = values.subject.trim()
  const message = values.message.trim()

  if (!name) next.name = 'Please enter your full name.'
  else if (name.length < 2) next.name = 'Name must be at least 2 characters.'

  if (!email) next.email = 'Please enter your email address.'
  else if (!EMAIL_PATTERN.test(email)) next.email = 'Please enter a valid email address, e.g. name@university.edu.'

  if (!subject) next.subject = 'Please enter a subject.'
  else if (subject.length < 3) next.subject = 'Subject must be at least 3 characters.'

  if (!message) next.message = 'Please enter your message.'
  else if (message.length < 20) {
    next.message = `Please write at least 20 characters so I can respond helpfully (currently ${message.length}).`
  }

  return next
}

const fieldBase =
  'w-full rounded-xl border bg-mist/50 px-4 text-sm text-ink transition placeholder:text-muted/80 focus:bg-white focus:outline-none focus:ring-2'
const fieldOk = 'border-line focus:border-royal focus:ring-royal/20'
const fieldError = 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-5 text-red-700">
      <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}

export default function Contact() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [statusMessage, setStatusMessage] = useState('')
  const formRef = useRef(null)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))

    if (errors[name]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[name]
        return next
      })
    }

    if (status === 'success' || status === 'error') {
      setStatus('idle')
      setStatusMessage('')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'submitting') return

    const nextErrors = validate(values)
    setErrors(nextErrors)

    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      setStatus('idle')
      setStatusMessage('')
      const field = formRef.current?.elements.namedItem(firstError)
      if (field && typeof field.focus === 'function') field.focus()
      return
    }

    setStatus('submitting')
    setStatusMessage('')

    try {
      const result = await sendContactMessage({
        to: site.email,
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      })

      if (result.method === 'endpoint') {
        setValues(initialValues)
        setErrors({})
        setStatus('success')
        setStatusMessage('Thank you — your message has been sent. I will get back to you as soon as possible.')
      } else {
        setStatus('success')
        setStatusMessage(
          `Your email app should now open with your message ready to send. If nothing opened, please email ${site.email} directly.`,
        )
      }
    } catch (error) {
      setStatus('error')
      setStatusMessage(
        error?.message ||
          'Your message could not be sent right now. Please try again or email me directly.',
      )
    }
  }

  const isSubmitting = status === 'submitting'
  const phoneHref = site.phone ? `tel:${site.phone.replace(/[^+\d]/g, '')}` : ''

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="on-dark relative overflow-hidden bg-navy py-20 text-white sm:py-24 lg:py-28"
    >
      {/* Decorative accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-gold/20" />
        <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full border border-gold/15" />
        <div className="absolute bottom-10 left-[-3rem] h-40 w-56 dot-grid-gold opacity-20" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      </div>

      <div className="shell relative grid gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14">
        {/* Contact information */}
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              id="contact-title"
              eyebrow={contact.eyebrow}
              title={contact.title}
              description={contact.description}
              dark
            />
          </Reveal>

          <Reveal delay={80}>
            <ul className="mt-9 space-y-5">
              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-gold ring-1 ring-inset ring-white/10">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-light">
                    Email
                  </p>
                  <a
                    href={`mailto:${site.email}`}
                    className="mt-1 inline-block break-all text-[0.95rem] font-medium text-white underline decoration-gold/50 decoration-1 underline-offset-4 transition-colors hover:text-gold-light hover:decoration-gold-light"
                  >
                    {site.email}
                  </a>
                </div>
              </li>

              {site.phone && (
                <li className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-gold ring-1 ring-inset ring-white/10">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-light">
                      Telephone
                    </p>
                    <a
                      href={phoneHref}
                      className="mt-1 inline-block text-[0.95rem] font-medium text-white transition-colors hover:text-gold-light"
                    >
                      {site.phone}
                    </a>
                  </div>
                </li>
              )}

              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-gold ring-1 ring-inset ring-white/10">
                  <Landmark className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-light">
                    Department &amp; Institution
                  </p>
                  <p className="mt-1 text-[0.95rem] font-medium leading-7 text-white">{site.department}</p>
                  <p className="text-[0.95rem] leading-7 text-white/75">{site.university}</p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-gold ring-1 ring-inset ring-white/10">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-light">
                    Institutional Address
                  </p>
                  <p className="mt-1 max-w-xs text-[0.95rem] leading-7 text-white/85">{site.address}</p>
                </div>
              </li>

              {linkedinProfile && (
                <li className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0A66C2] text-sm font-bold text-white">
                    in
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-light">
                      LinkedIn
                    </p>
                    <a
                      href={linkedinProfile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-white underline decoration-gold/50 decoration-1 underline-offset-4 transition-colors hover:text-gold-light"
                    >
                      Connect on LinkedIn
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </li>
              )}
            </ul>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <p className="text-sm leading-7 text-white/75">
                For supervision enquiries, please include your programme of interest and a short summary of your
                research topic.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Contact form (kept outside scroll-reveal so it is always ready to use) */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white p-6 text-ink shadow-float sm:p-8 lg:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-[1.75rem] font-semibold text-navy">{contact.formTitle}</h3>
                <p className="mt-1.5 text-sm text-muted">{contact.formNote}</p>
              </div>
              <span
                aria-hidden="true"
                className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-gold-ink ring-1 ring-inset ring-line sm:grid"
              >
                <Send className="h-5 w-5" />
              </span>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-[0.8rem] font-semibold text-navy">
                    Full Name <span className="text-red-600" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    value={values.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    aria-required="true"
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={`mt-2 h-12 ${fieldBase} ${errors.name ? fieldError : fieldOk}`}
                  />
                  <FieldError id="contact-name-error" message={errors.name} />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-[0.8rem] font-semibold text-navy">
                    Email Address <span className="text-red-600" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    maxLength={254}
                    value={values.email}
                    onChange={handleChange}
                    placeholder="you@university.edu"
                    aria-required="true"
                    aria-invalid={errors.email ? 'true' : undefined}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={`mt-2 h-12 ${fieldBase} ${errors.email ? fieldError : fieldOk}`}
                  />
                  <FieldError id="contact-email-error" message={errors.email} />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-[0.8rem] font-semibold text-navy">
                  Subject <span className="text-red-600" aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  maxLength={150}
                  value={values.subject}
                  onChange={handleChange}
                  placeholder="What would you like to discuss?"
                  aria-required="true"
                  aria-invalid={errors.subject ? 'true' : undefined}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className={`mt-2 h-12 ${fieldBase} ${errors.subject ? fieldError : fieldOk}`}
                />
                <FieldError id="contact-subject-error" message={errors.subject} />
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="contact-message" className="block text-[0.8rem] font-semibold text-navy">
                    Message <span className="text-red-600" aria-hidden="true">*</span>
                  </label>
                  <span className="text-xs text-muted">{values.message.length}/2000</span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  maxLength={2000}
                  value={values.message}
                  onChange={handleChange}
                  placeholder="Tell me a little about your enquiry…"
                  aria-required="true"
                  aria-invalid={errors.message ? 'true' : undefined}
                  aria-describedby={errors.message ? 'contact-message-hint contact-message-error' : 'contact-message-hint'}
                  className={`mt-2 min-h-[9rem] resize-y py-3 leading-7 ${fieldBase} ${
                    errors.message ? fieldError : fieldOk
                  }`}
                />
                <p id="contact-message-hint" className="mt-1.5 text-xs leading-5 text-muted">
                  Please include enough context so I can respond helpfully.
                </p>
                <FieldError id="contact-message-error" message={errors.message} />
              </div>

              {status === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm leading-6 text-emerald-900"
                >
                  <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <p>{statusMessage}</p>
                </div>
              )}

              {status === 'error' && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
                >
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <p>
                    {statusMessage}{' '}
                    <a
                      href={`mailto:${site.email}`}
                      className="font-semibold underline decoration-red-400 underline-offset-2 hover:text-red-900"
                    >
                      {site.email}
                    </a>
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(20,43,74,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Send Message
                    </>
                  )}
                </button>

                <p className="flex items-start gap-2 text-xs leading-5 text-muted sm:max-w-[18rem]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-ink" aria-hidden="true" />
                  <span aria-live="polite">
                    {isContactEndpointConfigured
                      ? 'Your details are used only to respond to your enquiry.'
                      : 'This site has no form server: sending opens your email app with the message pre-filled.'}
                  </span>
                </p>
              </div>

              <p className="text-xs leading-6 text-muted">
                Prefer to write directly?{' '}
                <a
                  href={`mailto:${site.email}`}
                  className="font-semibold text-royal underline decoration-royal/30 underline-offset-2 transition-colors hover:text-royal-dark"
                >
                  {site.email}
                </a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
