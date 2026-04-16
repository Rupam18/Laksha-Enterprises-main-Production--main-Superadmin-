// ApplicationFlowEnhanced.jsx
import React from 'react';
import { motion } from 'framer-motion';

/* Image paths for the how it works section */
const IMAGES = {
  login: '/images/how-it-works/login-screen.png',
  dashboard: '/images/how-it-works/dashboard-overview.png',
  purchaseList: '/images/how-it-works/purchase-list.png',
  createPurchase: '/images/how-it-works/create-purchase.png',
  salesList: '/images/how-it-works/sales-list.png',
  dailyRetail: '/images/how-it-works/daily-retail.png',
};

/* simple animation presets */
const item = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1 },
};

const StepCard = ({
  index,
  title,
  text,
  src,
  accent = 'yellow',
  flip = false,
}) => {
  const accentColors = {
    yellow: {
      bg: 'from-yellow-400 to-orange-500',
      glow: 'from-yellow-400/30 to-orange-400/20',
      dot: 'bg-yellow-500',
    },
    green: {
      bg: 'from-green-400 to-emerald-500',
      glow: 'from-green-400/30 to-emerald-400/20',
      dot: 'bg-green-500',
    },
    blue: {
      bg: 'from-blue-400 to-cyan-500',
      glow: 'from-blue-400/30 to-cyan-400/20',
      dot: 'bg-blue-500',
    },
    purple: {
      bg: 'from-purple-400 to-pink-500',
      glow: 'from-purple-400/30 to-pink-400/20',
      dot: 'bg-purple-500',
    },
    teal: {
      bg: 'from-teal-400 to-cyan-500',
      glow: 'from-teal-400/30 to-cyan-400/20',
      dot: 'bg-teal-500',
    },
    indigo: {
      bg: 'from-indigo-400 to-purple-500',
      glow: 'from-indigo-400/30 to-purple-400/20',
      dot: 'bg-indigo-500',
    },
  };

  const colors = accentColors[accent] || accentColors.yellow;

  return (
    <motion.div
      variants={item}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`grid gap-12 lg:grid-cols-5 items-center ${flip ? 'lg:grid-flow-col-dense' : ''}`}
    >
      {/* Image column - takes 3 columns, larger focus */}
      <div
        className={`lg:col-span-3 relative group ${flip ? 'lg:col-start-3' : ''}`}
      >
        {/* Enhanced gradient glow */}
        <div
          className={`absolute -inset-4 rounded-3xl bg-gradient-to-r ${colors.glow} blur-2xl opacity-60 group-hover:opacity-80 transition-all duration-500`}
        />

        {/* Main image container */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-white border border-gray-100/50 group-hover:shadow-3xl transition-all duration-500">
          <img
            src={src}
            alt={title}
            loading="lazy"
            className="w-full h-auto object-cover block transform transition-all duration-700 group-hover:scale-[1.02]"
            style={{ minHeight: 400, maxHeight: 600 }}
          />

          {/* Floating step indicator */}
          <div
            className={`absolute top-6 left-6 w-14 h-14 rounded-2xl bg-gradient-to-r ${colors.bg} flex items-center justify-center shadow-lg`}
          >
            <span className="text-white font-bold text-xl">{index}</span>
          </div>

          {/* Subtle overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
      </div>

      {/* Text column - takes 2 columns, minimal text */}
      <div
        className={`lg:col-span-2 space-y-6 ${flip ? 'lg:col-start-1 lg:row-start-1' : ''}`}
      >
        <div>
          <h3 className="text-3xl font-bold text-gray-900 mb-3">{title}</h3>
          <p className="text-lg text-gray-600 leading-relaxed">{text}</p>
        </div>

        {/* Simple action button */}
        <div>
          <a
            href="/register"
            className={`inline-flex items-center px-6 py-3 bg-gradient-to-r ${colors.bg} text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300`}
          >
            Try Now
            <svg
              className="ml-2 w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </a>
        </div>
      </div>
    </motion.div>
  );
};

export default function ApplicationFlowEnhanced() {
  return (
    <section
      id="application-flow"
      className="relative bg-gradient-to-b from-white via-gray-50/30 to-white py-20 overflow-hidden"
    >
      {/* Background decorations */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-400/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-4">
              See It In Action
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Simple steps to transform your poultry business
            </p>
          </motion.div>
        </div>

        <div className="space-y-24">
          <StepCard
            index={1}
            title="Login & Start"
            text="Secure access to your poultry business dashboard with simple authentication."
            src={IMAGES.login}
            accent="yellow"
            flip={false}
          />

          <StepCard
            index={2}
            title="Business Dashboard"
            text="Real-time overview of sales, purchases, and profits with interactive charts."
            src={IMAGES.dashboard}
            accent="green"
            flip={true}
          />

          <StepCard
            index={3}
            title="Purchase Management"
            text="Track all purchases, vendors, and outstanding balances in one place."
            src={IMAGES.purchaseList}
            accent="blue"
            flip={false}
          />

          <StepCard
            index={4}
            title="Create Purchase"
            text="Easy form to record new purchases with auto-calculated totals."
            src={IMAGES.createPurchase}
            accent="purple"
            flip={true}
          />

          <StepCard
            index={5}
            title="Sales Tracking"
            text="Monitor wholesale and retail sales with profit analysis."
            src={IMAGES.salesList}
            accent="teal"
            flip={false}
          />

          <StepCard
            index={6}
            title="Daily Sales"
            text="Quick entry for daily retail transactions and revenue tracking."
            src={IMAGES.dailyRetail}
            accent="indigo"
            flip={true}
          />
        </div>

        {/* CTA */}
        <motion.div
          className="text-center mt-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 rounded-3xl blur-xl" />
            <div className="relative bg-gradient-to-r from-gray-50 to-white rounded-3xl p-10 shadow-xl border border-gray-100">
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                Ready to get started?
              </h3>
              <p className="text-gray-600 mb-8 text-lg">
                Join thousands of poultry businesses already using PoultryPro360
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/register"
                  className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Start Free Trial
                </a>
                <a
                  href="#contact"
                  className="px-8 py-4 border-2 border-gray-200 rounded-xl text-gray-700 font-semibold hover:border-yellow-400 hover:text-yellow-600 transition-all duration-300"
                >
                  Watch Demo
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
