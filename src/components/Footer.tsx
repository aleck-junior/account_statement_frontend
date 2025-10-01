import React from 'react';

export function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-4 mt-8">
      <div className="container mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        &copy; {new Date().getFullYear()}Designed by Applications Support : ZBFH Internal Statement Portal. All rights reserved.
      </div>
    </footer>
  );
}
