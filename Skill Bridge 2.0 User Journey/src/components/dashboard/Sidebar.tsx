// import {
//   LayoutDashboard,
//   User,
//   Briefcase,
//   Search,
//   FileText,
//   BookOpen,
//   Target,
//   TrendingUp,
//   Mic,
//   MessageSquare,
//   BarChart3,
//   Bookmark,
//   Settings
// } from 'lucide-react';
// import { cn } from '../ui/utils';

// const navGroups = [
//   {
//     title: 'Career Management',
//     items: [
//       { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
//       { icon: User, label: 'Profile', path: 'profile' },
//       { icon: Briefcase, label: 'Job Matches', path: 'job-matches' },
//       { icon: Search, label: 'Job Search', path: 'job-search' },
//       { icon: FileText, label: 'Applications', path: 'applications' },
//     ],
//   },
//   {
//     title: 'Skill Development',
//     items: [
//       { icon: BookOpen, label: 'Learning Path', path: 'learning-path' },
//       { icon: Target, label: 'Skill Gap', path: 'skill-gap' },
//       { icon: TrendingUp, label: 'Progress', path: 'progress' },
//     ],
//   },
//   {
//     title: 'Interview Prep',
//     items: [
//       { icon: Mic, label: 'Mock Interviews', path: 'mock-interviews' },
//       { icon: MessageSquare, label: 'Interview Q&A', path: 'interview-qa' },
//       { icon: BarChart3, label: 'Performance', path: 'interview-performance' },
//     ],
//   },
//   {
//     title: 'Resources',
//     items: [
//       { icon: Bookmark, label: 'Saved Jobs', path: 'saved-jobs' },
//       { icon: Settings, label: 'Settings', path: 'settings' },
//     ],
//   },
// ];

// interface SidebarProps {
//   currentPage: string;
//   onNavigate: (page: string) => void;
// }

// export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
//   return (
//     <aside className="w-64 border-r bg-white overflow-y-auto">
//       <nav className="p-4 space-y-6">
//         {navGroups.map((group) => (
//           <div key={group.title}>
//             <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-3">
//               {group.title}
//             </h3>
//             <div className="space-y-1">
//               {group.items.map((item) => (
//                 <button
//                   key={item.path}
//                   onClick={() => onNavigate(item.path)}
//                   className={cn(
//                     'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
//                     currentPage === item.path
//                       ? 'bg-blue-50 text-blue-600'
//                       : 'text-gray-700 hover:bg-gray-50'
//                   )}
//                 >
//                   <item.icon className="w-5 h-5" />
//                   <span>{item.label}</span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         ))}
//       </nav>
//     </aside>
//   );
// }

import {
  LayoutDashboard,
  User,
  Briefcase,
  Search,
  FileText,
  BookOpen,
  Target,
  TrendingUp,
  Mic,
  MessageSquare,
  BarChart3,
  Bookmark,
  Settings
} from 'lucide-react';
import { cn } from '../ui/utils';

const navGroups = [
  {
    title: 'Profile',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
      { icon: User, label: 'Profile', path: 'profile' },
    ],
  },
  {
    title: 'Career Management',
    items: [
      
      { icon: Briefcase, label: 'Job Matches', path: 'job-matches' },
      { icon: Search, label: 'Job Search', path: 'job-search' },
      { icon: FileText, label: 'Applications', path: 'applications' },
    ],
  },
  {
    title: 'Skill Development',
    items: [
      { icon: BookOpen, label: 'Learning Path', path: 'learning-path' },
      { icon: Target, label: 'Skill Gap', path: 'skill-gap' },
      { icon: TrendingUp, label: 'Progress', path: 'progress' },
    ],
  },
  {
    title: 'Interview Prep',
    items: [
      { icon: Mic, label: 'Mock Interviews', path: 'mock-interviews' },
      { icon: MessageSquare, label: 'Interview Q&A', path: 'interview-qa' },
      { icon: BarChart3, label: 'Performance', path: 'interview-performance' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { icon: Bookmark, label: 'Saved Jobs', path: 'saved-jobs' },
      { icon: Settings, label: 'Settings', path: 'settings' },
    ],
  },
];

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-64 border-r bg-white overflow-y-auto">
      <nav className="p-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-3">
              {group.title}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => (
                <button
                  key={item.path}
                  onClick={() => onNavigate(item.path)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                    currentPage === item.path
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}