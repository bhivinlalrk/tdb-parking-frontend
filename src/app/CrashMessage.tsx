import { useText } from '@/i18n/language';

const CrashMessage = () => {
  const text = useText();

  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <div role="alert" className="space-y-4 rounded-2xl border border-red-300 bg-red-50 p-6 text-red-900">
        <h1 className="text-2xl font-bold">{text.crashHeading}</h1>
        <p>{text.crashAdvice}</p>
        {/* A normal link, so the whole app loads again, without what was in the old address. */}
        <a
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-orange-800 px-5 py-2 font-semibold text-white hover:bg-orange-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800"
        >
          {text.startAgain}
        </a>
      </div>
    </main>
  );
};

export default CrashMessage;
