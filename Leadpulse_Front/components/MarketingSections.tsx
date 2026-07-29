import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Star, Quote } from 'lucide-react';
import { cn } from './ui';

/* --- Testimonials Section --- */
export const Testimonials = () => {
    const testimonials = [
        {
            name: "Sarah Chen",
            role: "Founder @ GrowthLabs",
            avatar: "https://ui-avatars.com/api/?name=Sarah+Chen&background=6366f1&color=fff",
            content: "LeadPulse cut our lead research time from 3 hours to 15 minutes. The AI emails are so good, our reply rate jumped from 8% to 23%.",
            rating: 5
        },
        {
            name: "Marcus Rodriguez",
            role: "Agency Owner",
            avatar: "https://ui-avatars.com/api/?name=Marcus+Rodriguez&background=8b5cf6&color=fff",
            content: "We closed $47K in new contracts in the first month. The desperation score feature is a game-changer for prioritizing outreach.",
            rating: 5
        },
        {
            name: "Emma Thompson",
            role: "SaaS Marketer",
            avatar: "https://ui-avatars.com/api/?name=Emma+Thompson&background=ec4899&color=fff",
            content: "Finally, a tool that actually finds decision-makers, not generic support emails. Worth every penny.",
            rating: 5
        }
    ];

    return (
        <section id="testimonials" className="py-24 relative bg-slate-950">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Loved by Agencies & Founders</h2>
                    <p className="text-slate-400 text-lg">Join 1,200+ professionals who've transformed their outreach.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="relative p-6 rounded-xl bg-slate-900/50 border border-white/10 hover:border-primary/30 transition-all duration-300"
                        >
                            <Quote className="w-8 h-8 text-primary/20 absolute top-4 right-4" />

                            <div className="flex gap-1 mb-4">
                                {[...Array(testimonial.rating)].map((_, j) => (
                                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                ))}
                            </div>

                            <p className="text-slate-300 mb-6 leading-relaxed">"{testimonial.content}"</p>

                            <div className="flex items-center gap-3">
                                <img
                                    src={testimonial.avatar}
                                    alt={testimonial.name}
                                    className="w-10 h-10 rounded-full"
                                />
                                <div>
                                    <p className="font-semibold text-white text-sm">{testimonial.name}</p>
                                    <p className="text-xs text-slate-500">{testimonial.role}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

/* --- FAQ Section --- */
export const FAQ = () => {
    const [openIndex, setOpenIndex] = React.useState<number | null>(0);

    const faqs = [
        {
            question: "How does the free plan work?",
            answer: "The free plan gives you 50 scrapes and 100 emails per month, forever. No credit card required. Perfect for testing LeadPulse before scaling up."
        },
        {
            question: "What platforms can I scrape?",
            answer: "Currently, we support Shopify stores, Instagram profiles, and TikTok accounts. We're adding WooCommerce and BigCommerce soon."
        },
        {
            question: "How accurate are the emails?",
            answer: "We verify all emails before showing them to you. Our accuracy rate is 94%+. If an email bounces, we'll give you a credit."
        },
        {
            question: "Can I cancel anytime?",
            answer: "Yes! Cancel with one click from your dashboard. No questions asked. If you cancel within 14 days, you'll get a full refund."
        },
        {
            question: "Do you offer a trial for paid plans?",
            answer: "Yes! Pro and Enterprise plans come with a 14-day free trial. No credit card required upfront."
        },
        {
            question: "How does the AI email writer work?",
            answer: "Our AI analyzes the target store's products, social media, and tech stack to write personalized emails. It's powered by GPT-4 and trained on 10,000+ successful cold emails."
        }
    ];

    return (
        <section className="py-24 relative bg-slate-950">
            <div className="max-w-3xl mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Frequently Asked Questions</h2>
                    <p className="text-slate-400 text-lg">Everything you need to know about LeadPulse.</p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, i) => (
                        <div
                            key={i}
                            className="rounded-xl bg-slate-900/50 border border-white/10 overflow-hidden transition-all duration-300 hover:border-primary/30"
                        >
                            <button
                                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                                className="w-full px-6 py-4 flex items-center justify-between text-left"
                            >
                                <span className="font-semibold text-white pr-4">{faq.question}</span>
                                <ChevronDown
                                    className={cn(
                                        "w-5 h-5 text-slate-400 transition-transform duration-300 flex-shrink-0",
                                        openIndex === i && "rotate-180"
                                    )}
                                />
                            </button>

                            <div
                                className={cn(
                                    "overflow-hidden transition-all duration-300",
                                    openIndex === i ? "max-h-96" : "max-h-0"
                                )}
                            >
                                <div className="px-6 pb-4 text-slate-400 leading-relaxed">
                                    {faq.answer}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <p className="text-slate-500 mb-4">Still have questions?</p>
                    <a
                        href="mailto:support@leadpulse.ai"
                        className="text-primary hover:text-primary font-semibold"
                    >
                        Contact our support team →
                    </a>
                </div>
            </div>
        </section>
    );
};
