import BookingPage from '@/features/booking/BookingPage';
import { en } from '@/i18n/en';

const App = () => (
  <div className="mx-auto max-w-3xl px-4 py-6">
    <header>
      <h1 className="text-2xl font-bold">{en.appTitle}</h1>
      <p className="mt-1 text-stone-600">{en.appSubtitle}</p>
    </header>
    <main className="mt-6">
      <BookingPage />
    </main>
  </div>
);

export default App;
