// Contact delivery adapter.
//
// 1. If VITE_CONTACT_FORM_ENDPOINT is set (Formspree, Getform, Basin, or your
//    own API), the message is POSTed there as JSON.
// 2. Otherwise the form honestly falls back to opening the visitor's email
//    app with the message pre-filled — nothing is sent or stored by the site.

const endpoint = (import.meta.env.VITE_CONTACT_FORM_ENDPOINT || '').trim()

export const isContactEndpointConfigured = Boolean(endpoint)

export function buildMailtoLink({ to, name, email, subject, message }) {
  const mailSubject = `[Portfolio Contact] ${subject}`
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    message,
  ].join('\n')

  return `mailto:${to}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`
}

export async function sendContactMessage({ to, name, email, subject, message }) {
  if (endpoint) {
    let response
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ name, email, subject, message }),
      })
    } catch {
      throw new Error(
        'The message could not be sent because the form service is unreachable. Please try again or email me directly.',
      )
    }

    if (!response.ok) {
      throw new Error(
        'The message could not be sent right now. Please try again shortly or email me directly.',
      )
    }

    return { method: 'endpoint' }
  }

  // No backend configured: hand the message to the visitor's email client.
  const mailtoLink = buildMailtoLink({ to, name, email, subject, message })
  const link = document.createElement('a')
  link.href = mailtoLink
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()

  return { method: 'mailto' }
}
