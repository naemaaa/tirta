// src/components/layout/Footer.jsx
import React from "react";

export default function Footer() {
  const adminWhatsApp = import.meta.env.VITE_ADMIN_WHATSAPP;

  return (
    <footer className="bg-white border-t border-gray-200 py-4 text-center text-[10px] text-gray-400 mt-auto flex flex-col gap-1 items-center justify-center select-none">
      <span>
        © 2026 TIRTA System. Dinas Perdagangan & Perindustrian DIY. All rights reserved.
      </span>
      {adminWhatsApp && (
        <a
          href={`https://wa.me/${adminWhatsApp}?text=Halo%20Admin%2520TIRTA%2520System%252C%2520saya%2520butuh%2520bantuan%2520terkait%2520aplikasi.`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 hover:underline font-semibold mt-0.5 transition duration-150"
        >
          Butuh bantuan? Hubungi Admin via WhatsApp
        </a>
      )}
    </footer>
  );
}
