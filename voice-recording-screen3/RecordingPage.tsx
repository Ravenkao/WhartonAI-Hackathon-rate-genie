import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import MaterialIcon from "@/components/MaterialIcon";
import { submitResponses, type Question, type SubmitResponseItem } from "@/lib/api";

const RecordingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { property_id, questions, rating, answers } = (location.state as {
    property_id: string;
    questions: Question[];
    rating: number;
    answers: Record<string, string | number>;
  }) || { property_id: "", questions: [], rating: 0, answers: {} };

  const [stopped, setStopped] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const originalText =
    "La atención del personal fue increíble y la vista desde la piscina infinita era impresionante. Recomiendo mucho los tratamientos del spa, especialmente el masaje con piedras calientes. La habitación estaba impecable y el servicio de habitaciones fue rápido y delicioso. Sin duda, volveré el próximo año.";

  const translatedText =
    "The staff was incredibly attentive and the view from the infinity pool was breathtaking. I highly recommend the spa treatments, especially the hot stone massage. The room was spotless and the room service was fast and delicious. I will definitely be back next year.";

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const responses: SubmitResponseItem[] = questions.map((q) => ({
        question_id: q.id,
        type: q.type,
        answer: answers[q.id] ?? (q.type === "yes_no" ? "no" : 0),
        raw_text: translatedText,
      }));

      const result = await submitResponses({ eg_property_id: property_id, responses });
      navigate("/submitted", {
        state: { result },
      });
    } catch (err) {
      console.error("Failed to submit:", err);
      navigate("/submitted", { state: { result: null } });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen">
      <Navbar />
      <div className="flex min-h-screen pt-20">
        <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Column: Trip Summary */}
            <section className="lg:col-span-5 space-y-6">
              <div className="relative overflow-hidden rounded-DEFAULT shadow-sm group">
                <img
                  alt="Grand Horizon Resort & Spa"
                  className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-105"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZTnzsFDgC8vj22vxrcXph2HHG0QwYl1MVfBfLf7rsj16cn9XrKvUerJYsDiy31pj7X-Ag3TTI_RHagHGB4s6v-se1NoRoogq5tUaoLcngYG3mjjGzDOqNtxc_PcUEa832TukwwjB4lqv03bTLIOh89ySh9yD4e0GxcJhVU4tgTOgDxfhkYxihh4FzVidgfX0eF8adPK0Z7WqXIXTlxqdI7eZi9II30LuVmp1EGQB3F2Tu_2RFDwT5YjmH8_UY0txEOLDaXa-qVSfT"
                />
                <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-primary-foreground">
                  <div className="inline-block px-3 py-1 mb-3 rounded-full bg-secondary-container/20 backdrop-blur-md border border-surface-container-lowest/20 text-xs font-semibold tracking-wider uppercase">
                    Stay Details
                  </div>
                  <h2 className="text-3xl font-bold mb-1 font-headline leading-tight">
                    Grand Horizon Resort &amp; Spa
                  </h2>
                  <p className="text-primary-foreground/80 font-medium">Santorini, Greece</p>
                  <div className="flex items-center gap-4 mt-6 pt-6 border-t border-primary-foreground/20">
                    <div className="flex items-center gap-2">
                      <MaterialIcon icon="calendar_month" className="text-sm" />
                      <span className="text-sm">Oct 12 - 18, 2024</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MaterialIcon icon="verified_user" className="text-sm" />
                      <span className="text-sm">Verified Guest</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-surface-container-low rounded-DEFAULT border border-outline-variant/10">
                <div className="flex items-center gap-3 mb-4">
                  <MaterialIcon icon="info" className="text-primary" />
                  <h3 className="font-bold text-on-surface">Review Context</h3>
                </div>
                <p className="text-on-surface-variant text-sm leading-relaxed">
                  {stopped
                    ? "Your recording is complete. Review the full transcription and translation below before submitting."
                    : "You are currently recording a detailed testimonial for your recent stay. Rate Genie AI will automatically clean your audio and translate it for global audiences."}
                </p>
              </div>
            </section>

            {/* Right Column: Recording Interface */}
            <section className="lg:col-span-7 flex flex-col justify-center">
              <div className="max-w-2xl mx-auto w-full space-y-12">
                <div className="text-center space-y-2">
                  <h1 className="font-extrabold text-primary font-headline tracking-tight text-3xl">
                    {stopped ? "Review Complete" : "Recording your thoughts..."}
                  </h1>
                  <p className="text-on-surface-variant text-lg">
                    {stopped
                      ? "Here's the full transcription of your review."
                      : "Rate Genie is listening to your story."}
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-2 px-6 mb-2">
                    {stopped ? (
                      <>
                        <MaterialIcon icon="check_circle" className="text-sm text-primary" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary">
                          Recording Complete
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 rounded-full bg-error animate-pulse" />
                        <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant opacity-70">
                          Recording Live
                        </span>
                      </>
                    )}
                  </div>

                  {/* Original Audio */}
                  <div className="p-8 rounded-DEFAULT bg-surface-container-lowest shadow-sm border border-outline-variant/10 relative">
                    <div className="absolute -top-2.5 left-6 px-2 py-0.5 bg-surface-container-high text-on-surface-variant text-[9px] font-bold rounded-full uppercase tracking-widest">
                      Original Audio
                    </div>
                    <p className="text-on-surface text-xl leading-relaxed italic opacity-60">
                      "{originalText}"
                    </p>
                    {!stopped && (
                      <div className="mt-4 flex items-center gap-2 text-primary font-semibold text-sm">
                        <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                        Translating to English...
                      </div>
                    )}
                  </div>

                  {/* English Translation */}
                  <div className="p-8 rounded-DEFAULT bg-primary-fixed/30 border-l-4 border-primary relative">
                    <div className="absolute -top-2.5 left-6 px-2 py-0.5 bg-primary-fixed text-primary text-[9px] font-bold rounded-full uppercase tracking-widest">
                      English Translation
                    </div>
                    <p className="text-primary text-xl leading-relaxed font-medium">
                      {translatedText}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-center gap-6 pt-4">
                  {stopped ? (
                    <>
                      <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="px-10 py-4 bg-primary-container text-on-primary-container rounded-full font-bold text-lg hover:shadow-lg transition-all active:scale-95 flex items-center gap-3 disabled:opacity-50"
                      >
                        <MaterialIcon icon={submitting ? "hourglass_empty" : "send"} filled />
                        {submitting ? "Submitting..." : "Submit Review"}
                      </button>
                      <button
                        onClick={() => setStopped(false)}
                        className="px-8 py-4 text-on-surface-variant font-semibold text-lg hover:bg-surface-container transition-colors rounded-full"
                      >
                        Continue Recording
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setStopped(true)}
                        className="px-10 py-4 bg-primary-container text-on-primary-container rounded-full font-bold text-lg hover:shadow-lg transition-all active:scale-95 flex items-center gap-3"
                      >
                        <MaterialIcon icon="stop_circle" filled />
                        Stop Recording
                      </button>
                      <button
                        onClick={() => navigate(-1)}
                        className="px-8 py-4 text-on-surface-variant font-semibold text-lg hover:bg-surface-container transition-colors rounded-full"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecordingPage;
