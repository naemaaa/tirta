// src/components/form/KoordinatField.jsx
import Input from "../ui/Input";

export default function KoordinatField({ values, errors, onChange }) {
  const latWarn = values.latitude && !errors.latitude &&
    (Number(values.latitude) < -8.5 || Number(values.latitude) > -7.2);
  const lngWarn = values.longitude && !errors.longitude &&
    (Number(values.longitude) < 109.9 || Number(values.longitude) > 111.3);
  const showWarn = latWarn || lngWarn;

  return (
    <div className="md:col-span-2">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Latitude"
          required
          placeholder="-7.797068"
          value={values.latitude}
          error={errors.latitude}
          hint="Contoh: -7.797068"
          onChange={(e) => onChange("latitude", e.target.value)}
        />
        <Input
          label="Longitude"
          required
          placeholder="110.370529"
          value={values.longitude}
          error={errors.longitude}
          hint="Contoh: 110.370529"
          onChange={(e) => onChange("longitude", e.target.value)}
        />
      </div>
      {showWarn && (
        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700 flex items-start gap-2">
          <svg className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>Koordinat di luar rentang wilayah DIY. Pastikan koordinat sudah benar sebelum submit.</span>
        </div>
      )}
    </div>
  );
}
