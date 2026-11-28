
"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { LockKeyhole } from "lucide-react";

interface FormularioHeaderProps {
  onPrivado?: () => void;
  idioma: "pt" | "en";
  onIdiomaChange: (idioma: "pt" | "en") => void;
}

const imagens = [
  {
    src: "/banner_3hc.png",
    alt: "3HC Soluções Inteligentes",
  },
  {
    src: "/banner_app.png",
    alt: "Namaacha Connect",
  },
  {
    src: "/banner_namaacha.png",
    alt: "Aplicação Municipal",
  },
];

export default function FormularioHeader({
  onPrivado,
  idioma,
}: FormularioHeaderProps) {
  const [imagemAtual, setImagemAtual] = useState(0);

  // ALTERAÇÃO AUTOMÁTICA DAS IMAGENS
  useEffect(() => {
    const intervalo = setInterval(() => {
      setImagemAtual((anterior) => (anterior + 1) % imagens.length);
    }, 5000);

    return () => clearInterval(intervalo);
  }, []);

  return (
    <header
      className="
        fixed
        top-0
        left-0
        right-0
        z-50
        w-full
        overflow-hidden
        bg-white
        shadow-md
      "
    >
      {/* CARROSSEL DE BANNERS */}
      <div
        className="
          relative
          w-full
          h-[125px]
          sm:h-[160px]
          md:h-[200px]
          lg:h-[270px]
          xl:h-[310px]
          2xl:h-[360px]
        "
      >
        {imagens.map((imagem, index) => (
          <div
            key={imagem.src}
            className={`
              absolute
              inset-0
              transition-opacity
              duration-1000
              ease-in-out
              ${
                imagemAtual === index
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0"
              }
            `}
          >
            <Image
              src={imagem.src}
              alt={imagem.alt}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        ))}

        {/* BOTÃO ÁREA PRIVADA - SEMPRE VISÍVEL */}
        <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-30">
          <button
            type="button"
            onClick={() => onPrivado?.()}
            className="
              flex
              items-center
              gap-2
              px-3
              py-2
              sm:px-4
              sm:py-2.5
              rounded-xl
              bg-slate-950/85
              hover:bg-emerald-800
              text-white
              border
              border-white/40
              shadow-lg
              backdrop-blur-md
              transition-all
              duration-300
              text-xs
              sm:text-sm
              font-semibold
            "
          >
            <LockKeyhole size={16} />

            <span>
              {idioma === "pt" ? "Área Privada" : "Private Area"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
