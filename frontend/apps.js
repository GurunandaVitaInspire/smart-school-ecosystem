// The one list of apps. Read by the hub page, scripts/build.mjs and scripts/serve.mjs.
// To add a game: put its folder in apps/, then add an entry here. Fields:
//   side     'teacher' | 'student'          card group in the hub
//   title, blurb, tag, color, icon           card text and look (icon: card | bolt | flask | sigma | leaf | globe)
//   dir      built folder to serve locally (omit for external-only apps)
//   build    command run inside apps/<folder> to build it (omit for plain static folders)
//   ownSW    true if the app already ships its own service worker (otherwise build.mjs adds offline support)
//   spa      true if unknown paths should fall back to index.html
//   port     local port, unique per app
//   url      deployed address, used when the hub is not on localhost
export default [
  {
    id: 'report-card', side: 'teacher', title: 'Smart School Tools',
    blurb: 'Upload class marks, generate progress cards and send them to parents on WhatsApp or SMS.',
    tag: 'Report cards', color: '#2f6fed', icon: 'card',
    // Reads the marks sheet in the browser; api/tts.js (Telugu voice) and /labs only work on Vercel.
    dir: 'apps/smart-school', ownSW: true, port: 5176, url: 'https://smart-school-tools.vercel.app/',
  },
  {
    id: 'physics', side: 'student', title: 'Physics Lab 3D',
    blurb: '22 Class X activities: light, electricity, magnetism and reactions in a 3D lab.',
    tag: 'Physics', color: '#ff7a1a', icon: 'bolt',
    dir: 'apps/physics-lab-activities/dist', build: 'npm run build', ownSW: true, port: 5171, url: '',
  },
  {
    id: 'chemistry', side: 'student', title: 'Smart Science Lab',
    blurb: 'Atoms and molecules: 5 games, 100 questions and a 3D element lab.',
    tag: 'Chemistry', color: '#12a39a', icon: 'flask',
    dir: 'apps/smart-science-lab/dist', build: 'npm run build', port: 5172, url: '',
  },
  {
    id: 'maths', side: 'student', title: 'Math Trail',
    blurb: '15 stops of hands-on maths games, basics to Class 10, in English and Telugu.',
    tag: 'Maths', color: '#7c4dff', icon: 'sigma',
    dir: 'apps/maths', port: 5173, url: '',
  },
  {
    id: 'biology', side: 'student', title: 'Bio Explorer',
    blurb: 'Interactive 3D anatomy and the journey of blood, in Telugu and English.',
    tag: 'Biology', color: '#e5484d', icon: 'leaf',
    dir: 'apps/biology/dist', build: 'npm run build', ownSW: true, port: 5174, url: '',
  },
  {
    id: 'maps', side: 'student', title: 'Open Map Lab',
    blurb: 'Geography games: India jigsaw, states, rivers and world maps.',
    tag: 'Geography', color: '#1f9d55', icon: 'globe',
    dir: 'apps/open-map-lab/dist', build: 'npx expo export -p web', port: 5175, url: '', spa: true,
  },
];
