import React from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { Footer } from './components/Footer';
import { SearchCriteria } from './types/transaction';

function App() {
  const handleSearch = (criteria: SearchCriteria) => {
    // The SearchForm now handles everything internally
    // This callback is kept for compatibility but the SearchForm manages its own state
    console.log('Search performed with criteria:', criteria);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-1">
        <div className="space-y-6">
          <SearchForm onSearch={handleSearch} isLoading={false} />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;