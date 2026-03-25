const EmptyState = ({ title = "No data found", subtitle = "Try adjusting filters." }) => (
  <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
    <p className="text-base font-medium text-slate-700">{title}</p>
    <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
  </div>
);

export default EmptyState;
