import HeroBanner from "../components/HeroBanner";
import HomeCategories from "../components/HomeCategories";
import LatestArrivals from "../components/LatestArrivals";

const Home = () => {
  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1920px] space-y-12 px-4 py-6 sm:space-y-14 sm:px-6 sm:py-8 lg:px-8 lg:pb-14">
        {/* Hero Banner */}

        <HeroBanner />

        {/* Shop by Category */}

        <HomeCategories />

        {/* Latest Arrivals */}

        <LatestArrivals />
      </div>
    </main>
  );
};

export default Home;
