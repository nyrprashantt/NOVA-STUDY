import React, { useState } from "react";
import { Mail, Instagram, MapPin, Send, MessageSquare, ShieldCheck, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { FAQS } from "../data/cbseData";
import { AdSenseMock } from "../components/AdSenseMock";

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      // Real integration: Save contact message directly into Firestore contacts collection!
      await addDoc(collection(db, "contacts"), {
        ...formData,
        timestamp: new Date().toISOString(),
      });

      setSubmitSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      console.error("Error saving contact message:", err);
      setSubmitError("Failed to deliver your message. Please check your network or try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 animate-in fade-in duration-300 space-y-12">
      
      {/* Intro */}
      <div className="text-center space-y-3.5">
        <span className="rounded-full bg-slate-100 border border-slate-200/60 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-800 dark:bg-slate-800 dark:border-slate-750 dark:text-slate-350">
          SUPPORT & ENGAGEMENTS
        </span>
        <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3.5xl md:text-4xl dark:text-white leading-none font-display">
          Get in Touch with Our Team
        </h1>
        <p className="mx-auto max-w-2xl text-xs text-slate-500 sm:text-sm dark:text-slate-400">
          Have queries about notes, partnership requests, AdSense queries, or technical feedback? Fill the form below, and we will revert within 24 hours.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-5">
        
        {/* Contact Information & Socials */}
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
            <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white font-display">
              Official Contact Info
            </h3>

            <div className="space-y-4">
              {/* Email link */}
              <a 
                href="mailto:pratikmaurya019@gmail.com" 
                className="flex items-start space-x-3 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white group"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-900 dark:bg-slate-850 dark:text-white">
                  <Mail className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</span>
                  <span className="text-xs font-semibold group-hover:underline">pratikmaurya019@gmail.com</span>
                </div>
              </a>

              {/* Instagram link */}
              <a 
                href="https://instagram.com/exe.pratik" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start space-x-3 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white group"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-900 dark:bg-slate-850 dark:text-white">
                  <Instagram className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Instagram handle</span>
                  <span className="text-xs font-semibold group-hover:underline">@exe.pratik</span>
                </div>
              </a>

              {/* Location */}
              <div className="flex items-start space-x-3 text-slate-600 dark:text-slate-400">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-900 dark:bg-slate-850 dark:text-white">
                  <MapPin className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location Hub</span>
                  <span className="text-xs font-semibold">New Delhi, India</span>
                </div>
              </div>
            </div>
          </div>

          {/* AdSense Placeholder inside rail */}
          <div className="hidden md:block">
            <AdSenseMock slot="contact-rail" />
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-3">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 md:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide dark:text-white mb-6 font-display">
              Send an Instant Message
            </h3>

            {submitSuccess ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-6 text-center dark:bg-emerald-950/10 dark:border-emerald-900/40 animate-in zoom-in-95 duration-200 font-sans">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h4 className="mt-4 text-xs font-bold text-slate-900 uppercase tracking-wide dark:text-white">
                  Message Sent Successfully!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
                  Thank you for writing. Your message was securely registered in Nova's database. Pratik and our team will get back to you shortly.
                </p>
                <button
                  onClick={() => setSubmitSuccess(false)}
                  className="mt-5 rounded-2xl bg-slate-900 text-white px-4 py-2 text-xs font-bold hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4 font-sans">
                
                {submitError && (
                  <p className="text-xs font-semibold text-rose-600">{submitError}</p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Student or Parent name"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your Email</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="AdSense, Partnering, Feedback or Notes inquiry"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-850 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Message</label>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Provide details about your query..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs focus:border-slate-900 focus:outline-hidden dark:border-slate-800 dark:bg-slate-850 dark:text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center space-x-1.5 rounded-2xl bg-slate-900 py-3 text-xs font-bold text-white shadow-md hover:bg-slate-850 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

      </div>

      {/* Accordion FAQ Section */}
      <section className="mx-auto max-w-3xl space-y-6">
        <h3 className="text-sm font-black text-slate-950 uppercase tracking-wide text-center dark:text-white mb-4 font-display">
          Detailed CBSE FAQ Guide
        </h3>

        <div className="space-y-3.5">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900 transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="flex w-full items-center justify-between p-4 text-left focus:outline-hidden"
                >
                  <span className="text-xs font-bold text-slate-900 dark:text-white md:text-sm">
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-slate-50 px-4 pb-4 pt-3 dark:border-slate-800/60 animate-in slide-in-from-top-3 duration-200">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};
