import NavLink from '@/app/NavLink';
import BookingPage from '@/features/booking/BookingPage';
import MyBookingsPage from '@/features/booking/MyBookingsPage';
import { useBookingAttempt } from '@/features/booking/useBookingAttempt';
import { en } from '@/i18n/en';
import { useSearchParams } from '@/lib/useSearchParams';

const VIEW_PARAM = 'view';
const MY_BOOKINGS = 'bookings';

const App = () => {
  const { params, setParams } = useSearchParams();
  const isMyBookings = params.get(VIEW_PARAM) === MY_BOOKINGS;
  // Kept here, so a booking being sent isn't lost when the pilgrim opens the other page.
  const bookingAttempt = useBookingAttempt();

  return (
    <div className="min-h-screen">
      <header className="bg-linear-to-r from-orange-950 via-orange-900 to-orange-800 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-5 px-4 pt-8 pb-16 sm:pt-10 sm:pb-20">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{en.appTitle}</h1>
            <p className="mt-2 text-orange-100 sm:text-lg">{en.appSubtitle}</p>
          </div>
          <nav aria-label={en.navLabel} className="flex gap-2">
            <NavLink
              href="/"
              isCurrent={!isMyBookings}
              onNavigate={() => setParams({ [VIEW_PARAM]: null }, 'push')}
            >
              {en.navBook}
            </NavLink>
            <NavLink
              href={`/?${VIEW_PARAM}=${MY_BOOKINGS}`}
              isCurrent={isMyBookings}
              onNavigate={() => setParams({ [VIEW_PARAM]: MY_BOOKINGS }, 'push')}
            >
              {en.navMyBookings}
            </NavLink>
          </nav>
        </div>
      </header>
      {/* Pulled up so that the first card overlaps the header. */}
      <main className="mx-auto -mt-10 max-w-5xl px-4 pb-12">
        {isMyBookings ? <MyBookingsPage /> : <BookingPage bookingAttempt={bookingAttempt} />}
      </main>
    </div>
  );
};

export default App;
