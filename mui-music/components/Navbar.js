'use client';

import { useState } from 'react';
import { Search, Sun, Moon, Music2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const CATEGORIES = [
  { id: 'song', label: 'Songs' },
  { id: 'album', label: 'Albums' },
  { id: 'artist', label: 'Artists' },
];

export default function Navbar({ category, onCategoryChange, onSearch }) {
  const [input, setInput] = useState('');
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input.trim(), category);
    }
  };

  const handleTabClick = (newCategory) => {
    onCategoryChange(newCategory);
    if (input.trim()) {
      onSearch(input.trim(), newCategory);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white">
            <Music2 className="h-5 w-5" />
          </span>
          <span>MUI Music</span>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSubmit} className="flex flex-1 max-w-xl items-center">
          <div className="relative flex w-full items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Search ${category}s...`}
              className="w-full rounded-l-full border border-zinc-300 bg-zinc-100 py-2 pl-4 pr-3 text-sm text-zinc-900 placeholder-zinc-500 focus:border-red-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:bg-zinc-800"
            />
            <button
              type="submit"
              aria-label="Search"
              className="rounded-r-full border border-l-0 border-zinc-300 bg-zinc-200 px-5 py-2 text-zinc-700 hover:bg-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="rounded-full border border-zinc-300 p-2 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="mx-auto flex max-w-6xl gap-2 px-4 pb-3">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleTabClick(cat.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}