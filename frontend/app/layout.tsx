import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { HealthStatus } from '@/components/HealthCheck';
import { Terminal, MessageSquare, UploadCloud } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Code Assistant',
  description: 'Intelligent code assistant for development workflows',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ErrorBoundary>
          <div className="h-screen w-full bg-white dark:bg-black text-gray-900 dark:text-gray-100 flex flex-col overflow-hidden transition-colors duration-200">
            {/* Global Navigation */}
            <nav className="flex-shrink-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-gray-200 dark:border-zinc-800 shadow-sm h-16">
              <div className="w-full px-4 sm:px-6 lg:px-8 h-full">
                <div className="flex justify-between items-center h-full">
                  {/* Brand / Logo */}
                  <div className="flex items-center gap-2.5">
                    <div className="bg-gradient-to-br from-orange-500 to-red-500 p-1.5 rounded-lg shadow-sm">
                      <Terminal className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 hidden sm:block">
                      AI Code Assistant
                    </h1>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:hidden">
                      AI Assistant
                    </h1>
                  </div>

                  {/* Links */}
                  <div className="flex items-center gap-1 sm:gap-4">
                    <a
                      href="/chat"
                      className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span className="hidden sm:inline">Chat</span>
                    </a>
                    <a
                      href="/upload"
                      className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span className="hidden sm:inline">Upload</span>
                    </a>
                  </div>
                </div>
              </div>
            </nav>

            {/* Full-Page Main Content */}
            <main className="flex-1 w-full h-[calc(100vh-4rem)] flex flex-col relative">
              {children}
            </main>

            {/* Global Health Status Badge */}
            <HealthStatus />
          </div>
        </ErrorBoundary>
      </body>
    </html>
  );
}