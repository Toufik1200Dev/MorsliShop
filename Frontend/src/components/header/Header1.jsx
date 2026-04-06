import { useNavigate, useLocation } from "react-router-dom";

export default function Header1() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-[1000] py-2 md:py-2.5 px-2 md:px-4" style={{
      background: `
        linear-gradient(135deg, #f8f9fa 0%, #e9ecef 25%, #ffffff 50%, #f1f3f5 75%, #ffffff 100%),
        repeating-linear-gradient(
          45deg,
          transparent,
          transparent 10px,
          rgba(0, 0, 0, 0.02) 10px,
          rgba(0, 0, 0, 0.02) 20px
        )
      `,
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      borderBottom: '2px solid rgba(0, 0, 0, 0.1)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      position: 'relative',
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at 20% 50%, rgba(0, 0, 0, 0.03) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(0, 0, 0, 0.03) 0%, transparent 50%)',
        pointerEvents: 'none',
      }}></div>
      <div className="max-w-7xl mx-auto relative z-10">
        <nav className="flex flex-row items-center justify-between gap-3 md:gap-6">
          {/* Left: Logo */}
          <div 
            className="flex flex-row items-center gap-2 md:gap-4 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <img
              src="/images/MorsliSportLogo.png"
              alt="Morsli Sport Logo"
              onError={(e) => {
                if (e.target && e.target instanceof HTMLImageElement) {
                  e.target.style.display = 'none';
                }
              }}
              className="h-16 sm:h-20 md:h-24 w-auto max-w-[240px] sm:max-w-[300px] md:max-w-[360px] object-contain transition-transform duration-300 hover:scale-105"
              style={{ background: 'transparent', mixBlendMode: 'normal' }}
            />
          </div>

          {/* Right: Navigation */}
          <div className="flex flex-row items-center gap-2">
            <button
              onClick={() => navigate('/contact')}
              className={`nav-button px-3 md:px-4 py-2 rounded-md text-sm md:text-base font-medium border-b-2 ${
                location.pathname === '/contact'
                  ? 'text-black font-bold bg-gray-200 border-black active'
                  : 'text-gray-700 border-transparent'
              }`}
            >
              Contact Us
            </button>
            <button
              onClick={() => navigate('/avis-client')}
              className={`nav-button px-3 md:px-4 py-2 rounded-md text-sm md:text-base font-medium border-b-2 ${
                location.pathname === '/avis-client'
                  ? 'text-black font-bold bg-gray-200 border-black active'
                  : 'text-gray-700 border-transparent'
              }`}
            >
              Avis Clients
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
