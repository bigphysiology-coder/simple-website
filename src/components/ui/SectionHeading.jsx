export default function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  dark = false,
  className = '',
}) {
  const centered = align === 'center'

  return (
    <div className={`${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`.trim()}>
      <div className={`flex items-center gap-3 ${centered ? 'justify-center' : ''}`}>
        <span aria-hidden="true" className="h-px w-9 bg-gold" />
        <p
          className={`text-[0.7rem] font-semibold uppercase tracking-[0.24em] ${
            dark ? 'text-gold-light' : 'text-gold-ink'
          }`}
        >
          {eyebrow}
        </p>
        {centered && <span aria-hidden="true" className="h-px w-9 bg-gold" />}
      </div>

      <h2
        id={id}
        className={`mt-4 font-display text-[2rem] font-semibold leading-[1.16] tracking-[-0.01em] sm:text-[2.35rem] lg:text-[2.75rem] ${
          dark ? 'text-white' : 'text-navy'
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-5 text-[0.975rem] leading-7 sm:text-base sm:leading-8 ${
            dark ? 'text-white/80' : 'text-muted'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  )
}
