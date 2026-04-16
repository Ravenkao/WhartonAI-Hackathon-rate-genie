import { Link, useLocation } from "react-router-dom";
import MaterialIcon from "@/components/MaterialIcon";

const SubmittedPage = () => {
  const location = useLocation();
  const { points = 0 } = (location.state as { points?: number; status?: string }) || {};

  return (
    <div className="bg-surface font-body text-on-surface antialiased overflow-x-hidden min-h-screen">
      {/* Minimal Header */}
      <header className="flex items-center justify-between px-6 h-16 w-full fixed top-0 z-50">
        <Link to="/" className="text-xl font-bold text-primary font-headline tracking-tight">Rate Genie</Link>
        <Link to="/" className="p-2 rounded-full hover:bg-surface-container transition-colors active:scale-95">
          <MaterialIcon icon="close" className="text-on-surface-variant" />
        </Link>
      </header>

      <main className="min-h-screen pt-20 pb-32 flex flex-col items-center justify-center relative overflow-hidden bg-confetti-gradient">
        {/* Background Accents */}
        <div className="absolute top-1/4 -right-20 w-64 h-64 bg-primary-fixed-dim/20 blur-3xl rounded-full" />
        <div className="absolute bottom-1/4 -left-20 w-64 h-64 bg-tertiary-fixed/30 blur-3xl rounded-full" />

        {/* Success Content */}
        <div className="w-full max-w-xl px-6 flex flex-col items-center text-center relative z-10">
          {/* Success Icon */}
          <div className="mb-8 relative">
            <div className="absolute inset-0 bg-primary-container/10 blur-xl rounded-full scale-150" />
            <div className="w-24 h-24 bg-primary-container text-on-primary flex items-center justify-center rounded-full relative z-10 shadow-lg">
              <MaterialIcon icon="check_circle" filled className="text-5xl" />
            </div>
          </div>

          <h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tight text-primary mb-4">
            Thank you for your review!
          </h1>

          <p className="text-on-surface-variant text-lg md:text-xl leading-relaxed mb-12 max-w-md">
            Your review will help over <span className="font-bold text-primary">200 travelers</span> make better booking decisions.
          </p>

          {/* Points Earned */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
            {/* Points Card */}
            <div className="bg-surface-container-lowest p-6 rounded-DEFAULT shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col items-start text-left border border-outline-variant/15">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-tertiary-fixed rounded-md flex items-center justify-center">
                  <MaterialIcon icon="stars" className="text-on-tertiary-fixed-variant" />
                </div>
                <span className="font-headline font-bold text-on-surface">Points Earned</span>
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-3xl font-extrabold text-primary">{points > 0 ? `+${points}` : "482"}</span>
                <span className="text-xs font-medium uppercase tracking-wider text-on-surface-variant/60">Points</span>
              </div>
              <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                <div className="h-full bg-tertiary-fixed-dim w-3/4 rounded-full" />
              </div>
              <p className="mt-3 text-sm text-on-surface-variant">Top 15% of Rate Genie Guides</p>
            </div>

            {/* Global Impact Card */}
            <div className="bg-surface-container-lowest p-6 rounded-DEFAULT shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col items-center justify-center text-center border border-outline-variant/15 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2">
                <MaterialIcon icon="travel_explore" className="text-primary/10 text-6xl rotate-12" />
              </div>
              <div className="mb-2">
                <span className="bg-secondary-container text-on-secondary-fixed-variant px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">Global Impact</span>
              </div>
              <span className="font-headline font-extrabold text-2xl text-on-surface mb-1">Elite Genie</span>
              <p className="text-sm text-on-surface-variant">Unlocked: Silver Contributor</p>
              <div className="mt-4 flex -space-x-2">
                {[
                  "https://lh3.googleusercontent.com/aida-public/AB6AXuBZtIhdGcoTL1OlKhHhFn7pTYT14kecXUlIExrFzmEEmtNd0h8F0tNsctPqJ_W9CNqdU4yhSi-mfZx6scQFzihx2ipdq-Ay7YzN2DNrFVjOVFRtt_dBwSSFRUGTbSUJQSM7_GtEw4XiPVYb04q47kk8z0P-iNKCNN9C-AFCmxOYO1k9hfOlv0hji0POSEI25cbvN2_RBT5ZeXtMrZOPb_mML1QW8OnTd1ScDQrA-4tODACI7STLNf23qlLrXDknmUkkcx5Qn4hAF0vc",
                  "https://lh3.googleusercontent.com/aida-public/AB6AXuCfZ_-eiyhqwqLRVZO_d2F-6A1E4ktuPYXI27jTUZFDKjTgnd8dX4CR6rloMMmoaxwpHIo5lrXDVByUWsA8mOj8jy87JAGTPggOO9ggfozhV_ffyKT3TeutqGsKLIfvMLYa3zY5oj-xg6RMfF2AC5qT3wf9LZfYq_PFDgMZuc17WZmcuuC-vgzo27xiz5xNqEkIRTObGDcDvFzCgUlGMFA81WDU6CNTDYYyrFFhnJyXoRXi9Ev4H3VKUeGv8anbhQzRZkJIfTjnYD06",
                  "https://lh3.googleusercontent.com/aida-public/AB6AXuAXxXHKn-yfj1ZZlXIR0Jhbk45uEGDki5Ba0ItwgE70wzwkK58YDMrx8H-Oq-yaOcSyZLTkfP2akm6I1s_XMSMlc1Mx0MsGA_w42flNxOaIUByClYuLCJIMF5djfj605HCNHH2rbo20AZNwYmk9ulNMpD0PkmunJKxSOCZHuW37j4VE6QOWDYWQogqZ5tMznhUpQk9JIZvL1y-8OjLLeF-djCAlkJAdWA0lgICnyANeA87jkP-oZPZVUb6-LsKKI-wHfJNju-cMFu1k",
                ].map((src, i) => (
                  <img key={i} className="w-8 h-8 rounded-full border-2 border-surface-container-lowest object-cover" src={src} alt="" />
                ))}
                <div className="w-8 h-8 rounded-full border-2 border-surface-container-lowest bg-primary-fixed flex items-center justify-center text-[10px] font-bold text-on-primary-fixed-variant">+12</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <Link to="/" className="bg-primary-container text-on-primary px-8 py-4 rounded-full font-bold text-lg shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2">
              <MaterialIcon icon="home" />
              Return to trips
            </Link>
          </div>
        </div>

        {/* Decorative Images */}
        <div className="absolute bottom-10 left-10 hidden md:block w-48 h-64 rounded-DEFAULT overflow-hidden -rotate-6 shadow-2xl border-4 border-surface-container-lowest">
          <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDb2YKck_bd5nlXUp_0Bme1yHLzEErZWswdgP3cE_1RRIQcV1HL4LLwgqpcxc0L57IhHto_TyWpOKfVNbhTfRd9MJgR6bd0h4c7NUeohm035kFjDgSYejK_jed1oD9E_Sw6bB36kKDEVAJNKAOIDz_1izplS6vF8dh_OgHlV4d5ZgGIGu4Bb_JZx2S2PUQYJDsC7QoaoaJ9dS27KlOlhSfBB7kZcaQaWaWuekLhiOAAKHRKcQZ6zbrvAFnKX-pcZwBPmPk6uUwZXI0Q" alt="" />
        </div>
        <div className="absolute top-40 right-10 hidden lg:block w-32 h-32 rounded-full overflow-hidden rotate-12 shadow-xl border-4 border-surface-container-lowest">
          <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCsWCMU_LWvphn9FPZDycajEB7m1nZwmqXwJ0k8EwzN_vyIaSOjM7JOtptST3Kh41ChwMSr75ucu2n4EILMLNnh1aWFWhz5D2Elx2JxRN1jS3MhJ9CUD09tQ39Gjp3FHh9dI1NoSeN9vgTEaJ-yplDyOQJ4NzQk4A_uXqqKhXCBmdVrcPN11m4yqrVUxu8WxV8ow_tCRjssmhYcL8TVd-xM3KU2EojuHxLzIHUdzNcfFPUEK0RdCgyv7EWorTXiclG8SXwTGXRiWdws" alt="" />
        </div>
      </main>
    </div>
  );
};

export default SubmittedPage;
