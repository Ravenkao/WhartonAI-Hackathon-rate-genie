import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MaterialIcon from "@/components/MaterialIcon";
import { generateQuestions, submitResponses, type Question, type SubmitResponseItem } from "@/lib/api";

const ReviewPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { property_id } = (location.state as { property_id?: string }) || {};
  const eg_property_id = property_id || "grand-horizon-santorini";

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoadingQuestions(true);
    setQuestionsError(null);
    generateQuestions(eg_property_id)
      .then((data) => {
        if (!cancelled) {
          setQuestions(data.questions);
        }
      })
      .catch((err) => {
        console.error("Failed to load questions:", err);
        if (!cancelled) {
          setQuestionsError(err.message || "Failed to load questions");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingQuestions(false);
      });
    return () => { cancelled = true; };
  }, [eg_property_id]);

  const setAnswer = (questionId: string, value: string | number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleGoToRecording = () => {
    navigate("/recording", {
      state: { property_id: eg_property_id, questions, rating, answers },
    });
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <Navbar />
      <main className="pt-28 pb-20 px-8 max-w-[1440px] mx-auto min-h-[calc(100vh-80px)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Trip Summary */}
          <section className="lg:col-span-5 flex flex-col gap-8">
            <div className="relative group">
              <div className="overflow-hidden rounded-DEFAULT aspect-[4/5] shadow-sm">
                <img alt="Grand Horizon Resort" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCHvh-GeRCBlY9RraslJuE2ty325MB1gmiHO4QPFOzifL0BBK69a7x3Gw2R3tepUIqr-jcGrn3M64rLsFxYnX9MYhy0LfhztKGQHC41FYoDP2Ux0p_WFkwYjIl2LnNT7XFcFfvLjE_V6Z2ioLAnAo_5wVNoldUakXuZI-ClhuY45Egr3MnA8qvodmcwSKo3jrHl2tfFI1OdvzTnM9Pe8h8MxbFN8FhHyNPBcb1duC189lW4BeCrnIihuXnP0_8QEoM7cclFqYT5bbnc" />
              </div>
              <div className="absolute bottom-6 left-6 right-6 bg-surface-container-lowest/80 backdrop-blur-md p-6 rounded-md shadow-lg border border-surface-container-lowest/20">
                <span className="inline-block px-3 py-1 bg-secondary-container text-on-secondary-fixed-variant text-[10px] font-bold tracking-widest uppercase rounded-full mb-3">Verified Stay</span>
                <h1 className="text-3xl font-headline font-bold text-primary tracking-tight mb-1">Grand Horizon Resort &amp; Spa</h1>
                <p className="text-on-surface-variant font-medium">Santorini, Greece</p>
              </div>
            </div>
            <div className="bg-surface-container-low p-8 rounded-DEFAULT space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary-fixed flex items-center justify-center">
                  <MaterialIcon icon="calendar_today" className="text-on-primary-fixed" />
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-outline text-xs">Trip Dates</p>
                  <p className="text-lg font-semibold text-primary">Oct 12 — Oct 18, 2024</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-tertiary-fixed flex items-center justify-center">
                  <MaterialIcon icon="history" className="text-on-tertiary-fixed" />
                </div>
                <div>
                  <p className="text-lg font-bold text-primary">You stayed here 2 days ago</p>
                  <p className="text-on-surface-variant">Your memories are still fresh.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: Review Form */}
          <section className="lg:col-span-7 bg-surface-container-lowest p-10 lg:p-14 rounded-xl shadow-sm border border-outline-variant/10">
            <div className="max-w-2xl mx-auto space-y-12">
              {/* Star Rating */}
              <div className="text-center space-y-4">
                <h2 className="text-2xl font-headline font-bold text-primary">How was your overall experience?</h2>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className="group p-2 focus:outline-none"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <MaterialIcon
                        icon="star"
                        filled={star <= (hoverRating || rating)}
                        className={`text-4xl transition-all group-hover:scale-125 ${
                          star <= (hoverRating || rating) ? "text-tertiary-fixed-dim" : "text-outline-variant"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

{/* AI-Generated Questions */}
              <div className="rounded-DEFAULT p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <MaterialIcon icon="lightbulb" className="text-on-tertiary-container text-3xl" />
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-primary">Your Insight Matters</h3>
                    <p className="text-on-surface-variant leading-relaxed text-sm">Help other travelers with a few quick answers.</p>
                  </div>
                </div>

                {loadingQuestions ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="bg-surface-container-lowest rounded-md p-6 border border-outline-variant/20 animate-pulse">
                        <div className="h-4 bg-surface-container-high rounded w-3/4 mb-4" />
                        <div className="flex gap-3">
                          <div className="h-10 w-20 bg-surface-container-high rounded-full" />
                          <div className="h-10 w-20 bg-surface-container-high rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : questionsError ? (
                  <div className="bg-error-container/20 text-on-error-container rounded-md p-6 border border-error/20">
                    <div className="flex items-center gap-2 mb-2">
                      <MaterialIcon icon="error" className="text-error" />
                      <span className="font-bold text-sm">Failed to load questions</span>
                    </div>
                    <p className="text-sm text-on-surface-variant">{questionsError}</p>
                  </div>
                ) : questions.length > 0 ? (
                  <div className="space-y-6">
                    {questions.map((q) => (
                      <div key={q.id} className="bg-surface-container-lowest rounded-md p-6 border border-outline-variant/20">
                        <p className="font-semibold text-primary mb-4">{q.question}</p>
                        {q.type === "yes_no" ? (
                          <div className="flex gap-3">
                            {["Yes", "No"].map((opt) => (
                              <button
                                key={opt}
                                onClick={() => setAnswer(q.id, opt.toLowerCase())}
                                className={`px-6 py-3 rounded-full font-bold text-sm border transition-all active:scale-95 ${
                                  answers[q.id] === opt.toLowerCase()
                                    ? "bg-primary-container text-primary-foreground border-primary-container"
                                    : "border-outline-variant/30 text-on-surface-variant hover:border-primary hover:text-primary"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((val) => (
                              <button
                                key={val}
                                onClick={() => setAnswer(q.id, val)}
                                className="group p-1 focus:outline-none"
                              >
                                <MaterialIcon
                                  icon="star"
                                  filled={val <= (answers[q.id] as number || 0)}
                                  className={`text-3xl transition-all group-hover:scale-125 ${
                                    val <= (answers[q.id] as number || 0) ? "text-tertiary-fixed-dim" : "text-outline-variant"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-on-surface-variant text-sm">No questions available.</p>
                )}
              </div>

              {/* Text Area */}
              <div className="space-y-4">
                <label className="block text-lg font-bold text-primary">Share details of your journey...</label>
                <div className="relative">
                  <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} className="w-full min-h-[200px] p-6 bg-surface-container-low border-none focus:ring-2 focus:ring-primary rounded-md text-on-surface placeholder:text-outline/60 resize-none text-lg leading-relaxed" placeholder="Describe the atmosphere, the service, or that one moment that made the trip special..." />
                  <div className="absolute bottom-4 right-4">
                    <button
                      onClick={handleGoToRecording}
                      className="h-12 w-12 flex items-center justify-center bg-primary text-primary-foreground rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all group"
                    >
                      <MaterialIcon icon="mic" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      const responses: SubmitResponseItem[] = questions.map((q) => ({
                        question_id: q.id,
                        type: q.type,
                        answer: answers[q.id] ?? (q.type === "yes_no" ? "no" : 0),
                        raw_text: reviewText,
                      }));
                      const result = await submitResponses({ eg_property_id, responses });
                      navigate("/submitted", { state: { result } });
                    } catch (err) {
                      console.error("Failed to submit:", err);
                      navigate("/submitted", { state: { result: null } });
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  disabled={submitting}
                  className="block w-full py-5 bg-primary-container text-primary-foreground text-lg font-bold rounded-full hover:bg-primary transition-all active:scale-95 shadow-md text-center disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Post My Review"}
                </button>
                <p className="text-center text-xs text-outline mt-4">By posting, you agree to our Content Guidelines and Terms of Service.</p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ReviewPage;
