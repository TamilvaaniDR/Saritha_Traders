const LoadingSpinner = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-12">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-slate-700" />
    <p className="mt-3 text-sm text-slate-600">{text}</p>
  </div>
);

export default LoadingSpinner;
