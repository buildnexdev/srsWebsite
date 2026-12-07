import { useState, useEffect, useRef } from 'react'
import { FOOTER_CONFIG } from './footerConfig'
import SurveyPhotos from './SurveyPhotos'
import { DEFAULT_TEAM_MEMBERS, type TeamMember } from './teamDefaults'
import './App.css'

/* Key Projects & Highlights – 5 areas from team profile */
const KEY_PROJECTS = [
  { title: '1. Survey Planning and Technical Implementation', desc: 'Technical aspects of survey design and execution; field methodologies tailored to project requirements; adherence to research protocols and quality standards; supervising field data collection and troubleshooting operational challenges.' },
  { title: '2. Large-Scale Survey Management', desc: 'Numerous large-scale national and regional studies over the past 20 years; coordinated multi-location survey operations ensuring timelines and quality benchmarks; high standards of data accuracy, validation, and reporting.' },
  { title: '3. Regional Monitoring &amp; Team Coordination', desc: 'Monitoring and supervising field activities at regional level in Tamil Nadu and Kerala; leading field teams, supervisors, and investigators; regular field visits for compliance; reviewing progress reports and implementing corrective measures.' },
  { title: '4. Training &amp; Capacity Building', desc: 'Training of Trainers (TOT) programs; Core Trainer for field investigators and supervisory staff; workshops on survey methodology, ethical practices, and field management; ongoing mentoring and performance feedback.' },
  { title: '5. Travel &amp; Project Coordination', desc: 'Extensive travel across India for project coordination, field supervision, staff training, and workshops; successfully managed diverse geographical assignments with cultural sensitivity and adaptability.' },
]

function SocialIcon({ name }: { name: string }) {
  const props = { width: 20, height: 20, fill: 'currentColor', 'aria-hidden': true }
  switch (name) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" {...props}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
      )
    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" {...props}><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" /></svg>
      )
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" {...props}><rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2" /><path fill="none" stroke="currentColor" strokeWidth="2" d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="currentColor" strokeWidth="2" /></svg>
      )
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" {...props}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>
      )
    default:
      return null
  }
}

function App() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [teamsDropdownOpen, setTeamsDropdownOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
  const [aboutInView, setAboutInView] = useState<[boolean, boolean]>([false, false])
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [contactSuccess, setContactSuccess] = useState(false)
  const [contactError, setContactError] = useState('')
  const teamsRef = useRef<HTMLLIElement>(null)
  const aboutSectionRef = useRef<HTMLDivElement>(null)

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(DEFAULT_TEAM_MEMBERS)
  const API_URL = 'https://api.buildnexdev.in'
  const COMPANY_ID = 4

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const response = await fetch(`${API_URL}/content/team-members/${COMPANY_ID}`)
        const data = await response.json()
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          const filtered = data.data.filter(
            (m: TeamMember) => !m.name?.toLowerCase().includes('uma')
          )
          if (filtered.length > 0) {
            setTeamMembers(filtered)
          }
        }
      } catch (error) {
        console.error('Error fetching team members:', error)
      }
    }
    fetchTeam()
  }, [])

  useEffect(() => {
    const el = aboutSectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setAboutInView([true, true])
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (teamsRef.current && !teamsRef.current.contains(e.target as Node)) {
        setTeamsDropdownOpen(false)
      }
    }
    if (teamsDropdownOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [teamsDropdownOpen])

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setContactSuccess(false)
    setContactError('')
    setContactSubmitting(true)
    try {
      const form = e.currentTarget
      const formData = new FormData(form)
      const response = await fetch(`https://formspree.io/f/${FOOTER_CONFIG.formspreeFormId}`, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error()
      form.reset()
      setContactSuccess(true)
      window.setTimeout(() => setContactSuccess(false), 4000)
    } catch {
      setContactError('Could not send your message. Please try again.')
    } finally {
      setContactSubmitting(false)
    }
  }

  const renderBioSections = (bio: string) => {
    if (!bio) return null;
    const sectionHeads = [
      'Professional Profile',
      'Professional Experience',
      'Previous Experience',
      'Key Responsibilities and Contributions',
      'Core Competencies',
      'Special Skills',
      'Language Proficiency',
      'Early Career – Research & Content Development',
      'Public Health & Research Professional',
      'Project Management – Anti-Microbial Resistance \\(AMR\\) Program',
      'Technical Assistant – Indian Council of Medical Research \\(ICMR\\)',
      'Field Surveillance & Research',
      'COVID-19 Outbreak Investigation – Vellore',
      'Technical & Analytical Expertise',
      'Professional Strengths',
      'Field Supervisor – National Council of Applied Economic Research \\(NCAER\\)',
      'Women’s Empowerment Study – Tamil Nadu & Kerala',
      'Youth Survey – “Orange Economic Study survey” \\(Tamil Nadu\\)'
    ];

    const pattern = new RegExp(`\\n(?=(?:${sectionHeads.join('|')})(?:\\n|$))`, 'i');
    const parts = bio.split(pattern);

    const parseExperienceTable = (text: string) => {
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      const hasTableHeaders = lines.some(l => l.includes('Employing organization')) && lines.some(l => l.includes('Country'));

      if (!hasTableHeaders) {
        return <div className="bio-text" style={{ whiteSpace: 'pre-line' }}>{text}</div>;
      }

      const headerTerms = [
        'Period',
        'Employing organization',
        'Country',
        'Summary of activities'
      ];

      const dataLines = lines.filter(l => !headerTerms.some(h => l.includes(h)));
      const rows = [];

      for (let i = 0; i < dataLines.length; i += 4) {
        if (dataLines[i]) {
          rows.push({
            period: dataLines[i] || '',
            org: dataLines[i + 1] || '',
            country: dataLines[i + 2] || '',
            summary: dataLines[i + 3] || ''
          });
        }
      }

      if (rows.length === 0) return <p className="bio-text" style={{ whiteSpace: 'pre-line' }}>{text}</p>;

      return (
        <div className="bio-experience-table">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead className="bio-experience-thead">
              <tr>
                <th style={{ width: '140px' }}>Period</th>
                <th style={{ width: '280px' }}>Employing organization and your title/position</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Country</th>
                <th>Summary of activities performed relevant to the Assignment</th>
              </tr>
            </thead>
            <tbody className="bio-experience-tbody">
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td className="bio-experience-period">{row.period}</td>
                  <td className="bio-experience-org">{row.org}</td>
                  <td className="bio-experience-country">{row.country}</td>
                  <td className="bio-experience-summary">{row.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    };

    const parseResponsibilities = (text: string) => {
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      const sections: { num: string, title: string, items: string[] }[] = [];

      let currentSection: { num: string, title: string, items: string[] } | null = null;

      lines.forEach(line => {
        if (/^\d+$/.test(line)) {
          if (currentSection) sections.push(currentSection);
          currentSection = { num: line, title: '', items: [] };
        } else if (currentSection && !currentSection.title) {
          currentSection.title = line;
        } else if (currentSection) {
          currentSection.items.push(line);
        }
      });

      if (currentSection) sections.push(currentSection);

      if (sections.length === 0) return <p className="bio-text" style={{ whiteSpace: 'pre-line' }}>{text}</p>;

      return (
        <div className="bio-responsibilities-container">
          {sections.map((sec, i) => (
            <div key={i} className="bio-responsibilities-row" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="bio-responsibilities-num">{sec.num}</div>
              <div className="bio-responsibilities-content">
                <h5 className="bio-responsibilities-title">{sec.title}</h5>
                <ul className="bio-responsibilities-list">
                  {sec.items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      );
    };

    const cleanHeads = sectionHeads.map(h => h.replace(/\\/g, '').toLowerCase());

    return parts.map((part, idx) => {
      const trimmed = part.trim();
      if (!trimmed) return null;

      const lines = trimmed.split('\n');
      const firstLine = lines[0].trim();
      const isHeader = cleanHeads.includes(firstLine.toLowerCase());

      if (isHeader) {
        const content = lines.slice(1).join('\n').trim();
        const lowHead = firstLine.toLowerCase();

        return (
          <div key={idx} className="bio-section">
            <h4 className="bio-section-title">{firstLine}</h4>
            <div className="bio-content">
              {lowHead === 'professional experience' ? parseExperienceTable(content) :
                lowHead === 'key responsibilities and contributions' ? parseResponsibilities(content) : (
                  <div className="bio-text" style={{ whiteSpace: 'pre-line' }}>{content}</div>
                )}
            </div>
          </div>
        );
      }

      return (
        <div key={idx} className="bio-section">
          {idx === 0 && !isHeader ? <h4 className="bio-section-title">Biography</h4> : null}
          <p className="bio-text" style={{ whiteSpace: 'pre-line' }}>{trimmed}</p>
        </div>
      );
    });
  };

  return (
    <div className="app">
      {/* Navigation */}
      <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container nav-content">
          <div className="logo-wrapper">
            <img src="/logo.jpg" alt="SRS" className="navbar-logo" width={44} height={44} />
            <div className="logo-text">
              SRS <span>Smart Research Solution</span>
            </div>
          </div>
          <ul className="nav-links">
            <li><a href="#hero">Home</a></li>
            <li><a href="#about">About</a></li>
            <li className={`nav-item-teams ${teamsDropdownOpen ? 'dropdown-open' : ''}`} ref={teamsRef}>
              <div
                className="teams-dropdown-wrapper"
                onMouseEnter={() => setTeamsDropdownOpen(true)}
                onMouseLeave={() => setTeamsDropdownOpen(false)}
              >
                <button
                  type="button"
                  className="nav-teams-trigger"
                  onClick={() => setTeamsDropdownOpen(!teamsDropdownOpen)}
                  aria-expanded={teamsDropdownOpen}
                  aria-haspopup="true"
                >
                  Teams <span className="nav-chevron">▼</span>
                </button>
                <div className={`teams-dropdown ${teamsDropdownOpen ? 'open' : ''}`}>
                  {teamMembers.map(member => (
                    <button
                      type="button"
                      key={member.id}
                      className="teams-dropdown-item"
                      onClick={() => { setSelectedMember(member); setTeamsDropdownOpen(false); }}
                    >
                      <span className="teams-dropdown-name">{member.name}</span>
                      <span className="teams-dropdown-profession">{member.designation}</span>
                    </button>
                  ))}
                </div>
              </div>
            </li>
            <li><a href="#services">Services</a></li>
            <li><a href="#survey-photos">Gallery</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="container hero-content animate-fade-in">
          <h1 className="hero-title">Driving Excellence Through <span>Evidence-Based</span> Research</h1>
          <p className="hero-subtitle">Transforming data into powerful insights that drive smarter decisions and meaningful impact.</p>
          <div className="hero-btns">
            <a href="#about" className="btn btn-primary">Learn More</a>
            <a href="#contact" className="btn btn-secondary">Get in Touch</a>
          </div>
        </div>
      </section>

      {/* About Section – Who We Are, Mission, Vision, Values, Why Choose */}
      <section id="about" className="section about-section about-section-particles">
        <div className="about-particles" aria-hidden="true" />
        <div className="container about-container-inner" ref={aboutSectionRef}>
          <div className="about-content">
            <div className={`about-mission-who-row about-block-animate ${aboutInView[0] ? 'about-block-visible' : ''}`}>
              <div className="about-block about-block-left">
                <h2 className="section-title">Our Mission</h2>
                <p className="about-text">
                  <strong>T</strong>o provide <strong>high-quality research solutions</strong> that transform raw data into <strong>meaningful insight</strong>, enabling our clients to achieve <strong>measurable impact</strong> and satisfaction.
                </p>
              </div>
              <div className="about-divider" aria-hidden="true" role="presentation">
                <span className="about-divider-line" />
              </div>
              <div className="about-block about-block-right">
                <h2 className="section-title">Who We Are</h2>
                <p className="about-text">
                  Smart Research Solution – The power of research is a professional research company dedicated to delivering accurate, reliable, and actionable insights. With expertise in field data collection, data analysis, and report writing, we help organizations, businesses, and government agencies make informed and strategic decisions on time.
                </p>
              </div>
            </div>
            <div className={`about-block about-block-animate ${aboutInView[0] ? 'about-block-visible' : ''}`}>
              <h2 className="section-title">Our Vision</h2>
              <p className="about-text">
                <strong>T</strong>o gain recognition as a <strong>premier research partner</strong>, esteemed for its <strong>professionalism, precision, and innovative approach</strong> in every project, along with field observations.
              </p>
            </div>
            <div className={`about-block about-block-animate ${aboutInView[0] ? 'about-block-visible' : ''}`}>
              <h2 className="section-title">Our Values</h2>
              <ul className="about-values-list">
                <li><strong>Accuracy:</strong> We maintain the highest standards of data quality.</li>
                <li><strong>Integrity:</strong> Transparent, ethical research practices.</li>
                <li><strong>Innovation:</strong> Using advanced tools and methods to deliver insightful results.</li>
                <li><strong>Reliability:</strong> Timely, professional, and actionable outputs.</li>
              </ul>
            </div>
            <div className={`about-block about-block-animate ${aboutInView[0] ? 'about-block-visible' : ''}`}>
              <h2 className="section-title">Why Choose Smart Research Solution?</h2>
              <ul className="about-why-list">
                <li>Experienced research professionals</li>
                <li>Robust data collection and quality control methods</li>
                <li>Clear, actionable reporting</li>
                <li>Customized solutions to meet client needs</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="section team-section">
        <div className="container">
          <h2 className="section-title">Leadership Team</h2>
          <div className="team-grid team-grid-four">
            {teamMembers.map((member, i) => (
              <button
                type="button"
                key={member.id}
                className="team-card-premium animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}
                onClick={() => setSelectedMember(member)}
              >
                <h3 className="team-card-name">{member.name}</h3>
                <p className="team-card-role">{member.designation}</p>
                <p className="team-card-bio-teaser">
                  {member.bio?.replace(/^(Professional Profile|Biography)\s*/i, '').substring(0, 140)}...
                </p>
                {member.tags && (
                  <div className="team-card-tags">
                    {member.tags.split(',').map((tag, idx) => (
                      <span key={idx} className="team-tag-pill">{tag.trim()}</span>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="section services-section">
        <div className="container">
          <h2 className="section-title">Services</h2>
          <div className="services-grid">
            <div className="service-item glass-card">
              <h4>1. Data Collection</h4>
              <p>We specialize in systematic field data collection for research, surveys, and monitoring. Our team uses structured questionnaires, interviews, and observations to ensure accurate and representative data.</p>
              <p className="service-key-features">Key Features:</p>
              <ul className="mini-list">
                <li>Field surveys and interviews</li>
                <li>Observational studies</li>
                <li>Large-scale and small-scale data collection</li>
                <li>Quality control measures for accuracy</li>
              </ul>
            </div>
            <div className="service-item glass-card">
              <h4>2. Data Analysis</h4>
              <p>Transform raw data into actionable insights with our advanced analytical techniques. We use statistical, thematic, and trend analysis to help clients make data-driven decisions.</p>
              <p className="service-key-features">Key Features:</p>
              <ul className="mini-list">
                <li>Quantitative and qualitative analysis</li>
                <li>Trend and pattern identification</li>
                <li>Data visualization and reporting</li>
                <li>Customized analytical solutions</li>
              </ul>
            </div>
            <div className="service-item glass-card">
              <h4>3. Report Writing</h4>
              <p>We provide professional, comprehensive reports that clearly present findings, insights, and recommendations. Our reports are tailored to your audience, ensuring clarity and impact.</p>
              <p className="service-key-features">Key Features:</p>
              <ul className="mini-list">
                <li>Structured and concise reporting</li>
                <li>Graphs, charts, and visualizations</li>
                <li>Executive summaries and recommendations</li>
                <li>Reports suitable for stakeholders, management, or publication</li>
              </ul>
            </div>
          </div>
          <div className="service-addons">
            <h3 className="service-addons-title">Optional Add-On Services</h3>
            <ul className="about-why-list">
              <li>Policy brief preparation</li>
              <li>Monitoring and evaluation support</li>
              <li>Research consultancy and advisory</li>
            </ul>
          </div>
          <p className="services-tagline">Join with us to turn data into insight and insight into impact.</p>
        </div>
      </section>

      {/* Experience Highlights – projects from team profile */}
      <section className="section highlights-section">
        <div className="container">
          <h2 className="section-title">Key Projects & Highlights</h2>
          <p className="highlights-intro">Core areas of expertise: survey planning, large-scale management, regional monitoring, training, and project coordination.</p>
          <div className="highlights-grid">
            {KEY_PROJECTS.map((project, i) => (
              <div
                key={i}
                className="highlight-card"
                style={{ animationDelay: `${0.06 * i}s` }}
              >
                <span className="highlight-card-num">{i + 1}</span>
                <h5 dangerouslySetInnerHTML={{ __html: project.title }} />
                <p>{project.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedMember && (
        <div className="member-modal-overlay" onClick={() => setSelectedMember(null)}>
          <div className="member-modal-container" onClick={e => e.stopPropagation()}>
            <div className="member-modal-header">
              <div className="member-modal-header-content">
                <h2 className="member-modal-name">{selectedMember.name}</h2>
                <p className="member-modal-designation">{selectedMember.designation}</p>
              </div>
              <button type="button" className="member-modal-close" onClick={() => setSelectedMember(null)}>&times;</button>
            </div>
            <div className="member-modal-body">
              {renderBioSections(selectedMember.bio || '')}
              {selectedMember.tags && (
                <div className="bio-section">
                  <h4 className="bio-section-title">Core Competencies</h4>
                  <ul className="member-modal-tags-list">
                    {selectedMember.tags.split(',').map((tag, i) => (
                      <li key={i}>{tag.trim()}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SurveyPhotos />

      {/* Contact Us */}
      <section id="contact" className="section contact-section">
        <div className="container">
          <h2 className="section-title">Contact Us</h2>
          <p className="contact-tagline">Get in touch for a free consultation or quote.</p>
          <div className="contact-card">
            <div className="contact-card-form">
              <h3 className="contact-form-title">Get a Free Quote</h3>
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="contact-form-row">
                  <input type="text" name="name" placeholder="Full Name" required aria-label="Full name" />
                </div>
                <input type="email" name="email" placeholder="Email Address" required aria-label="Email" />
                <input type="tel" name="phone" placeholder="Phone Number" aria-label="Phone number" />
                <textarea name="message" rows={4} placeholder="Project Details" required aria-label="Project details" />
                <button type="submit" className="btn contact-form-submit" disabled={contactSubmitting}>
                  {contactSubmitting ? 'Submitting...' : 'Submit'}
                </button>
                {contactSuccess && (
                  <p role="status" aria-live="polite" className="contact-form-success">
                    Thank you! Your message has been sent successfully.
                  </p>
                )}
                {contactError && (
                  <p role="alert" className="contact-form-error">
                    {contactError}
                  </p>
                )}
              </form>
            </div>
            <div className="contact-card-details">
              <div className="contact-details-list">
                <div className="contact-detail-item">
                  <span className="contact-detail-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" /></svg>
                  </span>
                  <div>
                    <strong>Our Location</strong>
                    <p>{FOOTER_CONFIG.address.line1},<br />{FOOTER_CONFIG.address.line2}</p>
                  </div>
                </div>
                <div className="contact-detail-item">
                  <span className="contact-detail-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" /></svg>
                  </span>
                  <div>
                    <strong>Call Us</strong>
                    <p className="contact-phone-list">
                      {FOOTER_CONFIG.phone.map((num) => (
                        <a key={num} href={`tel:${num.replace(/\s/g, '')}`}>{num}</a>
                      ))}
                    </p>
                  </div>
                </div>
                <div className="contact-detail-item">
                  <span className="contact-detail-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" /></svg>
                  </span>
                  <div>
                    <strong>Email Us</strong>
                    <p><a href={`mailto:${FOOTER_CONFIG.email}`}>{FOOTER_CONFIG.email}</a></p>
                  </div>
                </div>
                <div className="contact-detail-item">
                  <span className="contact-detail-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" /></svg>
                  </span>
                  <div>
                    <strong>Working Hours</strong>
                    <p>{FOOTER_CONFIG.workingHours}</p>
                  </div>
                </div>
                <div className="contact-detail-item">
                  <span className="contact-detail-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" /></svg>
                  </span>
                  <div>
                    <strong>GST Number</strong>
                    <p>{FOOTER_CONFIG.gstNumber}</p>
                  </div>
                </div>
              </div>
              {FOOTER_CONFIG.mapEmbedUrl ? (
                <div className="contact-map-wrap">
                  <a href={FOOTER_CONFIG.mapsLink} target="_blank" rel="noopener noreferrer" className="contact-map-open">Open in Maps ↗</a>
                  <iframe title="Location map" src={FOOTER_CONFIG.mapEmbedUrl} className="contact-map" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col brand-col">
            <div className="footer-logo-wrapper">
              <img src="/logo.jpg" alt="SRS" className="footer-logo" width={48} height={48} />
              <div className="footer-logo-text">
                SRS <span>Smart Research Solution</span>
              </div>
            </div>
            <p className="footer-desc">
              Driving excellence through evidence-based research. Transforming data into powerful insights that drive smarter decisions and meaningful impact.
            </p>
            <p className="footer-desc" style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', marginBottom: '1.2rem' }}>
              GST: {FOOTER_CONFIG.gstNumber}
            </p>
            <div className="footer-socials">
              {FOOTER_CONFIG.socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  className="footer-social-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.name}
                >
                  <SocialIcon name={link.icon.toLowerCase()} />
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col links-col">
            <h3>Quick Links</h3>
            <ul className="footer-links">
              <li><a href="#hero">Home</a></li>
              <li><a href="#about">About Us</a></li>
              <li><a href="#team">Our Team</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#survey-photos">Gallery</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          <div className="footer-col contact-col">
            <h3>Contact Us</h3>
            <ul className="footer-contact-details">
              <li>
                <span className="contact-icon">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" /></svg>
                </span>
                <span className="contact-text">
                  {FOOTER_CONFIG.address.line1},<br />
                  {FOOTER_CONFIG.address.line2}
                </span>
              </li>
              <li>
                <span className="contact-icon">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" /></svg>
                </span>
                <span className="contact-text">
                  <a href={`tel:${FOOTER_CONFIG.phone[0]}`}>{FOOTER_CONFIG.phone[0]}</a>
                </span>
              </li>
              <li>
                <span className="contact-icon">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" /></svg>
                </span>
                <span className="contact-text font-small">
                  <a href={`mailto:${FOOTER_CONFIG.email}`}>{FOOTER_CONFIG.email}</a>
                </span>
              </li>
              <li>
                <span className="contact-icon">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" /></svg>
                </span>
                <span className="contact-text">{FOOTER_CONFIG.workingHours}</span>
              </li>
            </ul>
          </div>

          <div className="footer-col action-col">
            <h3>Get Support</h3>
            <p className="action-desc">Have a research query or need a quick quotation? Connect with us directly on WhatsApp.</p>
            <a
              href={`https://wa.me/${FOOTER_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.863-9.864.001-2.637-1.03-5.116-2.905-6.993-1.876-1.879-4.36-2.915-7.002-2.916-5.445 0-9.87 4.417-9.873 9.861-.001 1.761.464 3.48 1.347 5.011l-.995 3.636 3.738-.981zm11.387-5.464c-.301-.15-1.78-.879-2.056-.979-.275-.1-.475-.15-.675.15-.1.3-.775 1.009-.95 1.21-.175.2-.35.224-.651.075-3.007-1.502-5.053-2.61-7.08-6.125-.175-.3-.175-.488-.025-.638.136-.135.301-.351.451-.527.15-.176.201-.3.301-.5.1-.2.05-.375-.025-.526-.075-.15-.675-1.625-.925-2.225-.244-.588-.493-.508-.675-.517-.175-.008-.375-.01-.575-.01-.2 0-.525.075-.8 1.01-.275.939-.85 2.114-1.075 2.564-.225.45-.45.727-.125 1.05 1.782 1.768 4.263 3.619 7.72 4.414.775.178 1.55.275 2.312.272.781-.003 1.55-.078 2.213-.178.737-.11 1.78-.727 2.03-1.429.25-.7.25-1.3.175-1.428-.075-.125-.275-.2-.575-.35z" />
              </svg>
              WhatsApp Us
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <p>&copy; {new Date().getFullYear()} Smart Research Solution. All rights reserved.</p>
            <div className="footer-bottom-links text-primary">
              <p className="flex items-center gap-2 text-white-300 text-sm">
                Designed with ❤️ by{' '}
                <a
                  href="https://buildnexdev.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-white hover:from-cyan-300 hover:to-blue-400 transition-all duration-300"
                >
                  BuildNexDev
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <a
        href={`https://wa.me/${FOOTER_CONFIG.whatsappNumber}`}
        className="whatsapp-float"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
          <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.55 0 .25 5.3.25 11.81c0 2.08.54 4.11 1.57 5.9L0 24l6.47-1.69a11.76 11.76 0 0 0 5.59 1.42h.01c6.51 0 11.81-5.3 11.81-11.81 0-3.15-1.23-6.1-3.36-8.44ZM12.07 21.7h-.01a9.79 9.79 0 0 1-4.99-1.36l-.36-.21-3.84 1 1.03-3.74-.23-.38a9.8 9.8 0 0 1-1.5-5.2C2.17 6.4 6.58 2 12.06 2c2.61 0 5.05 1.01 6.89 2.85a9.7 9.7 0 0 1 2.86 6.95c0 5.48-4.41 9.9-9.74 9.9Zm5.44-7.42c-.3-.15-1.78-.88-2.06-.97-.27-.1-.47-.15-.67.15-.2.3-.76.97-.93 1.17-.17.2-.34.22-.64.08-.3-.15-1.24-.46-2.37-1.47-.87-.78-1.46-1.75-1.63-2.05-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.27.3-1.03 1.01-1.03 2.46 0 1.45 1.06 2.85 1.2 3.05.15.2 2.08 3.17 5.04 4.44.7.3 1.25.48 1.68.62.7.22 1.34.19 1.84.12.56-.08 1.78-.73 2.03-1.44.25-.7.25-1.3.17-1.44-.08-.14-.27-.22-.57-.37Z" />
        </svg>
      </a>

      {/* Floating Email */}
      <a
        href={`mailto:${FOOTER_CONFIG.email}`}
        className="email-float"
        aria-label="Email us"
        title="Email us"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
          <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
        </svg>
      </a>
    </div>
  )
}

export default App
