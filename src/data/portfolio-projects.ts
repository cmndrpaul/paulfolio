export type PortfolioProject = {
  id: string
  name: string
  category: string
  description: string
  /** The longer text on the project's own page. */
  details: string
  technologies: readonly string[]
  imageBase: string
  previewWidths?: readonly number[]
  previewFit?: 'center'
  websiteUrl?: string
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: 'linis',
    name: 'Linis',
    technologies: ['Web App', 'Neon'],
    category: 'Booking system',
    description: 'A booking app for home services, where the first cleaner to accept gets the job.',
    details: 'A booking web app that works like a ride-hailing app, but for home services such as room cleaning, repairs, and renovation work. Customers pick a service and a schedule from their own account. Cleaners sign in to a separate account and take bookings on a first come, first served basis.',
    imageBase: '/projects/linis',
  },
  {
    id: 'balikan',
    name: 'Balikan',
    technologies: ['Next.js', 'Supabase', 'Gemini'],
    category: 'Reel library',
    description: 'A reel library that sorts saved reels with AI and finds them by keyword.',
    details: 'Paste a Facebook reel link and AI gives it a title, summary, tags and a category, with search keywords in English and Filipino. Finding it again takes any word you remember, even with a small typo. You can also mark favorites, track what you have watched, and add your own notes.',
    imageBase: '/projects/balikan',
    websiteUrl: 'https://balikan-cmndrpaul.vercel.app/',
  },
  {
    id: 'cmndrpaul-pms',
    name: 'Cmndrpaul PMS',
    technologies: ['TypeScript', 'JavaScript', 'CSS', 'HTML'],
    category: 'Project management',
    description: 'A project management system that keeps tasks and code in one place.',
    details: 'A private workspace that brings website projects, tasks, and code into one dashboard. Projects carry statuses, links, and thumbnails, while tasks and subtasks move through list and Kanban views. It also saves local folder paths and shows GitHub repositories, pull requests, and commits.',
    imageBase: '/projects/cmndr-pms',
    websiteUrl: 'https://cmndrpaul-crm-showcase.vercel.app/',
  },
  {
    id: 'paraiso-pos',
    name: 'Paraiso POS System',
    technologies: ['Laravel', 'MySQL'],
    category: 'Point of sale',
    description: 'A resort POS that handles ticket sales, QR entry, payments, and cashier shifts.',
    details: 'A ticketing and point-of-sale system for a resort. Cashiers sell tickets, take payments with change, and issue receipts with QR tickets, then close their own shifts with expected and counted cash. Managers handle bundle prices, cancellations, and reports from their own dashboard.',
    imageBase: '/projects/paraiso-pos',
  },
  {
    id: 'gym-management',
    name: 'Gym Management System',
    technologies: ['Next.js', 'Firestore'],
    category: 'Fitness',
    description: 'A gym platform for memberships, attendance, and income in one place.',
    details: 'A management system for a fitness gym. Staff keep member records and subscriptions, take walk-in payments, and check people in and out with a QR code. A dashboard adds up attendance and income, and announcements keep members informed.',
    imageBase: '/projects/gym-management',
  },
  {
    id: 'miracles-cafe',
    name: "Miracle's Cafe",
    technologies: ['Astro', 'TypeScript', 'Tailwind CSS'],
    category: 'Cafe Website',
    description: 'A website for a cafe in Naic, Cavite, where guests can browse the menu and find opening hours and directions before visiting.',
    details: 'A website for a cozy coffee shop in San Roque, Naic, Cavite, serving coffee, matcha, Filipino meals, and desserts. Guests can browse the menu, check today\'s opening hours, read what other guests say, and get directions before they visit.',
    imageBase: '/projects/miracles-cafe',
    websiteUrl: 'https://miracle-cafe-cmndrpaul.vercel.app/',
  },
  {
    id: 'smokeless-usage',
    name: 'SmokeLess Usage',
    technologies: ['Dart', 'Flutter', 'SQLite'],
    category: 'Habit tracking',
    description: 'A daily cigarette tracker that helps users record their smoking and see patterns in their routine.',
    details: 'An offline Android app for people who want to smoke less. Each cigarette is logged in a tap, and a taper plan, reminders, health milestones, and daily tips help along the way. Data stays on the phone, with no account needed, in English or Taglish.',
    imageBase: '/projects/smokeless-app',
    websiteUrl: 'https://smokeless-cmndrpaul.pages.dev/',
  },
  {
    id: 'qr-attendance',
    name: 'QR Attendance',
    technologies: ['Dart', 'Flutter', 'SQLite'],
    category: 'Attendance tracking',
    description: 'A QR-based attendance app that lets people check in with a scan and keeps attendance records in one place.',
    details: 'An offline-first Android app for student attendance. Add your roster, share or print each student\'s QR code, then scan to record their time-in, with duplicate check-ins blocked. Attendance can be reviewed by date and exported as a CSV file.',
    imageBase: '/projects/qr-attendance',
    websiteUrl: 'https://qr-attendance-eta-three.vercel.app/',
  },
  {
    id: 'school-management',
    name: 'School Management System',
    technologies: ['Next.js', 'PostgreSQL'],
    category: 'School administration',
    description: 'A school platform for enrollment, attendance, grades, and DepEd forms.',
    details: 'A school management system for a Philippine elementary school, from Kindergarten to Grade 6. It brings student records, enrollment, sections, attendance, grades, and announcements together, with access set by role for staff and parents.',
    imageBase: '/projects/school-management',
  },
  {
    id: 'commonplace',
    name: 'Commonplace',
    technologies: ['TypeScript', 'Next.js', 'Tailwind CSS', 'Supabase'],
    category: 'Community',
    description: 'A community platform for discovering what others are working on, sharing ideas, and building together.',
    details: 'A community library for school, programming, and research projects. Members publish their work with images and files, and others can search by category, then like, bookmark, and comment on what they find. Every contributor has a public profile.',
    imageBase: '/projects/commonplace-image',
    websiteUrl: 'https://commonplace-dun-two.vercel.app/',
  },
  {
    id: 'cvsufound',
    name: 'CvSUFound',
    technologies: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Supabase'],
    category: 'Campus utility',
    description: 'A campus lost-and-found hub where students can report missing belongings and browse items others have found.',
    details: 'A lost-and-found website for the CvSU community. Students and staff post items they lost or found, with an optional photo, and search by category and location. Claim requests go to a claim desk, which reviews them before an item is marked returned.',
    imageBase: '/projects/cvsufound-image',
    previewFit: 'center',
    websiteUrl: 'https://cvsufound.vercel.app/',
  },
  {
    id: 'portal',
    name: 'CvSU Naic Student Portal',
    technologies: ['PHP', 'MySQL'],
    category: 'Education',
    description: 'A redesigned student portal that makes important campus information easier to find and understand.',
    details: 'A redesigned student portal for CvSU Naic with separate dashboards for students, teachers, and administrators. Students see their courses, assignments, and grades, teachers manage classes, and administrators manage users and courses.',
    imageBase: '/projects/portal-image',
    previewWidths: [400, 800],
  },
  {
    id: 'deped-appointment',
    name: 'DepEd Appointment System',
    technologies: ['Laravel', 'MySQL'],
    category: 'Administration',
    description: 'An administrative interface for looking up employee appointments and related salary information.',
    details: 'A system for handling employee appointments in a DepEd office. HR staff record appointments, search plantilla items with their matching salary, and download the related documents. Records can be archived and exported, and access is limited by role.',
    imageBase: '/projects/loginpage-deped',
  },
]
