// ============================================================================
// CENTRAL CONTENT FILE — edit this file to personalise the portfolio.
// ----------------------------------------------------------------------------
// • Anything inside [square brackets] is placeholder copy. Replace it with
//   verified information before publishing.
// • Entries flagged `isSample: true` (publications) are clearly-labelled layout
//   placeholders — they are NOT real publications.
// • Platform links are only rendered when a non-empty `url` is provided.
// ============================================================================

import profileImage from '../assets/images/profile-placeholder.svg'
import aboutImage from '../assets/images/about-academic-visual.svg'
import eventLectureImage from '../assets/images/event-lecture.svg'
import eventColloquiumImage from '../assets/images/event-colloquium.svg'

export const lecturerData = {
  site: {
    initials: 'FN',
    name: 'Full Name',
    academicTitle: 'Lecturer | Researcher | Academic Professional',
    department: 'Department of [Your Discipline]',
    university: '[University Name]',
    location: '[City, Country]',
    email: 'full.name@university.example',
    phone: '+000 000 000 000',
    address: '[Building Name], [Street Address], [City, Postal Code], [Country]',
    cvFile: '/documents/full-name-academic-cv.pdf',
    cvFileName: 'Full-Name-Academic-CV.pdf',
    profileImage,
    profileImageAlt: 'Editorial placeholder portrait for Full Name',
    profileImageIsPlaceholder: true,
    aboutImage,
    aboutImageAlt:
      'Editorial illustration of an academic workspace with stacked books, an open notebook, and an arched window',
  },

  // Primary navigation (sections are listed in page order for scroll-spy)
  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'teaching', label: 'Teaching' },
    { id: 'research', label: 'Research' },
    { id: 'publications', label: 'Publications' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'contact', label: 'Contact' },
  ],

  // Full sitemap used in the footer
  footerLinks: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'teaching', label: 'Teaching' },
    { id: 'research', label: 'Research' },
    { id: 'publications', label: 'Publications' },
    { id: 'experience', label: 'Experience' },
    { id: 'qualifications', label: 'Qualifications' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'conferences', label: 'Conferences & Activities' },
    { id: 'profiles', label: 'Academic Profiles' },
    { id: 'contact', label: 'Contact' },
  ],

  hero: {
    eyebrow: 'Academic Portfolio',
    intro:
      'I am a lecturer and researcher working at the intersection of [your primary field] and [your specialisation]. My teaching and scholarship focus on [research theme], with a commitment to rigorous inquiry, thoughtful mentorship, and research that contributes beyond the classroom.',
    primaryCta: 'View My Profile',
    secondaryCta: 'Download Academic CV',
    tertiaryCta: 'Contact Me',
    portraitBadge: 'Lecturer & Researcher',
    portraitPlaceholderLabel: 'Portrait placeholder',
    focusCard: {
      label: 'Research Focus',
      value: '[Primary Research Area]',
    },
    pillars: [
      {
        icon: 'BookOpen',
        title: 'Teaching & Mentorship',
        text: 'Research-led courses and attentive supervision for emerging scholars.',
      },
      {
        icon: 'Microscope',
        title: 'Research & Publication',
        text: 'Rigorous inquiry aimed at academic and public contribution.',
      },
      {
        icon: 'Landmark',
        title: 'Academic Service',
        text: 'Meaningful contributions to departments, journals, and learned societies.',
      },
    ],
  },

  about: {
    eyebrow: 'About Me',
    title: 'A scholar committed to teaching, research, and academic service.',
    paragraphs: [
      'I am a [Academic Title] in the [Department Name] at [University Name]. My academic work sits at the intersection of [Primary Field] and [Secondary Field], with a particular interest in [Specific Research Interest]. I teach [Course or Subject Area] and work closely with students at [Undergraduate / Postgraduate] level.',
      "My academic journey began with a [Bachelor's Degree] in [Field] from [Institution], followed by a [Master's Degree] and a [Doctoral Degree] in [Field] at [Institution]. These chapters shaped my commitment to [Teaching Philosophy or Academic Value] and to research that addresses [Research Problem or Question].",
      'At [University Name], I contribute to [Departmental Activity or Programme], supervise [Type of Student Work], and collaborate with colleagues on [Project or Initiative]. I welcome conversations with students, researchers, and institutions around [Collaboration Interest].',
    ],
    philosophy: {
      label: 'Academic Philosophy',
      text: '[Add a short statement of your academic philosophy — how you approach teaching, research, and mentorship.]',
    },
    info: [
      { label: 'Current Position', value: 'Lecturer', icon: 'Briefcase' },
      { label: 'Institution', value: '[University Name]', icon: 'Landmark' },
      { label: 'Department', value: '[Department Name]', icon: 'Building2' },
      { label: 'Years of Experience', value: '[X]+ years', icon: 'CalendarDays' },
      { label: 'Research Specialisation', value: '[Primary Research Area]', icon: 'Microscope' },
    ],
    expertiseLabel: 'Areas of Expertise',
    expertise: [
      '[Expertise Area 01]',
      '[Expertise Area 02]',
      '[Expertise Area 03]',
      '[Expertise Area 04]',
    ],
    imageBadge: 'Academia',
    quickLinks: [
      { label: 'Explore teaching', href: '#teaching' },
      { label: 'View academic experience', href: '#experience' },
    ],
  },

  teaching: {
    eyebrow: 'Teaching & Expertise',
    title: 'Teaching that connects rigorous theory with purposeful practice.',
    description:
      'My teaching spans [Subject Area] and [Specialisation], combining disciplinary foundations with research-informed practice, attentive mentorship, and project supervision.',
    coursesLabel: 'Courses Taught',
    courses: [
      {
        code: '[CRS 101]',
        title: '[Foundational Course Title]',
        level: 'Undergraduate',
        summary: '[Outline the central themes, learning outcomes, and teaching approach of this course.]',
        icon: 'BookOpen',
      },
      {
        code: '[CRS 205]',
        title: '[Core Course Title]',
        level: 'Undergraduate',
        summary: '[Outline the central themes, learning outcomes, and teaching approach of this course.]',
        icon: 'Library',
      },
      {
        code: '[CRS 310]',
        title: '[Advanced Course Title]',
        level: 'Undergraduate',
        summary: '[Outline the central themes, learning outcomes, and teaching approach of this course.]',
        icon: 'PenLine',
      },
      {
        code: '[CRS 401]',
        title: '[Specialised Course Title]',
        level: 'Postgraduate',
        summary: '[Outline the central themes, learning outcomes, and teaching approach of this course.]',
        icon: 'Globe2',
      },
      {
        code: '[CRS 512]',
        title: '[Seminar Course Title]',
        level: 'Postgraduate',
        summary: '[Outline the central themes, learning outcomes, and teaching approach of this course.]',
        icon: 'MessagesSquare',
      },
      {
        code: '[CRS 620]',
        title: '[Research Methods Course Title]',
        level: 'Postgraduate',
        summary: '[Outline the central themes, learning outcomes, and teaching approach of this course.]',
        icon: 'FlaskConical',
      },
    ],
    approach: [
      {
        title: 'Teaching Methodology',
        icon: 'Lightbulb',
        description: 'How I design learning experiences.',
        points: [
          'Seminar-led discussions that connect theory with current debates',
          'Applied assignments and scaffolded, timely feedback',
          'Research-informed reading and case-based learning',
        ],
      },
      {
        title: 'Mentorship & Supervision',
        icon: 'Users',
        description: 'How I support students beyond the lecture hall.',
        points: [
          'Undergraduate and postgraduate project supervision',
          'Dissertation and research-proposal guidance',
          'Regular office hours and career mentoring',
        ],
      },
    ],
  },

  research: {
    eyebrow: 'Research',
    title: 'Research interests & current inquiry',
    description:
      'My research examines [broad field] through [methodological or thematic lens], with attention to [practical or theoretical significance].',
    areasLabel: 'Primary Research Areas',
    areas: [
      {
        title: '[Research Area 01]',
        description: '[Briefly describe one of your primary research areas and the questions that guide it.]',
        icon: 'Sparkles',
      },
      {
        title: '[Research Area 02]',
        description: '[Briefly describe one of your primary research areas and the questions that guide it.]',
        icon: 'Compass',
      },
      {
        title: '[Research Area 03]',
        description: '[Briefly describe one of your primary research areas and the questions that guide it.]',
        icon: 'Target',
      },
      {
        title: '[Research Area 04]',
        description: '[Briefly describe one of your primary research areas and the questions that guide it.]',
        icon: 'Shapes',
      },
    ],
    projectsLabel: 'Current Research Projects',
    projects: [
      {
        title: '[Current Research Project Title]',
        status: 'In progress',
        period: '[Start Year] – Present',
        description: '[Summarise the research question, approach, and intended contribution of this project.]',
      },
      {
        title: '[Second Research Project Title]',
        status: 'Ongoing',
        period: '[Start Year] – Present',
        description: '[Summarise the research question, approach, and intended contribution of this project.]',
      },
      {
        title: '[Planned or Emerging Project Title]',
        status: 'Planned',
        period: '[Start Year]',
        description: '[Outline the early idea, partnership, or funding application connected to this project.]',
      },
    ],
    objectivesLabel: 'Research Objectives',
    objectives: [
      '[Research objective 01]',
      '[Research objective 02]',
      '[Research objective 03]',
    ],
    collaboration: {
      title: 'Collaboration Interests',
      text: '[Describe the disciplines, institutions, or project types you would like to collaborate on.]',
      cta: 'Discuss a collaboration',
    },
  },

  publicationCategories: [
    'All',
    'Journal Articles',
    'Conference Papers',
    'Books and Book Chapters',
    'Research Reports',
  ],

  publicationsSection: {
    eyebrow: 'Publications',
    title: 'Selected publications & scholarly work',
    description:
      'Journal articles, conference papers, book chapters, and research reports. Search by title, author, venue, or keyword, filter by category, and sort by publication year.',
    sampleNotice:
      'Template preview: entries marked “Sample placeholder” illustrate the publication layout and search tools. They are not real publications — replace them with your own verified works in src/data/lecturerData.js.',
    emptyTitle: 'No publications found',
    emptyText: 'Try a different keyword, choose another category, or reset the search and filters.',
    noItemsTitle: 'Publications will be listed here',
    noItemsText: 'Add your journal articles, conference papers, book chapters, and reports to the publications list in the data file.',
  },

  publications: [
    {
      id: 'sample-journal-2025',
      category: 'Journal Articles',
      title: '[Sample Journal Article Title — Replace With Your Publication]',
      authors: '[Author One], [Co-author Two]',
      year: 2025,
      venue: '[Journal Name], Vol. XX, Issue X, pp. XX–XX',
      doi: '',
      url: '',
      pdf: '',
      abstract:
        'Sample placeholder abstract. Replace this text with the abstract or a concise summary of your published article.',
      keywords: ['sample', 'journal article', 'placeholder'],
      isSample: true,
    },
    {
      id: 'sample-conference-2024',
      category: 'Conference Papers',
      title: '[Sample Conference Paper Title — Replace With Your Paper]',
      authors: '[Author One], [Co-author Two], [Co-author Three]',
      year: 2024,
      venue: '[Proceedings of the Conference Name], pp. XX–XX',
      doi: '',
      url: '',
      pdf: '',
      abstract:
        'Sample placeholder abstract. Replace this text with a short description of the paper, its method, and its contribution.',
      keywords: ['sample', 'conference paper', 'placeholder'],
      isSample: true,
    },
    {
      id: 'sample-chapter-2024',
      category: 'Books and Book Chapters',
      title: '[Sample Book Chapter Title — Replace With Your Chapter]',
      authors: '[Author One], [Co-author Two]',
      year: 2024,
      venue: '[Edited Volume Title], [Publisher], pp. XX–XX',
      doi: '',
      url: '',
      pdf: '',
      abstract:
        'Sample placeholder description. Replace this text with a brief overview of the chapter and the volume it appears in.',
      keywords: ['sample', 'book chapter', 'placeholder'],
      isSample: true,
    },
    {
      id: 'sample-journal-2023',
      category: 'Journal Articles',
      title: '[Sample Journal Article Title — Replace With Your Publication]',
      authors: '[Author One], [Co-author Two]',
      year: 2023,
      venue: '[Journal Name], Vol. XX, Issue X, pp. XX–XX',
      doi: '',
      url: '',
      pdf: '',
      abstract:
        'Sample placeholder abstract. Replace this text with the abstract or a concise summary of your published article.',
      keywords: ['sample', 'journal article', 'placeholder'],
      isSample: true,
    },
    {
      id: 'sample-report-2023',
      category: 'Research Reports',
      title: '[Sample Research Report Title — Replace With Your Report]',
      authors: '[Author One], [Co-author Two]',
      year: 2023,
      venue: '[Commissioning Body or Institution], Report No. XX',
      doi: '',
      url: '',
      pdf: '',
      abstract:
        'Sample placeholder summary. Replace this text with the purpose, scope, and key findings of the report.',
      keywords: ['sample', 'research report', 'placeholder'],
      isSample: true,
    },
    {
      id: 'sample-conference-2022',
      category: 'Conference Papers',
      title: '[Sample Conference Paper Title — Replace With Your Paper]',
      authors: '[Author One], [Co-author Two]',
      year: 2022,
      venue: '[Proceedings of the Conference Name], pp. XX–XX',
      doi: '',
      url: '',
      pdf: '',
      abstract:
        'Sample placeholder abstract. Replace this text with a short description of the paper, its method, and its contribution.',
      keywords: ['sample', 'conference paper', 'placeholder'],
      isSample: true,
    },
  ],

  experience: {
    eyebrow: 'Academic Experience',
    title: 'Appointments, affiliations & academic service',
    description:
      'A chronological overview of academic roles, research positions, and administrative contributions.',
    items: [
      {
        role: '[Current Academic Position]',
        institution: '[University Name]',
        location: '[City, Country]',
        start: '[Start Year]',
        end: 'Present',
        type: 'Academic Appointment',
        description: '[Summarise your current teaching, research, and service responsibilities.]',
        highlights: [
          '[Key responsibility or achievement 01]',
          '[Key responsibility or achievement 02]',
          '[Key responsibility or achievement 03]',
        ],
      },
      {
        role: '[Previous Teaching Position]',
        institution: '[Previous Institution]',
        location: '[City, Country]',
        start: '[Start Year]',
        end: '[End Year]',
        type: 'Teaching Position',
        description: '[Summarise the courses taught, student cohorts, and departmental contributions.]',
        highlights: [
          '[Key responsibility or achievement 01]',
          '[Key responsibility or achievement 02]',
        ],
      },
      {
        role: '[Research Position or Postdoctoral Role]',
        institution: '[Research Institution]',
        location: '[City, Country]',
        start: '[Start Year]',
        end: '[End Year]',
        type: 'Research Position',
        description: '[Summarise the research programme, methods, and outputs of this role.]',
        highlights: [
          '[Key responsibility or achievement 01]',
          '[Key responsibility or achievement 02]',
        ],
      },
      {
        role: '[Administrative or Coordination Role]',
        institution: '[University or Organisation]',
        location: '[City, Country]',
        start: '[Start Year]',
        end: '[End Year]',
        type: 'Administrative Responsibility',
        description: '[Describe the committee, programme, or initiative you supported.]',
        highlights: [
          '[Key responsibility or achievement 01]',
          '[Key responsibility or achievement 02]',
        ],
      },
    ],
  },

  qualifications: {
    eyebrow: 'Qualifications & Certifications',
    title: 'Education, certifications & professional training',
    description:
      'A record of academic qualifications, professional certifications, and continuing professional development.',
    educationLabel: 'Education',
    certificationsLabel: 'Professional Certifications',
    trainingLabel: 'Training & Workshops',
    education: [
      {
        degree: 'Doctor of Philosophy (PhD)',
        field: '[Field of Study]',
        institution: '[University Name]',
        location: '[City, Country]',
        year: '[Year]',
        details: '[Thesis title, research focus, or academic honours.]',
        icon: 'GraduationCap',
      },
      {
        degree: "Master's Degree",
        field: '[Field of Study]',
        institution: '[University Name]',
        location: '[City, Country]',
        year: '[Year]',
        details: '[Dissertation title, specialisation, or distinction.]',
        icon: 'BookMarked',
      },
      {
        degree: "Bachelor's Degree",
        field: '[Field of Study]',
        institution: '[University Name]',
        location: '[City, Country]',
        year: '[Year]',
        details: '[Major subjects, thesis, or academic honours.]',
        icon: 'ScrollText',
      },
    ],
    certifications: [
      {
        name: '[Professional Certification or Fellowship]',
        issuer: '[Issuing Organisation]',
        year: '[Year]',
        details: '[Credential ID or brief note.]',
      },
      {
        name: '[Teaching or Research Certification]',
        issuer: '[Issuing Organisation]',
        year: '[Year]',
        details: '[Credential ID or brief note.]',
      },
    ],
    training: [
      {
        name: '[Workshop or Training Programme]',
        provider: '[Provider or Institution]',
        year: '[Year]',
      },
      {
        name: '[Research Methods or Professional Development Course]',
        provider: '[Provider or Institution]',
        year: '[Year]',
      },
      {
        name: '[Academic Leadership or Pedagogy Training]',
        provider: '[Provider or Institution]',
        year: '[Year]',
      },
    ],
  },

  achievements: {
    eyebrow: 'Achievements & Awards',
    title: 'Recognition, grants & academic leadership',
    description:
      'Selected awards, scholarships, grants, and contributions that reflect a commitment to academic excellence and service.',
    items: [
      {
        category: 'Academic Award',
        title: '[Academic Award or Honour]',
        organisation: '[Awarding Institution or Body]',
        year: '[Year]',
        description: '[Briefly describe the award and why it was conferred.]',
        icon: 'Trophy',
      },
      {
        category: 'Scholarship',
        title: '[Scholarship or Fellowship]',
        organisation: '[Awarding Institution or Funder]',
        year: '[Year]',
        description: '[Briefly describe the scholarship and the study or research it supported.]',
        icon: 'Medal',
      },
      {
        category: 'Research Grant',
        title: '[Research Grant Title]',
        organisation: '[Funder or Institution]',
        year: '[Year]',
        description: '[Summarise the project focus, your role, and the funding awarded if appropriate.]',
        icon: 'FlaskConical',
      },
      {
        category: 'Professional Recognition',
        title: '[Professional Recognition or Prize]',
        organisation: '[Awarding Body]',
        year: '[Year]',
        description: '[Briefly describe the recognition and its significance.]',
        icon: 'Star',
      },
      {
        category: 'Academic Leadership',
        title: '[Academic Leadership Role]',
        organisation: '[Department, Committee, or Society]',
        year: '[Year]',
        description: '[Describe the initiative led, the team involved, and the outcome.]',
        icon: 'Users',
      },
      {
        category: 'Notable Contribution',
        title: '[Notable Contribution or Invited Role]',
        organisation: '[Institution or Organisation]',
        year: '[Year]',
        description: '[Briefly describe the contribution and the community it served.]',
        icon: 'Lightbulb',
      },
    ],
  },

  conferences: {
    eyebrow: 'Conferences & Activities',
    title: 'Conferences, seminars & professional activities',
    description:
      'A record of academic events, invited talks, workshops, and professional memberships.',
    events: [
      {
        type: 'Conference',
        title: '[Conference Paper or Presentation Title]',
        event: '[Conference Name]',
        role: 'Presenter',
        location: '[City, Country]',
        date: '[Month Year]',
        description: '[One sentence about the paper, panel, or session.]',
        image: eventLectureImage,
        imageAlt: 'Editable placeholder illustration of a lecture theatre',
      },
      {
        type: 'Guest Lecture',
        title: '[Guest Lecture or Seminar Title]',
        event: '[Host Department or Institution]',
        role: 'Invited Speaker',
        location: '[City, Country]',
        date: '[Month Year]',
        description: '[One sentence about the lecture and its audience.]',
        image: eventColloquiumImage,
        imageAlt: 'Editable placeholder illustration of an academic discussion around a table',
      },
      {
        type: 'Workshop',
        title: '[Workshop or Seminar Title]',
        event: '[Event or Organising Body]',
        role: 'Facilitator / Participant',
        location: '[City, Country]',
        date: '[Month Year]',
        description: '[One sentence about the workshop topic and your contribution.]',
        image: '',
        imageAlt: '',
        icon: 'Presentation',
      },
    ],
    membershipsLabel: 'Professional Memberships',
    memberships: [
      {
        name: '[Professional Association or Learned Society]',
        role: '[Member / Committee Role]',
        since: '[Year]',
      },
      {
        name: '[Research Network or Editorial Board]',
        role: '[Member / Reviewer Role]',
        since: '[Year]',
      },
      {
        name: '[Teaching or Subject Association]',
        role: '[Member / Office Held]',
        since: '[Year]',
      },
    ],
  },

  academicProfiles: {
    eyebrow: 'Professional Profiles',
    title: 'Academic profiles & professional networks',
    description:
      'Verified profiles on scholarly and professional platforms. Only active links are displayed.',
    emptyTitle: 'Profile links coming soon',
    emptyText:
      'Verified academic and professional profile links will be listed here once they are available.',
    items: [
      // Paste your full profile URLs between the quotes to activate each platform.
      // Example: url: 'https://orcid.org/0000-0000-0000-0000'
      { id: 'googleScholar', name: 'Google Scholar', url: '', description: 'Citations, h-index, and full publication list' },
      { id: 'orcid', name: 'ORCID', url: '', description: 'Verified researcher identifier and works' },
      { id: 'researchGate', name: 'ResearchGate', url: '', description: 'Publications, projects, and scholarly network' },
      { id: 'linkedin', name: 'LinkedIn', url: '', description: 'Professional background and academic network' },
      { id: 'academia', name: 'Academia.edu', url: '', description: 'Papers, talks, and research interests' },
      { id: 'institution', name: 'Institutional Profile', url: '', description: 'Official faculty or staff profile' },
    ],
  },

  contact: {
    eyebrow: 'Contact',
    title: 'Let’s start a conversation.',
    description:
      'I welcome enquiries from students, researchers, institutions, and potential collaborators. Whether you have a question about supervision, a research idea, or an invitation to speak, feel free to get in touch.',
    formTitle: 'Send a message',
    formNote: 'Fields marked with an asterisk (*) are required.',
  },

  footer: {
    tagline: 'Lecturer, researcher, and academic professional committed to inquiry, teaching, and service.',
  },
}

export default lecturerData
