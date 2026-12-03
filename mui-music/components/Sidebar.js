'use client';

import { Home, Music2, Disc3, Mic2, Radio } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'song', label: 'Songs', icon: Music2 },
  { id: 'album', label: 'Albums', icon: Disc3 },
  { id: 'artist', label: 'Artists', icon: Mic2 },
];

export default function Sidebar({
  collapsed,
  activeView,
  onSelectNav,
  queueCount,
}) {
  return (
    <aside
      className={`fixed top-14 bottom-0 left-0 z-20 hidden flex-col border-r border-transparent bg-white pt-2 transition-all duration-200 dark:bg-[#0f0f0f] md:flex ${
        collapsed ? 'w-[72px] px-1' : 'w-60 px-3'
      }`}
    >
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              onClick={() => onSelectNav(id)}
              className={`flex items-center rounded-xl transition ${
                collapsed
                  ? 'flex-col justify-center gap-1 py-3.5 text-[10px]'
                  : 'gap-5 px-3 py-2.5 text-sm'
              } ${
                active
                  ? 'bg-[#f2f2f2] font-semibold text-[#0f0f0f] dark:bg-[#272727] dark:text-white'
                  : 'font-normal text-[#0f0f0f] hover:bg-[#f2f2f2] dark:text-[#f1f1f1] dark:hover:bg-[#272727]'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  active ? 'stroke-[2.25]' : 'stroke-[1.75]'
                }`}
              />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <>
          <div className="my-3 border-t border-black/10 dark:border-white/10" />
          <div className="px-3 py-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#606060] dark:text-[#aaaaaa]">
              Playback Mode
            </p>
            <div className="flex items-center gap-3 rounded-xl bg-[#f2f2f2] px-3 py-2.5 text-xs text-[#0f0f0f] dark:bg-[#1f1f1f] dark:text-[#f1f1f1]">
              <Radio className="h-4 w-4 shrink-0 text-[#ff0033]" />
              <div>
                <p className="font-medium">Audio Only</p>
                <p className="text-[11px] text-[#606060] dark:text-[#aaaaaa]">
                  {queueCount > 0 ? `${queueCount} tracks in queue` : 'No video stream'}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}