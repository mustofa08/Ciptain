import React from "react";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function TemplatePreview() {
  const { id } = useParams(); // ✅ BENAR
  const [template, setTemplate] = useState(null);

  useEffect(() => {
    supabase
      .from("templates")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error) return setTemplate(null);
        setTemplate(data);
      });
  }, [id]);

  if (!template) return <p className="p-10">Template tidak ditemukan</p>;

  const getImageUrl = (path) =>
    supabase.storage.from("templates").getPublicUrl(path).data.publicUrl;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <img
        src={getImageUrl(template.image)}
        className="w-full rounded-xl mb-6"
      />

      <h1 className="text-3xl font-bold">{template.name}</h1>
      <p className="text-gray-500 mt-2">
        {template.category} • {template.subcategory}
      </p>

      <p className="text-blue-600 text-xl font-semibold mt-4">
        Rp {new Intl.NumberFormat("id-ID").format(template.price)}
      </p>

      <button className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg">
        Order Template
      </button>
    </div>
  );
}
