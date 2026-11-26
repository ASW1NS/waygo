/**
 * WAYGO brand lockup — reusable across authentication and application screens.
 */
export default function BrandLogo({ theme = 'dark', size = 'md', className = '' }) {
  const classes = ['brand', `brand--${theme}`, size === 'sm' ? 'brand--sm' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes}>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M27.6 4.4 4.5 13.6a.6.6 0 0 0 0 1.1l8.4 3.2 3.3 8.8a.6.6 0 0 0 1.1 0L28.2 5.1a.5.5 0 0 0-.6-.7Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="m12.9 17.9 14.2-13"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="brand__name">
        WAYGO<span aria-hidden="true">.</span>
      </span>
    </span>
  )
}
