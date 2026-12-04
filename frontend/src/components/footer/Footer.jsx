import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const footerGroups = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", path: "/home" },
      { label: "Shop", path: "/shop" },
      { label: "Categories", path: "/categories" },
    ],
  },
  {
    title: "My Account",
    links: [
      { label: "My Profile", path: "/profile" },
      { label: "Wishlist", path: "/wishlist" },
      { label: "Shopping Cart", path: "/cart" },
    ],
  },
];

const Footer = () => {
  const navigate = useNavigate();

  // Handle Navigation and Scroll to Top

  const handleNavigation = (path) => {
    navigate(path);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  return (
    <footer className="relative overflow-hidden border-t-2 border-t-[#8B1D2C] bg-[#0B1324] text-white">
      {/* Decorative Stadium & Crimson Backdrop */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(120deg, #0B1324 0%, #0E101C 58%, #2E0B15 86%, #591020 100%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1920px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Section */}

          <div>
            <h2 className="text-2xl font-black uppercase tracking-wider">
              CAMP <span className="text-[#E5A8B0]">NOU</span>
            </h2>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
              Your destination for football essentials. Discover our collections
              and celebrate your passion for the beautiful game.
            </p>

            <p className="mt-5 text-sm font-semibold text-[#F4B4BF]">
              Live the Game. Wear the Passion.
            </p>
          </div>

          {/* Footer Navigation Groups */}

          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="mb-5 text-xs font-extrabold uppercase tracking-widest text-neutral-300">
                {group.title}
              </h3>

              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.path}>
                    <button
                      type="button"
                      onClick={() => handleNavigation(link.path)}
                      className="cursor-pointer text-sm text-neutral-400 transition-colors hover:text-[#F4B4BF]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Explore Section */}

          <div>
            <h3 className="mb-5 text-xs font-extrabold uppercase tracking-widest text-neutral-300">
              Explore Our Store
            </h3>

            <p className="max-w-xs text-sm leading-relaxed text-neutral-400">
              Explore football jerseys, boots, accessories, and our latest
              collections.
            </p>

            <button
              type="button"
              onClick={() => handleNavigation("/shop")}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/35 transition-all hover:from-[#DC2645] hover:to-[#A12335]"
            >
              <span>Shop Now</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Bottom Section */}

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-center text-xs text-neutral-400">
            © {new Date().getFullYear()} CAMP NOU Football Store. All rights
            reserved.
          </p>

          <p className="text-xs font-medium text-neutral-400">
            Built for the love of football.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
