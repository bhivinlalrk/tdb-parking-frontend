import { useEffect } from 'react';
import LanguageSwitch from '@/app/LanguageSwitch';
import NavLink from '@/app/NavLink';
import TempleBanner from '@/app/TempleBanner';
import BookingPage from '@/features/booking/BookingPage';
import BookingAnnouncer from '@/features/booking/components/BookingAnnouncer';
import MyBookingsPage from '@/features/booking/MyBookingsPage';
import { useBookingAttempt } from '@/features/booking/useBookingAttempt';
import { useText } from '@/i18n/language';
import { useSearchParams } from '@/lib/useSearchParams';

const VIEW_PARAM = 'view';
const MY_BOOKINGS = 'bookings';

const App = () => {
  const text = useText();
  const { params, setParams } = useSearchParams();
  const isMyBookings = params.get(VIEW_PARAM) === MY_BOOKINGS;
  // Kept here, so a booking being sent isn't lost when the pilgrim opens the other page.
  const bookingAttempt = useBookingAttempt();
  const pageTitle = `${isMyBookings ? text.navMyBookings : text.navBook} – ${text.appTitle}`;

  useEffect(() => { document.title = pageTitle; }, [pageTitle]);

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden bg-linear-to-r from-orange-950 via-orange-900 to-orange-800 text-white">
        <TempleBanner />
        <div className="relative mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-5 px-4 pt-8 pb-40 sm:pt-10 sm:pb-44">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{text.appTitle}</h1>
            <p className="mt-2 text-orange-100 sm:text-lg">{text.appSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <nav aria-label={text.navLabel} className="flex flex-wrap gap-2">
              <NavLink
                href="/"
                isCurrent={!isMyBookings}
                onNavigate={() => setParams({ [VIEW_PARAM]: null }, 'push')}
              >
                {text.navBook}
              </NavLink>
              <NavLink
                href={`/?${VIEW_PARAM}=${MY_BOOKINGS}`}
                isCurrent={isMyBookings}
                onNavigate={() => setParams({ [VIEW_PARAM]: MY_BOOKINGS }, 'push')}
              >
                {text.navMyBookings}
              </NavLink>
            </nav>
            <LanguageSwitch />
          </div>
        </div>
      </header>
      <BookingAnnouncer bookingAttempt={bookingAttempt} />
      {/* Pulled up so that the first card overlaps the header. */}
      <main className="relative mx-auto -mt-10 max-w-5xl px-4 pb-12">
        {isMyBookings ? <MyBookingsPage /> : <BookingPage bookingAttempt={bookingAttempt} />}
      </main>
    </div>
  );
};

export default App;
