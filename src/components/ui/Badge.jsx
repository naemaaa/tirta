// src/components/ui/Badge.jsx
export default function Badge({ children, variant = "default", className = "" }) {
  const styles = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-green-100 text-green-850",
    warning: "bg-yellow-100 text-yellow-850",
    danger:  "bg-red-100 text-red-850",
    info:    "bg-blue-100 text-blue-850",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}
