// src/components/ui/Input.jsx
export default function Input({ label, error, hint, suffix, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="flex items-stretch w-full relative">
        <input
          className={`border text-sm outline-none transition w-full py-2 px-3
            focus:ring-2 focus:ring-blue-500 focus:border-blue-500 z-[1]
            ${error ? "border-red-400 bg-red-50" : "border-gray-300 bg-white"}
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${suffix ? "rounded-l-lg border-r-0" : "rounded-lg"}
            ${className}`}
          {...props}
        />
        {suffix && (
          <div className={`flex items-center px-3 border border-l-0 rounded-r-lg text-xs font-medium text-gray-500 select-none whitespace-nowrap
            ${error ? "border-red-400 bg-red-50/50" : "border-gray-300 bg-gray-100"}`}>
            {suffix}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  );
}
