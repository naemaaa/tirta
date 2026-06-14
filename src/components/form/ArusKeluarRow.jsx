// src/components/form/ArusKeluarRow.jsx
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { JENIS_PEMBELI_PB_LIST, JENIS_PEMBELI_PRODUSEN_LIST } from "../../constants/options";

export default function ArusKeluarRow({
  index,
  row,
  errors = {},
  onChange,
  onDelete,
  showDelete = true,
  satuan = "",
  tipe = "PB",
}) {
  const setField = (field, val) => {
    onChange(index, { ...row, [field]: val });
  };

  const jenisPembeliOptions = tipe === "PB" ? JENIS_PEMBELI_PB_LIST : JENIS_PEMBELI_PRODUSEN_LIST;

  return (
    <div className="p-4 border border-gray-200 rounded-xl bg-gray-50/50 flex flex-col gap-4 relative">
      <div className="flex justify-between items-center pb-2 border-b border-gray-150">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Aliran Distribusi #{index + 1}
        </span>
        {showDelete && (
          <Button
            type="button"
            variant="danger"
            className="px-2.5 py-1 text-xs"
            onClick={() => onDelete(index)}
          >
            Hapus
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          label="Daerah Tujuan"
          required
          placeholder="cth: Bantul, Magelang"
          value={row.daerah_tujuan || ""}
          error={errors.daerah_tujuan}
          onChange={(e) => setField("daerah_tujuan", e.target.value)}
        />

        <Select
          label="Jenis Pembeli"
          required
          options={jenisPembeliOptions}
          value={row.jenis_pembeli || ""}
          error={errors.jenis_pembeli}
          onChange={(e) => setField("jenis_pembeli", e.target.value)}
        />

        <Input
          label={`Volume (${satuan || "satuan"})`}
          required
          type="number"
          min="0"
          step="any"
          placeholder="0"
          suffix={satuan || "satuan"}
          value={row.volume ?? ""}
          error={errors.volume}
          onChange={(e) => setField("volume", e.target.value)}
        />

        <Input
          label="Harga Jual (Rp)"
          required
          type="number"
          min="0"
          placeholder="cth: 13500"
          value={row.harga_jual ?? ""}
          error={errors.harga_jual}
          onChange={(e) => setField("harga_jual", e.target.value)}
        />

        <div className="flex flex-col gap-1 justify-center md:col-span-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2 select-none cursor-pointer mt-2 md:mt-6">
            <input
              type="checkbox"
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
              checked={row.keluar_diy === true || row.keluar_diy === "true"}
              onChange={(e) => setField("keluar_diy", e.target.checked)}
            />
            <span>Kirim Keluar wilayah DIY?</span>
          </label>
        </div>

        <div className="md:col-span-3">
          <Input
            label="Keterangan (Opsional)"
            placeholder="Catatan tambahan distribusi"
            value={row.keterangan || ""}
            error={errors.keterangan}
            onChange={(e) => setField("keterangan", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
