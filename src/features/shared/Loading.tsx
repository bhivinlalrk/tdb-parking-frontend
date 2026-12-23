interface LoadingProps {
  label: string;
}

const Loading = ({ label }: LoadingProps) => (
  <p role="status" className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-stone-300 bg-white px-4 py-8 text-stone-700">
    <span
      aria-hidden="true"
      className="size-5 rounded-full border-2 border-stone-300 border-t-orange-800 motion-safe:animate-spin"
    />
    {label}
  </p>
);

export default Loading;
