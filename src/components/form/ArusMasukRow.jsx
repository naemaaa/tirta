// src/components/form/ArusMasukRow.jsx
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { JENIS_PEMASOK_ARUS_LIST } from "../../constants/options";

export default function ArusMasukRow({
  index,
  row,
  errors = {},
  onChange,
  onDelete,
  showDelete = true,
  satuan = "",
}) {
  const setField = (field, val) => {
    onChange(index, { ...row, [field]: val });
  };

  return (
    <div className="p-4 border border-gray-200 rounded-xl bg-gray-50/50 flex flex-col gap-4 relative">
      <div className="flex justify-between items-center pb-2 border-b border-gray-150">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Aliran Pasokan #{index + 1}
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
          label="Daerah Asal"
          required
          placeholder="cth: Sleman, Boyolali"
          value={row.daerah_asal || ""}
          error={errors.daerah_asal}
          onChange={(e) => setField("daerah_asal", e.target.value)}
        />

        <Select
          label="Jenis Pemasok"
          required
          options={JENIS_PEMASOK_ARUS_LIST}
          value={row.jenis_pemasok || ""}
          error={errors.jenis_pemasok}
          onChange={(e) => setField("jenis_pemasok", e.target.value)}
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
          label="Harga Beli (Rp)"
          required
          type="number"
          min="0"
          placeholder="cth: 12000"
          value={row.harga_beli ?? ""}
          error={errors.harga_beli}
          onChange={(e) => setField("harga_beli", e.target.value)}
        />

        <div className="md:col-span-2">
          <Input
            label="Keterangan (Opsional)"
            placeholder="Catatan tambahan pasokan"
            value={row.keterangan || ""}
            error={errors.keterangan}
            onChange={(e) => setField("keterangan", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
