import './Navbar.css'
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/missions', label: 'Missions' },
  { to: '/blog', label: 'Blog' },
  { to: '/sponsorships', label: 'Sponsorships' },
  { to: '/#outreach', label: 'Outreach' },
  { to: '/#contact', label: 'Contact Us' },
]

function Navbar() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') {
      return false
    }

    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    return savedTheme ? savedTheme === 'dark' : prefersDark
  })
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(NAV_LINKS.length)
  const navbarRef = useRef(null)
  const containerRef = useRef(null)
  const brandRef = useRef(null)
  const themeRef = useRef(null)
  const measureRef = useRef(null)

  const updateTheme = (dark) => {
    const htmlElement = document.documentElement

    if (dark) {
      htmlElement.setAttribute('data-theme', 'dark')
    } else {
      htmlElement.removeAttribute('data-theme')
    }

    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }

  useEffect(() => {
    updateTheme(isDark)
  }, [isDark])

  useEffect(() => {
    function handleDocumentInteraction(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }

      if (event.type === 'mousedown' && navbarRef.current && !navbarRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleDocumentInteraction)
    document.addEventListener('keydown', handleDocumentInteraction)

    return () => {
      document.removeEventListener('mousedown', handleDocumentInteraction)
      document.removeEventListener('keydown', handleDocumentInteraction)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  useEffect(() => {
    function handleResize() {
      setIsMenuOpen(false)
    }

    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Work out how many links fit inline; the rest live in the hamburger menu.
  useLayoutEffect(() => {
    const calc = () => {
      const container = containerRef.current
      const measure = measureRef.current
      if (!container || !measure || !brandRef.current || !themeRef.current) return

      if (window.innerWidth <= 768) {
        setVisibleCount(0)
        return
      }

      const cs = getComputedStyle(container)
      const inner = container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const gap = parseFloat(cs.columnGap) || 18
      const themeW = themeRef.current.offsetWidth + parseFloat(getComputedStyle(themeRef.current).marginLeft || 0)
      const menuGap = parseFloat(getComputedStyle(measure).columnGap) || 40
      const widths = Array.from(measure.children).map((li) => li.offsetWidth)
      const HAMBURGER = 44

      const widthFor = (n) => widths.slice(0, n).reduce((a, b) => a + b, 0) + menuGap * Math.max(n - 1, 0)
      const avail = inner - brandRef.current.offsetWidth - themeW - gap * 2

      if (widthFor(widths.length) <= avail) {
        setVisibleCount(widths.length)
        return
      }

      const availWithMenu = avail - HAMBURGER - gap
      let n = widths.length - 1
      while (n > 0 && widthFor(n) > availWithMenu) n--
      setVisibleCount(n)
    }

    calc()
    const observer = new ResizeObserver(calc)
    observer.observe(containerRef.current)
    window.addEventListener('resize', calc)
    document.fonts?.ready.then(calc)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', calc)
    }
  }, [])

  const hasOverflow = visibleCount < NAV_LINKS.length

  const toggleTheme = () => {
    const newIsDark = !isDark
    setIsDark(newIsDark)
    updateTheme(newIsDark)
  }

  const closeMenu = () => setIsMenuOpen(false)

  // Use the same logo for both themes as requested
  const logoSrc = '/UR_Logo.png';

  return (
    <nav className={`navbar${hasOverflow ? ' nav-overflow' : ''}`} ref={navbarRef}>
      <div className="navbar-container" ref={containerRef}>
        <Link to="/" ref={brandRef} className="navbar-brand" aria-label="Unity Rise home" onClick={closeMenu}>
          <img
            src={logoSrc}
            className="navbar-brand-logo"
            alt="Unity Rise logo"
          />
          <span className="navbar-logo">Unity Rise</span>
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        {visibleCount > 0 && (
          <ul className="nav-menu">
            {NAV_LINKS.slice(0, visibleCount).map((link) => (
              <li className="nav-item" key={link.to}>
                <Link to={link.to} className="nav-link" onClick={closeMenu}>{link.label}</Link>
              </li>
            ))}
          </ul>
        )}

        {/* Invisible copy used only to measure link widths */}
        <ul className="nav-menu nav-measure" ref={measureRef} aria-hidden="true">
          {NAV_LINKS.map((link) => (
            <li className="nav-item" key={link.to}>
              <span className="nav-link">{link.label}</span>
            </li>
          ))}
        </ul>

        <ul className={`nav-dropdown ${isMenuOpen ? 'open' : ''}`} id="primary-navigation">
          {NAV_LINKS.map((link) => (
            <li className="nav-item" key={link.to}>
              <Link to={link.to} className="nav-link" onClick={closeMenu}>{link.label}</Link>
            </li>
          ))}
        </ul>
        <button type="button" className="theme-toggle" ref={themeRef} onClick={toggleTheme} aria-label="Toggle dark mode">
          {isDark ? (
            <svg className="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            <svg className="theme-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>
      </div>
    </nav>
  )
}

export default Navbar;