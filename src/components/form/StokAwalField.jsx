// src/components/form/StokAwalField.jsx
import Input from "../ui/Input";

export default function StokAwalField({
  value,
  error,
  isFirstSubmission,
  loadingCarryOver,
  onChange,
  satuan = "",
}) {
  if (loadingCarryOver) {
    return (
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Stok Awal</label>
        <div className="relative">
          <input
            className="w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 cursor-not-allowed text-gray-400"
            value="Memuat carry-over..."
            disabled
          />
          <div className="absolute right-3 top-2.5">
            <svg className="animate-spin w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Stok Awal <span className="text-red-500">*</span>
        </label>
        {isFirstSubmission ? (
          <span className="text-[10px] px-2 py-0.5 font-semibold bg-yellow-100 text-yellow-800 rounded-full">
            Laporan Pertama (Manual)
          </span>
        ) : (
          <span className="text-[10px] px-2 py-0.5 font-semibold bg-green-100 text-green-800 rounded-full">
            Otomatis (Carry-over)
          </span>
        )}
      </div>

      <div className="relative flex items-stretch">
        <input
          type="number"
          min="0"
          step="any"
          disabled={!isFirstSubmission}
          className={`border rounded-l-lg rounded-r-none border-r-0 px-3 py-2 text-sm outline-none transition w-full
            focus:ring-2 focus:ring-blue-500 focus:border-blue-500 z-[1]
            ${error ? "border-red-400 bg-red-50" : "border-gray-300"}
            ${!isFirstSubmission ? "bg-gray-150 cursor-not-allowed text-gray-600" : "bg-white"}`}
          value={value ?? ""}
          onChange={onChange}
        />
        <div className={`flex items-center px-3 border border-l-0 rounded-r-lg text-xs font-medium text-gray-500 select-none whitespace-nowrap
          ${error ? "border-red-400 bg-red-50/50" : "border-gray-300 bg-gray-100"}`}>
          {satuan || "satuan"}
        </div>
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {!error && (
        <p className="text-xs text-gray-400 mt-1">
          {isFirstSubmission
            ? "Tidak ada riwayat. Masukkan stok awal secara manual."
            : "Stok otomatis terisi dari stok akhir minggu sebelumnya."}
        </p>
      )}
    </div>
  );
}
