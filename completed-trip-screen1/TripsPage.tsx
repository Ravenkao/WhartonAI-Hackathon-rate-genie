import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MaterialIcon from "@/components/MaterialIcon";
import { generateQuestions } from "@/lib/api";

const PROPERTY_ID = "db38b19b897dbece3e34919c662b3fd66d23b615395d11fb69264dd3a9b17723";

const completedTrips = [
  { city: "Tokyo", hotel: "Park Hyatt Shinjuku", date: "September 2023", details: "6 Nights • Luxury Suite • Solo Traveler", price: "$3,420.00", verified: true, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5SdvAJ5UheLLSImK7lch74UimcO430S4NZABxZlVRPeGglW45_zqMuec87ZfxllnZfZugvQLVsVMjEgxcFjjDLrELT3dp1aGuCOkcAyUXBOw1b9iM6o2VCZ7q1sqDMaHVZ-C4gCSzpmudFbJvlkECvoUx4sY_BZvRUGtTp2L8Tqjh9Eh2ZxqvOACelG2pjkDLzVZ6I8BvSxoTA2K4veKwiDVKcJpQwqKfmah9kskcRFC4OBvknFfmtRi8Qq5QZZ6SCkHoyw_tMgKH" },
  { city: "Paris", hotel: "Hôtel de Crillon", date: "August 2023", details: "4 Nights • Executive Room • Couple", price: "$2,150.00", verified: false, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuA0VbfE6GeAWpI4RpldXpDhSQmAfVrkCyBVpSaqQ6I6CccMjJmERhOqc-_1E6w68CEEpg6zJVNz_jdkvX1NRASn669Z99Gdr8RANckUNpV06al_6T-cxtXdFW9Q_41W3iWC0ygklV5qW-xRnFg9Xdpm2pJjUYqYWDXMbKTlf3jHyxsxMycQ3-pZk_iDlFdcYl18wOHOcsfbap_TK5TgEum5gJuOoNquwVA76QNUOueTZIrcBf0bGGoBO5WGa9NCaAP4XEvCw9rzZqMj" },
  { city: "Amalfi", hotel: "Belmond Hotel Caruso", date: "June 2023", details: "7 Nights • Villa • Family Trip", price: "$8,900.00", verified: true, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCykY2aMtQM-9R6y8hcwSAiMpUc9ERvgKBl4PZuPaiGiECVbc9aFF44IoOCDg1OhnLe_HhyRVl7WLE5X8XIMey4LtJ6B55w3IjyNiNkXhW97i0mcoCwf79518OVwdu0jrsbtY45l5bqtKoZyg06wvsUhli0IMLzMtzfQj42AwDZajA658vqSMkj4IqcUKU7aBlVRmh04Hr8tSJ0uV82jwNFuIAcJLq8xUhfwZZJ8UUPrDJ9EBzUcbLotSUd6SQtj-g1V7hAxzKRIAH2" },
  { city: "New York", hotel: "The Beekman", date: "May 2023", details: "3 Nights • Corner King • Business", price: "$1,280.00", verified: false, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAkKayVkgSIKmb4P9EWdn3QU1T9-zSzut4nyBwnQYGRcQUzcXUyFc1bzB1HzLP94qw72yVKr4fgU3836pzNqHUpm1aEZ4VRUJZabevvuOrAhZa2B-Hi3MYBnTnU-eP6d6f3y3cPowV-f4d3ck0JpE7vmhI3iXJrEa-adlBhwpEzJE-FkCLxqmetOjDkJGhu0YWJy4HraPvlcmWLZiYFMh9Tb74dyKXEWJ5Pd3yYn3-LpctwoCDPwFqRXGcKEbM-8uypXtqVH3ZQ_2fj" },
  { city: "Iceland", hotel: "The Retreat at Blue Lagoon", date: "March 2023", details: "5 Nights • Moss Suite • Wellness", price: "$4,500.00", verified: false, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAuLFfBNCPAXRidXI6mRq27oq3O7EKZ5xiwH530ybW7WLgb8evQ6LflENsiq3WVfvcUAOswlDraX5v9fBO6U9om0RjQCnqiGhtQbtLk_mPUMKQ-02Gm_OHuwgsXGoteanftBtlLf9UYRiwO6iO8EAKjj4C3UOUAQ_Ejc5HbpmBv0II22gv6Ql311_GzaiEchVn0TlRZDav-Mquy5XB5Ree0FPogIu89QnSGpLcZ7VFLyj8ExeIwo7QVJcYzTqmpoo9SnfwPflc4BzwE" },
  { city: "Singapore", hotel: "Marina Bay Sands", date: "January 2023", details: "2 Nights • Premier Room • Business", price: "$1,050.00", verified: false, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBj7ZxUQekRqeK8aZ_owmwRBsPiBFxvRJNtR1Hyv6Vj7qGn8dbJbYGmgQjGIaTLdSdeX14HWospjcDbsQTOpNUUUDc6kw_Hla7euq08V9rxw3h1Mgyjj6nrgV5-J_gkD3WsyoYw-gZX7bkdSrHSulQvfUxPUeame-SplFEg6vykA8Yyf70XufPm2S4diPzMLjgreQgrWuJ5Sz3GAPGaxCSLRxUd8lrty1IsENvOa-DgL2PWqSbXrijNIjRpvTM0LQyRYqJExbWFbyBg" },
];

const TripsPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLeaveReview = async () => {
    // Navigate immediately, ReviewPage will fetch questions itself
    navigate("/review", { state: { property_id: PROPERTY_ID } });
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <Navbar />
      <main className="pt-32 pb-20 px-8 max-w-[1440px] mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-headline font-extrabold tracking-tighter text-primary mb-2">My Trips</h1>
          <p className="text-on-surface-variant text-lg">Manage your past adventures and upcoming journeys.</p>
        </header>

        {/* Pending Review */}
        <section className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <MaterialIcon icon="stars" filled className="text-on-tertiary-container" />
            <h2 className="text-xl font-headline font-bold text-primary">Pending Reviews</h2>
          </div>
          <div className="relative group overflow-hidden rounded-DEFAULT bg-surface-container-lowest shadow-sm transition-all hover:shadow-lg border border-outline-variant/10">
            <div className="flex flex-col lg:flex-row h-full">
              <div className="lg:w-2/5 relative h-64 lg:h-auto overflow-hidden">
                <img alt="Grand Horizon Resort and Spa" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCHvh-GeRCBlY9RraslJuE2ty325MB1gmiHO4QPFOzifL0BBK69a7x3Gw2R3tepUIqr-jcGrn3M64rLsFxYnX9MYhy0LfhztKGQHC41FYoDP2Ux0p_WFkwYjIl2LnNT7XFcFfvLjE_V6Z2ioLAnAo_5wVNoldUakXuZI-ClhuY45Egr3MnA8qvodmcwSKo3jrHl2tfFI1OdvzTnM9Pe8h8MxbFN8FhHyNPBcb1duC189lW4BeCrnIihuXnP0_8QEoM7cclFqYT5bbnc" />
                <div className="absolute top-4 left-4">
                  <span className="px-4 py-1.5 bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold tracking-widest uppercase rounded-full shadow-sm animate-pulse">Awaiting Review</span>
                </div>
              </div>
              <div className="lg:w-3/5 p-8 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-3xl font-headline font-bold text-primary mb-1">Grand Horizon Resort &amp; Spa</h3>
                      <p className="text-on-surface-variant flex items-center gap-1">
                        <MaterialIcon icon="location_on" className="text-sm" />
                        Santorini, Greece
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-sm text-outline uppercase tracking-wider">Stayed</span>
                      <span className="text-primary font-bold">Oct 12 - Oct 18, 2024</span>
                    </div>
                  </div>
                  <p className="text-on-surface-variant max-w-2xl mb-8 leading-relaxed">We hope you enjoyed your stay in Santorini. Your feedback helps us curate better experiences for the Rate Genie community.</p>
                </div>
                <div className="flex flex-wrap gap-4 items-center">
                  <button
                    onClick={handleLeaveReview}
                    disabled={loading}
                    className="bg-primary-container text-primary-foreground px-8 py-3.5 rounded-full font-bold hover:opacity-90 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
                  >
                    <MaterialIcon icon="rate_review" />
                    Leave a Review
                  </button>
                  <button className="px-8 py-3.5 rounded-full font-bold text-primary border border-outline-variant/30 hover:bg-surface-container-low transition-all">
                    View Receipt
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Completed Trips */}
        <section>
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl font-headline font-bold text-primary mb-1">Completed Trips</h2>
              <p className="text-on-surface-variant">Memories from your last 12 months of travel.</p>
            </div>
            <div className="hidden md:flex bg-surface-container p-1 rounded-full border border-outline-variant/10">
              <button className="px-6 py-2 rounded-full bg-surface-container-lowest text-primary font-bold shadow-sm text-sm">Grid View</button>
              <button className="px-6 py-2 rounded-full text-on-surface-variant font-medium text-sm hover:text-primary">List View</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {completedTrips.map((trip) => (
              <div key={trip.hotel} className="group flex flex-col bg-surface-container-lowest rounded-DEFAULT overflow-hidden border border-outline-variant/10 transition-all hover:shadow-xl">
                <div className="relative h-64 overflow-hidden">
                  <img alt={trip.city} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src={trip.img} />
                  {trip.verified && (
                    <div className="absolute bottom-4 left-4">
                      <div className="backdrop-blur-md bg-surface-container-lowest/80 px-4 py-2 rounded-DEFAULT flex items-center gap-2 shadow-sm">
                        <MaterialIcon icon="verified" filled className="text-primary text-sm" />
                        <span className="text-xs font-bold text-primary uppercase tracking-tighter">Verified Stay</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <span className="text-xs font-bold text-outline uppercase tracking-widest mb-2 block">{trip.date}</span>
                  <h3 className="text-xl font-headline font-bold text-primary mb-2">{trip.hotel}</h3>
                  <p className="text-on-surface-variant text-sm mb-6">{trip.details}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-outline-variant/10">
                    <span className="text-primary font-bold">{trip.price}</span>
                    <button className="text-primary-container font-bold text-sm hover:underline">Rebook</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-16 text-center">
            <button className="px-12 py-4 bg-surface-container text-primary font-bold rounded-full hover:bg-surface-container-high transition-all active:scale-95">
              Load More Trips
            </button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default TripsPage;
