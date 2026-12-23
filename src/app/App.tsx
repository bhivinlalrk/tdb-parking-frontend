import BookingPage from '@/features/booking/BookingPage';
import { en } from '@/i18n/en';

const App = () => (
  <div className="min-h-screen">
    <header className="bg-linear-to-r from-orange-950 via-orange-900 to-orange-800 text-white">
      <div className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:pt-10 sm:pb-20">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{en.appTitle}</h1>
        <p className="mt-2 text-orange-100 sm:text-lg">{en.appSubtitle}</p>
      </div>
    </header>
    {/* Pulled up so that the first card overlaps the header. */}
    <main className="mx-auto -mt-10 max-w-5xl px-4 pb-12">
      <BookingPage />
    </main>
  </div>
);

export default App;
