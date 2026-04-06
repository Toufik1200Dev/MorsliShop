import { Instagram, Phone, LocationOn, Facebook, WhatsApp, Email } from "@mui/icons-material";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-300 py-8 md:py-12 mt-0">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-8">
          {/* Company Info */}
          <div className="text-center md:text-left">
            <h4 className="text-black font-bold text-xl md:text-2xl mb-4 tracking-wide">
              Morsli Sport
            </h4>
            <p className="text-gray-600 text-sm max-w-[300px]">
              Votre destination de choix pour des équipements sportifs de haute qualité
            </p>
          </div>

          {/* Contact Information */}
          <div className="flex flex-col items-center md:items-end gap-3">
            <h5 className="text-black font-semibold text-lg mb-2">
              Contactez-nous
            </h5>
            <div className="flex items-center gap-2">
              <Phone className="text-black text-lg" />
              <span className="text-gray-600 text-sm">+213 672 108 091</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="text-black text-lg" />
              <span className="text-gray-600 text-sm">+213 792 390 974</span>
            </div>
            <a 
              href="https://wa.me/213557862386"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-green-600 transition-colors"
            >
              <WhatsApp className="text-black text-lg" />
              <span className="text-gray-600 text-sm hover:text-green-600">+213 557 862 386</span>
            </a>
            <div className="flex items-start gap-2">
              <LocationOn className="text-black text-lg mt-0.5" />
              <div className="flex flex-col">
                <span className="text-gray-600 text-sm">Lhamiz, Alger</span>
                <span className="text-gray-600 text-sm">Algeria</span>
              </div>
            </div>
            <a 
              href="mailto:morslisport97@gmail.com"
              className="flex items-center gap-2 hover:text-blue-600 transition-colors"
            >
              <Email className="text-black text-lg" />
              <span className="text-gray-600 text-sm hover:text-blue-600">morslisport97@gmail.com</span>
            </a>
          </div>

          {/* Social Media */}
          <div className="flex flex-col items-center md:items-end gap-3">
            <h5 className="text-black font-semibold text-lg mb-2">
              Suivez-nous
            </h5>
            <div className="flex gap-3">
              <a
                href="https://www.facebook.com/morslisportshop/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-[#1877F2] text-white flex items-center justify-center border border-gray-300 hover:opacity-90 hover:scale-110 hover:shadow-lg transition-all duration-300"
                aria-label="Facebook"
              >
                <Facebook className="text-xl" />
              </a>
              <a
                href="https://www.instagram.com/morsli_sport.shop?igsh=MXg5bzIxMjFvOGluMA=="
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 text-white flex items-center justify-center border border-gray-300 hover:opacity-90 hover:scale-110 hover:shadow-lg transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram className="text-xl" />
              </a>
              <a
                href="https://wa.me/213557862386"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-[#25D366] text-white flex items-center justify-center border border-gray-300 hover:opacity-90 hover:scale-110 hover:shadow-lg transition-all duration-300"
                aria-label="WhatsApp"
              >
                <WhatsApp className="text-xl" />
              </a>
              <div
                className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center border border-gray-300 opacity-90 cursor-default"
                aria-label="TikTok"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </div>
            </div>
            <span className="text-gray-600 text-sm">@morsli_sport.shop</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-300 pt-6 mt-8 text-center">
          <p className="text-gray-600 text-sm">
            © 2025 Morsli Sport. Tous droits réservés. Conçu et développé par Toufik Rahmani
          </p>
        </div>
      </div>
    </footer>
  );
}
