import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { ThemeProvider } from '@/context/ThemeContext';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-spotify',
  display: 'swap',
});

export const metadata = {
  title: 'MUI Music',
  description: 'Audio-only music player powered by Next.js and YouTube API',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={plusJakartaSans.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-white font-sans text-[#0f0f0f] antialiased transition-colors dark:bg-[#0f0f0f] dark:text-[#f1f1f1]">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}