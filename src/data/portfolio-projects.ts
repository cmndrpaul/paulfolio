export type PortfolioProject = {
  id: string
  name: string
  category: string
  description: string
  technologies: readonly string[]
  imageBase: string
  previewWidths?: readonly number[]
  previewFit?: 'center'
  websiteUrl?: string
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: 'balikan',
    name: 'Balikan',
    technologies: ['Next.js', 'Supabase', 'Gemini'],
    category: 'Reel library',
    description: 'A reel library that sorts saved reels with AI and finds them by keyword.',
    imageBase: '/projects/balikan',
    websiteUrl: 'https://balikan-cmndrpaul.vercel.app/',
  },
  {
    id: 'cmndr-pms',
    name: 'Cmndrpaul PMS',
    technologies: ['TypeScript', 'JavaScript', 'CSS', 'HTML'],
    category: 'Project management',
    description: 'A project management system that keeps tasks and code in one place.',
    imageBase: '/projects/cmndr-pms',
    websiteUrl: 'https://cmndrpaul-crm-showcase.vercel.app/',
  },
  {
    id: 'paraiso-pos',
    name: 'Paraiso POS System',
    technologies: ['Laravel', 'MySQL'],
    category: 'Point of sale',
    description: 'A resort POS that handles ticket sales, QR entry, payments, and cashier shifts.',
    imageBase: '/projects/paraiso-pos',
  },
  {
    id: 'gym-management',
    name: 'Gym Management System',
    technologies: ['Next.js', 'Firestore'],
    category: 'Fitness',
    description: 'A gym platform for memberships, attendance, and income in one place.',
    imageBase: '/projects/gym-management',
  },
  {
    id: 'miracles-cafe',
    name: "Miracle's Cafe",
    technologies: ['Astro', 'TypeScript', 'Tailwind CSS'],
    category: 'Cafe Website',
    description: 'A website for a cafe in Naic, Cavite, where guests can browse the menu and find opening hours and directions before visiting.',
    imageBase: '/projects/miracles-cafe',
    websiteUrl: 'https://miracle-cafe-cmndrpaul.vercel.app/',
  },
  {
    id: 'smokeless-usage',
    name: 'SmokeLess Usage',
    technologies: ['Dart', 'Flutter', 'SQLite'],
    category: 'Habit tracking',
    description: 'A daily cigarette tracker that helps users record their smoking and see patterns in their routine.',
    imageBase: '/projects/smokeless-app',
    websiteUrl: 'https://smokeless-cmndrpaul.pages.dev/',
  },
  {
    id: 'qr-attendance',
    name: 'QR Attendance',
    technologies: ['Dart', 'Flutter', 'SQLite'],
    category: 'Attendance tracking',
    description: 'A QR-based attendance app that lets people check in with a scan and keeps attendance records in one place.',
    imageBase: '/projects/qr-attendance',
    websiteUrl: 'https://qr-attendance-eta-three.vercel.app/',
  },
  {
    id: 'commonplace',
    name: 'Commonplace',
    technologies: ['TypeScript', 'Next.js', 'Tailwind CSS', 'Supabase'],
    category: 'Community',
    description: 'A community platform for discovering what others are working on, sharing ideas, and building together.',
    imageBase: '/projects/commonplace-image',
    websiteUrl: 'https://commonplace-dun-two.vercel.app/',
  },
  {
    id: 'school-management',
    name: 'School Management System',
    technologies: ['Next.js', 'PostgreSQL'],
    category: 'School administration',
    description: 'A school platform for enrollment, attendance, grades, and DepEd forms.',
    imageBase: '/projects/school-management',
  },
  {
    id: 'cvsufound',
    name: 'CvSUFound',
    technologies: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Supabase'],
    category: 'Campus utility',
    description: 'A campus lost-and-found hub where students can report missing belongings and browse items others have found.',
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
    imageBase: '/projects/portal-image',
    previewWidths: [400, 800],
  },
  {
    id: 'deped-appointment',
    name: 'DepEd Appointment System',
    technologies: ['Laravel', 'MySQL'],
    category: 'Administration',
    description: 'An administrative interface for looking up employee appointments and related salary information.',
    imageBase: '/projects/loginpage-deped',
  },
]
