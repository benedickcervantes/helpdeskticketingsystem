// @ts-nocheck
'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { usePathname } from 'next/navigation';
import { ShellProvider, useShell } from '@/contexts/ShellContext';
import Sidebar from '@/shell/layout/Sidebar';
import Header from '@/shell/layout/Header';
import PopupMenu from '@/shell/layout/PopupMenu';

function AppShellContent({ children }) {
  const { currentUser } = useAuth();
  const { shellStyle } = useTheme();
  const pathname = usePathname();
  const {
    isSidebarOpen,
    closeSidebar,
    isSidebarCollapsed,
    showSidebarToggle,
    isPopupMenuOpen,
    closePopupMenu,
    showPopupToggle,
  } = useShell();

  const isLandingPage = pathname === '/';
  const shouldShowSidebar =
    !!currentUser &&
    !isLandingPage &&
    (pathname === '/admin' || pathname === '/management');

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        closeSidebar();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [closeSidebar]);

  const sidebarMainOffset = shouldShowSidebar
    ? isSidebarCollapsed
      ? 'lg:ml-[4.5rem]'
      : 'lg:ml-72'
    : 'ml-0';

  if (!currentUser || isLandingPage) {
    return (
      <div className="min-h-dvh bg-app-gradient text-app app-shell" style={shellStyle}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-app-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-app-on-primary focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Header />
        <main
          id="main-content"
          className={`overflow-x-clip ${
            isLandingPage ? 'pt-12 sm:pt-14 pb-0' : 'pt-0 lg:pt-14 pb-6'
          }`}
        >
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-app-gradient text-app app-shell" style={shellStyle}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-app-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-app-on-primary focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Header />

      <div className="flex pt-0 lg:pt-14 min-h-[calc(100dvh-3rem)] sm:min-h-[calc(100dvh-3.5rem)]">
        {shouldShowSidebar && (
          <Sidebar
            isMobileOpen={isSidebarOpen}
            onMobileClose={closeSidebar}
          />
        )}

        <main
          id="main-content"
          className={`flex-1 min-w-0 pb-6 overflow-x-clip transition-all duration-300 ease-in-out ${sidebarMainOffset}`}
        >
          {children}
        </main>
      </div>

      {shouldShowSidebar && isSidebarOpen && (
        <div
          className="fixed inset-0 top-12 sm:top-14 z-30 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {showPopupToggle && (
        <PopupMenu isOpen={isPopupMenuOpen} onClose={closePopupMenu} />
      )}
    </div>
  );
}

const AppShell = ({ children }) => {
  return (
    <ShellProvider>
      <AppShellContent>{children}</AppShellContent>
    </ShellProvider>
  );
};

export default AppShell;
