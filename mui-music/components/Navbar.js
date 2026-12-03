'use client';

import { Menu, Search, Sun, Moon, X, Play } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export default function Navbar({
  query,
  onQueryChange,
  category,
  onSearch,
  onToggleSidebar,
  onResetHome,
}) {
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim(), category);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-30 flex h-14 items-center justify-between gap-3 bg-white/90 px-4 backdrop-blur-md dark:bg-[#0f0f0f]/90">
      {/* Left: Hamburger + Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#0f0f0f] transition hover:bg-black/10 dark:text-[#f1f1f1] dark:hover:bg-white/10"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          onClick={onResetHome}
          className="flex items-center gap-2 focus:outline-none"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-[#ff0033] to-[#ff2a5f] text-white shadow-sm">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </span>
          <span className="text-[19px] font-bold tracking-tight text-[#0f0f0f] dark:text-white">
            MUI Music
          </span>
        </button>
      </div>

      {/* Center: YouTube Pill Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-1 max-w-[600px] items-center"
      >
        <div className="group flex w-full items-center">
          <div className="relative flex flex-1 items-center rounded-l-full border border-[#cccccc] bg-white pl-4 pr-2 focus-within:border-[#1c62b9] focus-within:shadow-inner dark:border-[#303030] dark:bg-[#121212] dark:focus-within:border-[#3ea6ff]">
            <Search className="mr-2.5 hidden h-4 w-4 text-[#606060] group-focus-within:block dark:text-[#aaaaaa]" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={`Search ${category}s`}
              className="h-10 w-full bg-transparent text-sm text-[#0f0f0f] placeholder-[#717171] focus:outline-none dark:text-[#f1f1f1] dark:placeholder-[#888888]"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#606060] hover:bg-black/10 dark:text-[#aaaaaa] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            aria-label="Search"
            className="flex h-[42px] w-16 items-center justify-center rounded-r-full border border-l-0 border-[#cccccc] bg-[#f8f8f8] text-[#0f0f0f] transition hover:bg-[#f0f0f0] dark:border-[#303030] dark:bg-[#222222] dark:text-[#f1f1f1] dark:hover:bg-[#2c2c2c]"
          >
            <Search className="h-5 w-5 stroke-[1.75]" />
          </button>
        </div>
      </form>

      {/* Right: Theme Switcher */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark or light mode"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#0f0f0f] transition hover:bg-black/10 dark:text-[#f1f1f1] dark:hover:bg-white/10"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>
  );
}