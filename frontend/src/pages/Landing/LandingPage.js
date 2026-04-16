import React from 'react';
import { Link } from 'react-router-dom';
import ApplicationFlow from './ApplicationFlow';

const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`${className}`}>
    {children}
  </section>
);

const Nav = () => {
  const [open, setOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState('home');
  const [atTop, setAtTop] = React.useState(true);

  React.useEffect(() => {
    const handleScroll = () => {
      setAtTop(window.scrollY < 20);
      const sections = [
        'home',
        'modules',
        'application-flow',
        'analytics',
        'contact',
      ];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial state
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${atTop ? 'bg-transparent' : 'bg-black'}`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Brand */}
          <a href="#home" className="flex items-center group">
            <img
              src="/images/logo-horizontal.png"
              alt="PoultryPro360 Logo"
              className="h-12 w-auto group-hover:opacity-80 transition-opacity duration-200"
            />
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center space-x-8">
            {[
              ['Dashboard', '#home', 'home'],
              ['Modules', '#modules', 'modules'],
              ['How It Works', '#application-flow', 'application-flow'],
              ['Analytics', '#analytics', 'analytics'],
              ['Contact', '#contact', 'contact'],
            ].map(([label, href, section]) => (
              <a
                key={label}
                href={href}
                className={`text-sm font-medium transition-colors duration-200 relative ${
                  activeSection === section
                    ? 'text-[#fdbd0a]'
                    : 'text-white hover:text-[#fdbd0a]'
                }`}
              >
                {label}
                {activeSection === section && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-brand-yellow rounded-full" />
                )}
              </a>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <a
              href="/login"
              className="text-sm font-medium transition-colors duration-200 text-white hover:text-[#fdbd0a]"
            >
              Log in
            </a>
            <Link
              to="/register"
              className="inline-flex items-center px-4 py-2 text-sm font-medium bg-brand-yellow hover:bg-orange-500 rounded-lg transition-colors duration-200"
              style={{ color: 'white' }}
            >
              Get Started
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            aria-label="Open menu"
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center transition-colors duration-200 text-white hover:text-[#fdbd0a]"
            onClick={() => setOpen(v => !v)}
          >
            <div className="flex flex-col gap-1">
              <span
                className={`block h-0.5 w-4 rounded bg-current transition-all duration-200 ${open ? 'translate-y-1.5 rotate-45' : ''}`}
              />
              <span
                className={`block h-0.5 w-4 rounded bg-current transition-all duration-200 ${open ? 'opacity-0' : 'opacity-100'}`}
              />
              <span
                className={`block h-0.5 w-4 rounded bg-current transition-all duration-200 ${open ? '-translate-y-1.5 -rotate-45' : ''}`}
              />
            </div>
          </button>
        </div>

        {/* Mobile panel */}
        {open && (
          <div className="lg:hidden border-t border-gray-100 bg-white">
            <div className="px-6 py-4 flex flex-col space-y-3 text-sm">
              {[
                ['Dashboard', '#home', 'home'],
                ['Modules', '#modules', 'modules'],
                ['How It Works', '#application-flow', 'application-flow'],
                ['Analytics', '#analytics', 'analytics'],
                ['Contact', '#contact', 'contact'],
              ].map(([label, href, section]) => (
                <a
                  key={label}
                  href={href}
                  className={`font-medium transition-colors duration-200 ${
                    activeSection === section
                      ? 'text-dark'
                      : 'text-gray-600 hover:text-dark'
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              ))}
              <div className="flex flex-col space-y-3 mt-4 pt-4 border-t border-gray-100">
                <a
                  href="/login"
                  className="font-medium text-gray-600 hover:text-dark transition-colors duration-200"
                  onClick={() => setOpen(false)}
                >
                  Log in
                </a>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-brand-yellow hover:bg-orange-500 rounded-lg transition-colors duration-200"
                  style={{ color: 'white' }}
                  onClick={() => setOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

const Hero = () => (
  <Section id="home" className="relative overflow-hidden pt-0">
    {/* Background Image Layer (blur + scale) */}
    <div
      className="absolute inset-0"
      style={{
        backgroundImage: "url('/images/background-hero.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        filter: 'blur(4px)',
        transform: 'scale(1.05)',
      }}
      aria-hidden="true"
    />
    {/* Dark overlay for text readability */}
    <div className="absolute inset-0 bg-black/45" aria-hidden="true" />
    {/* Background Elements */}
    <div className="absolute inset-0">
      <div className="absolute top-20 right-20 h-96 w-96 rounded-full bg-brand-yellow/10 blur-3xl" />
      <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-dark/5 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-orange-500/5 blur-2xl" />
    </div>

    <div className="mx-auto max-w-8xl px-6 lg:px-8 relative z-10 py-6">
      <div className="grid lg:grid-cols-5 gap-8 items-center min-h-screen">
        {/* Left Content - Takes 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Category Badge */}
          <div className="text-sm font-medium text-white uppercase tracking-wider">
            Poultry Management
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-white">
            The New Way To Manage
            <span className="block text-brand-yellow">Poultry Operations</span>
          </h1>

          {/* Description */}
          <p className="text-lg text-white max-w-lg">
            Centralize purchases, sales, expenses, and analytics. Automate
            ledgers and get real-time insights.
          </p>

          {/* CTA Buttons */}
          <div className="flex gap-4">
            <Link
              to="/register"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold rounded-lg bg-gradient-to-r from-brand-yellow to-orange-500 text-black shadow-lg hover:shadow-xl hover:text-white transform hover:-translate-y-0.5 hover:scale-[1.02] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-yellow"
            >
              Get Started
            </Link>
            <a
              href="#modules"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold rounded-lg text-white border border-white/80 hover:bg-white hover:text-black hover:shadow-lg transform hover:-translate-y-0.5 hover:scale-[1.02] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/70"
            >
              Our Demo
            </a>
          </div>
        </div>

        {/* Right Content - Single Clean Image */}
        <div className="lg:col-span-3 relative h-full">
          {/* Single Dashboard Image */}
          <div className="absolute inset-0 flex items-center justify-center py-0 px-0">
            <img
              src="/images/poultrypro-hero.png"
              alt="PoultryPro360 Dashboard"
              className="w-[90%] h-[90%] max-w-[1100px] max-h-[700px] object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  </Section>
);

const Modules = () => (
  <Section
    id="modules"
    className="bg-gradient-to-br from-gray-50 via-white to-gray-50 mt-2 py-12"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-16">
        <h2 className="text-4xl sm:text-5xl font-bold text-dark mb-4">
          Everything you need
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          From purchases to profit & loss — in one place.
        </p>
      </div>

      {/* Modules Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {[
          {
            title: 'Purchases',
            desc: 'Vendors, bills, payments, and ledger automation',
            icon: 'P',
            image: '/images/storyset/purchases.svg',
            color: 'from-blue-500 to-blue-600',
            bgColor: 'bg-blue-50',
          },
          {
            title: 'Sales',
            desc: 'Customers, invoices, receipts, and profit tracking',
            icon: 'S',
            image: '/images/storyset/sales.svg',
            color: 'from-green-500 to-green-600',
            bgColor: 'bg-green-50',
          },
          {
            title: 'Expenses',
            desc: 'Budgeting, categories, and attachments',
            icon: 'E',
            image: '/images/storyset/expenses.svg',
            color: 'from-red-500 to-red-600',
            bgColor: 'bg-red-50',
          },
          {
            title: 'Reports',
            desc: 'Cash flow, P&L, dashboard KPIs',
            icon: 'R',
            image: '/images/storyset/reports.svg',
            color: 'from-purple-500 to-purple-600',
            bgColor: 'bg-purple-50',
          },
          {
            title: 'Users',
            desc: 'Roles and permissions',
            icon: 'U',
            image: '/images/storyset/users.svg',
            color: 'from-orange-500 to-orange-600',
            bgColor: 'bg-orange-50',
          },
          {
            title: 'Vehicles',
            desc: 'Transport logs and costs',
            icon: 'V',
            image: '/images/storyset/vehicles.svg',
            color: 'from-teal-500 to-teal-600',
            bgColor: 'bg-teal-50',
          },
        ].map((module, index) => (
          <div
            key={module.title}
            className="group relative overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105 min-h-[240px]"
          >
            {/* Background Image (larger) */}
            <div
              className="absolute top-4 right-4 w-40 h-40 bg-contain bg-center bg-no-repeat opacity-8 group-hover:opacity-15 transition-opacity duration-500"
              style={{ backgroundImage: `url('${module.image}')` }}
            />

            {/* Gradient Overlay */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${module.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
            />

            {/* Content - add right padding to avoid overlap with decorative image */}
            <div className="relative z-10 p-8 pr-40 md:pr-48 h-full flex flex-col">
              {/* Removed initial letter icon */}

              {/* Title */}
              <h3 className="text-xl font-bold text-dark mb-3 group-hover:text-brand-yellow transition-colors duration-300">
                {module.title}
              </h3>

              {/* Description */}
              <p className="text-gray-600 flex-grow group-hover:text-gray-800 transition-colors duration-300">
                {module.desc}
              </p>

              {/* Hover Arrow removed */}
            </div>

            {/* Shine Effect */}
            <div className="absolute inset-0 -top-10 -left-10 w-20 h-20 bg-gradient-to-r from-transparent via-white/20 to-transparent transform rotate-45 opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500" />
          </div>
        ))}
      </div>
    </div>
  </Section>
);

// ApplicationFlow component is now imported from separate file

const Analytics = () => {
  const [visibleCharts, setVisibleCharts] = React.useState({
    barChart: false,
    pieCharts: false,
    floatingCards: false,
  });

  React.useEffect(() => {
    const handleScroll = () => {
      const analyticsSection = document.getElementById('analytics');
      if (analyticsSection) {
        const rect = analyticsSection.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

        if (isVisible) {
          setTimeout(
            () => setVisibleCharts(prev => ({ ...prev, barChart: true })),
            200
          );
          setTimeout(
            () => setVisibleCharts(prev => ({ ...prev, pieCharts: true })),
            600
          );
          setTimeout(
            () => setVisibleCharts(prev => ({ ...prev, floatingCards: true })),
            1000
          );
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on mount
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <Section
      id="analytics"
      className="relative overflow-hidden text-white py-4 mb-16"
    >
      {/* Wave Design at Top (single crest-trough wave) */}
      <div className="absolute -top-1 left-0 w-full h-48 overflow-hidden pointer-events-none">
        <svg
          className="absolute top-0 left-0 w-full h-full"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          {/* Black wave fill so section background follows the curve */}
          <path
            d="M0,30 C 200,95 500,0 800,55 C 980,88 1120,30 1200,40 L1200,120 L0,120 Z"
            fill="#000000"
          />
        </svg>
      </div>

      {/* Solid black background for entire section */}
      <div className="absolute inset-0 bg-black" aria-hidden="true" />
      {/* Background Pattern overlays */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20"></div>
        <div className="absolute top-20 right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 pt-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h2
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ color: '#fdbd0a' }}
          >
            Real-time Analytics
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Track KPIs like revenue, expenses, and vendor outstanding with
            interactive charts and insights.
          </p>
        </div>

        {/* Analytics Dashboard */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">Powerful Insights</h3>
              <p className="text-gray-300 text-lg">
                Get real-time data visualization with interactive charts and
                comprehensive reports.
              </p>
            </div>

            {/* Feature List */}
            <div className="space-y-4">
              {[
                { icon: '📊', text: 'Profit & loss with drill-down analysis' },
                { icon: '💰', text: 'Cash flow and category trends' },
                { icon: '📈', text: 'Interactive charts and graphs' },
                { icon: '📱', text: 'Download to Excel/PDF formats' },
                { icon: '🔍', text: 'Advanced filtering and search' },
                { icon: '⚡', text: 'Real-time data updates' },
              ].map((feature, index) => (
                <div key={index} className="flex items-center space-x-3 group">
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </span>
                  <span className="text-gray-300 group-hover:text-white transition-colors duration-300">
                    {feature.text}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="pt-4">
              <a
                href="#contact"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-brand-yellow to-orange-500 font-semibold rounded-lg hover:from-orange-500 hover:to-brand-yellow transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                style={{ color: 'black' }}
              >
                View Analytics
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

          {/* Right Content - Charts & Graphs */}
          <div className="relative">
            {/* Main Chart Container */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
              {/* Chart Header */}
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-semibold text-white">
                  Revenue Analytics
                </h4>
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="space-y-4 mb-6">
                {[
                  { label: 'Jan', value: 85, color: 'bg-green-500' },
                  { label: 'Feb', value: 92, color: 'bg-blue-500' },
                  { label: 'Mar', value: 78, color: 'bg-purple-500' },
                  { label: 'Apr', value: 95, color: 'bg-pink-500' },
                  { label: 'May', value: 88, color: 'bg-yellow-500' },
                  { label: 'Jun', value: 96, color: 'bg-indigo-500' },
                ].map((bar, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <span className="text-sm text-gray-400 w-8">
                      {bar.label}
                    </span>
                    <div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full ${bar.color} rounded-full transition-all duration-1000 ${
                          visibleCharts.barChart ? 'animate-pulse' : ''
                        }`}
                        style={{
                          width: visibleCharts.barChart
                            ? `${bar.value}%`
                            : '0%',
                          transitionDelay: `${index * 200}ms`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm text-white font-medium">
                      {bar.value}%
                    </span>
                  </div>
                ))}
              </div>

              {/* Pie Chart */}
              <div
                className={`grid grid-cols-2 gap-4 transition-all duration-1000 ${
                  visibleCharts.pieCharts
                    ? 'opacity-100 transform translate-y-0'
                    : 'opacity-0 transform translate-y-4'
                }`}
              >
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-2 relative">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-green-500 to-blue-500"></div>
                    <div className="absolute inset-2 rounded-full bg-gray-900 flex items-center justify-center">
                      <span className="text-white font-bold">68%</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">Revenue</p>
                </div>
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-2 relative">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    <div className="absolute inset-2 rounded-full bg-gray-900 flex items-center justify-center">
                      <span className="text-white font-bold">32%</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">Expenses</p>
                </div>
              </div>
            </div>

            {/* Floating Cards */}
            <div
              className={`absolute -top-4 -right-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl p-4 shadow-xl transition-all duration-1000 ${
                visibleCharts.floatingCards
                  ? 'opacity-100 transform translate-y-0 scale-100'
                  : 'opacity-0 transform translate-y-4 scale-95'
              }`}
            >
              <div className="text-white">
                <div className="text-2xl font-bold">₹68,638</div>
                <div className="text-sm opacity-90">Total Revenue</div>
              </div>
            </div>

            <div
              className={`absolute -bottom-4 -left-4 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl p-4 shadow-xl transition-all duration-1000 delay-300 ${
                visibleCharts.floatingCards
                  ? 'opacity-100 transform translate-y-0 scale-100'
                  : 'opacity-0 transform translate-y-4 scale-95'
              }`}
            >
              <div className="text-white">
                <div className="text-2xl font-bold">+12.5%</div>
                <div className="text-sm opacity-90">Growth Rate</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};

const Pricing = () => (
  <Section id="pricing" className="bg-white">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-16">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-dark mb-3">
          Simple Pricing
        </h2>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">
          Choose the plan that fits your business needs.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            name: 'Starter',
            subtitle: 'For small farms',
            price: '₹0',
            period: 'forever',
            features: [
              'Unlimited categories',
              'Manual backups',
              'Basic support',
              'Up to 5 users',
            ],
            popular: false,
          },
          {
            name: 'Pro',
            subtitle: 'Most popular',
            price: '₹999',
            period: 'per month',
            features: [
              'All modules',
              'File uploads',
              'Advanced reports',
              'Priority support',
              'Up to 25 users',
              'API access',
            ],
            popular: true,
          },
          {
            name: 'Enterprise',
            subtitle: 'For scale',
            price: 'Custom',
            period: 'contact us',
            features: [
              'SLA support',
              'SSO integration',
              'Custom reports',
              'Dedicated support',
              'Unlimited users',
              'Custom integrations',
            ],
            popular: false,
          },
        ].map((plan, i) => (
          <div
            key={plan.name}
            className={`relative group rounded-lg p-6 transition-all duration-300 hover:shadow-lg flex flex-col h-full ${
              plan.popular
                ? 'bg-white border-2 border-brand-yellow shadow-md'
                : 'bg-white border border-gray-200 hover:border-gray-300'
            }`}
          >
            {/* Popular Badge */}
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <div className="bg-brand-yellow text-black px-4 py-1 rounded-full text-xs font-semibold">
                  Most Popular
                </div>
              </div>
            )}

            {/* Plan Header */}
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-dark mb-1">{plan.name}</h3>
              <p className="text-sm text-gray-600">{plan.subtitle}</p>
            </div>

            {/* Pricing */}
            <div className="text-center mb-6">
              <div className="flex items-baseline justify-center">
                <span className="text-3xl font-bold text-dark">
                  {plan.price}
                </span>
                {plan.period !== 'forever' && plan.period !== 'contact us' && (
                  <span className="text-gray-600 ml-1 text-sm">
                    /{plan.period}
                  </span>
                )}
              </div>
              {plan.period === 'forever' && (
                <p className="text-green-600 text-sm font-medium mt-1">
                  Free forever
                </p>
              )}
              {plan.period === 'contact us' && (
                <p className="text-gray-600 text-sm mt-1">
                  Contact for pricing
                </p>
              )}
            </div>

            {/* Features */}
            <ul className="space-y-3 mb-6">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded-full bg-brand-yellow flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-2.5 h-2.5 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            {/* CTA Button pinned to bottom */}
            <div className="text-center mt-auto">
              <a
                href="#"
                className={`inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  plan.popular
                    ? 'bg-brand-yellow text-black hover:bg-orange-500'
                    : 'bg-gray-800 text-white hover:bg-gray-900'
                }`}
                style={{ color: plan.popular ? 'black' : 'white' }}
              >
                {plan.period === 'contact us' ? 'Contact Sales' : 'Get Started'}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  </Section>
);

const Contact = () => (
  <Section id="contact" className="bg-white py-12">
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-dark mb-3">
          Get in Touch
        </h2>
        <p className="text-gray-600 max-w-lg mx-auto">
          Ready to transform your poultry business? Let's discuss how we can
          help you succeed.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Side - Contact Info */}
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-5">
            <h3 className="text-lg font-bold text-dark mb-4">
              Contact Information
            </h3>

            {/* Email */}
            <div className="flex items-center space-x-3 group mb-4">
              <div className="w-8 h-8 bg-brand-yellow/10 rounded-lg flex items-center justify-center group-hover:bg-brand-yellow/20 transition-colors duration-300">
                <svg
                  className="w-4 h-4 text-brand-yellow"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-dark text-sm">Email Us</h4>
                <p className="text-brand-yellow font-medium text-sm">
                  hello@poultrypro360.com
                </p>
                <p className="text-gray-500 text-xs">
                  We'll respond within 24 hours
                </p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-center space-x-3 group mb-4">
              <div className="w-8 h-8 bg-brand-yellow/10 rounded-lg flex items-center justify-center group-hover:bg-brand-yellow/20 transition-colors duration-300">
                <svg
                  className="w-4 h-4 text-brand-yellow"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-dark text-sm">Call Us</h4>
                <p className="text-brand-yellow font-medium text-sm">
                  +91 98765 43210
                </p>
                <p className="text-gray-500 text-xs">Mon-Fri 9AM-6PM IST</p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-center space-x-3 group">
              <div className="w-8 h-8 bg-brand-yellow/10 rounded-lg flex items-center justify-center group-hover:bg-brand-yellow/20 transition-colors duration-300">
                <svg
                  className="w-4 h-4 text-brand-yellow"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-dark text-sm">Visit Us</h4>
                <p className="text-brand-yellow font-medium text-sm">
                  123 Business Park
                </p>
                <p className="text-gray-500 text-xs">
                  Mumbai, Maharashtra 400001, India
                </p>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-gray-50 rounded-xl p-5">
            <h4 className="font-semibold text-dark mb-3 text-sm">Follow Us</h4>
            <div className="flex space-x-3">
              {[
                {
                  name: 'Twitter',
                  icon: 'M22.46 6c-.77.35-1.6.58-2.46.69a4.17 4.17 0 0 0 1.83-2.3 8.36 8.36 0 0 1-2.64 1.01A4.15 4.15 0 0 0 16.1 4c-2.3 0-4.16 1.9-4.16 4.24 0 .33.03.64.1.94A11.8 11.8 0 0 1 3.15 5.15a4.3 4.3 0 0 0-.57 2.13c0 1.47.73 2.77 1.84 3.53-.68-.02-1.31-.21-1.86-.52v.05c0 2.05 1.42 3.76 3.3 4.15-.35.1-.72.15-1.1.15-.27 0-.53-.03-.78-.08.53 1.74 2.08 3.01 3.9 3.05A8.34 8.34 0 0 1 2 19.54 11.77 11.77 0 0 0 8.29 21c7.55 0 11.68-6.38 11.68-11.9 0-.18 0-.36-.01-.53A8.5 8.5 0 0 0 22.46 6z',
                },
                {
                  name: 'LinkedIn',
                  icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
                },
                {
                  name: 'Facebook',
                  icon: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
                },
              ].map(social => (
                <a
                  key={social.name}
                  href="#"
                  className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center hover:bg-brand-yellow/10 transition-colors duration-300 group"
                >
                  <svg
                    className="w-4 h-4 text-gray-600 group-hover:text-brand-yellow"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d={social.icon} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side - Contact Form */}
        <div className="bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-bold text-dark mb-4">
            Send us a Message
          </h3>
          <form className="space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition-colors duration-200 text-sm"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition-colors duration-200 text-sm"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition-colors duration-200 text-sm"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition-colors duration-200 text-sm"
                placeholder="Your Company Name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition-colors duration-200 text-sm">
                <option>General Inquiry</option>
                <option>Sales Question</option>
                <option>Technical Support</option>
                <option>Partnership</option>
                <option>Other</option>
              </select>
            </div>
{/*  */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                rows={3}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition-colors duration-200 resize-none text-sm"
                placeholder="Tell us about your poultry business and how we can help..."
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-brand-yellow to-orange-500 text-black font-semibold py-2.5 px-4 rounded-lg hover:from-orange-500 hover:to-brand-yellow transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl text-sm"
              style={{ color: 'black' }}
            >
              Send Message
              <svg
                className="ml-2 w-4 h-4 inline"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  </Section>
);

const Footer = () => (
  <footer className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
    {/* Background Pattern */}
    <div className="absolute inset-0 opacity-5">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-brand-yellow/10 via-transparent to-brand-yellow/5"></div>
      <div className="absolute top-10 right-10 w-64 h-64 bg-brand-yellow/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 left-10 w-48 h-48 bg-brand-yellow/5 rounded-full blur-3xl"></div>
    </div>

    <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Main Footer Content */}
      <div className="grid gap-8 lg:grid-cols-4 md:grid-cols-2">
        {/* Brand Section */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-yellow to-orange-500 flex items-center justify-center">
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white">PoultryPro360</span>
          </div>
          <p className="text-gray-300 text-lg max-w-md">
            Transform your poultry business with our comprehensive management
            solution. Streamline operations, boost productivity, and maximize
            profits.
          </p>
        </div>

        {/* Product Links */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Product</h3>
          <ul className="space-y-3">
            {[
              { name: 'Dashboard', href: '#dashboard' },
              { name: 'Modules', href: '#modules' },
              { name: 'Analytics', href: '#analytics' },
              { name: 'API', href: '#' },
            ].map(link => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="text-gray-300 hover:text-brand-yellow transition-colors duration-200 text-sm"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Company Links */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Company</h3>
          <ul className="space-y-3">
            {[
              { name: 'About Us', href: '#' },
              { name: 'Careers', href: '#' },
              { name: 'Contact', href: '#contact' },
              { name: 'Blog', href: '#' },
              { name: 'Support', href: '#' },
            ].map(link => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="text-gray-300 hover:text-brand-yellow transition-colors duration-200 text-sm"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Social Links */}
      <div className="mt-12 pt-8 border-t border-white/10">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <span className="text-gray-300 text-sm">Follow us:</span>
            <div className="flex gap-3">
              {[
                {
                  name: 'Twitter',
                  icon: 'M22.46 6c-.77.35-1.6.58-2.46.69a4.17 4.17 0 0 0 1.83-2.3 8.36 8.36 0 0 1-2.64 1.01A4.15 4.15 0 0 0 16.1 4c-2.3 0-4.16 1.9-4.16 4.24 0 .33.03.64.1.94A11.8 11.8 0 0 1 3.15 5.15a4.3 4.3 0 0 0-.57 2.13c0 1.47.73 2.77 1.84 3.53-.68-.02-1.31-.21-1.86-.52v.05c0 2.05 1.42 3.76 3.3 4.15-.35.1-.72.15-1.1.15-.27 0-.53-.03-.78-.08.53 1.74 2.08 3.01 3.9 3.05A8.34 8.34 0 0 1 2 19.54 11.77 11.77 0 0 0 8.29 21c7.55 0 11.68-6.38 11.68-11.9 0-.18 0-.36-.01-.53A8.5 8.5 0 0 0 22.46 6z',
                },
                {
                  name: 'LinkedIn',
                  icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
                },
                {
                  name: 'Facebook',
                  icon: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
                },
              ].map(social => (
                <a
                  key={social.name}
                  href="#"
                  className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-yellow/20 transition-all duration-300 group"
                >
                  <svg
                    className="w-5 h-5 text-gray-300 group-hover:text-brand-yellow"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d={social.icon} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-300">
            <a
              href="#"
              className="hover:text-brand-yellow transition-colors duration-200"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="hover:text-brand-yellow transition-colors duration-200"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="hover:text-brand-yellow transition-colors duration-200"
            >
              Cookie Policy
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-8 pt-6 border-t border-white/10 text-center">
        <p className="text-gray-400 text-sm">
          © {new Date().getFullYear()} PoultryPro360. All rights reserved. Made
          with ❤️ for poultry farmers worldwide.
        </p>
      </div>
    </div>
  </footer>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col font-sans text-neutral-900 bg-white">
      <Nav />
      <main className="flex-1">
        <Hero />
        <Modules />
        <ApplicationFlow />
        <Analytics />
        {/* <Pricing /> */}
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
