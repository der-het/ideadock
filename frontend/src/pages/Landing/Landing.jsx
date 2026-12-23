import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import { motion } from "motion/react";

import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Users,
  ShieldCheck,
  MessageSquare,
  ClipboardList,
  Search,
  Sparkles,
  UserPlus,
  LayoutDashboard,
} from "lucide-react";

import "./Landing.css";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Job Opportunities",
    description:
      "Discover jobs and internships published by verified companies.",
  },
  {
    icon: ShieldCheck,
    title: "Company Verification",
    description:
      "Company accounts undergo administrator verification before recruitment.",
  },
  {
    icon: Users,
    title: "Recruitment Management",
    description:
      "Publish opportunities, review applicants and select suitable candidates.",
  },
  {
    icon: LayoutDashboard,
    title: "Team Workspaces",
    description:
      "Create dedicated workspaces for accepted applicants and team members.",
  },
  {
    icon: MessageSquare,
    title: "Team Communication",
    description:
      "Communicate through workspace group chats and authorized private messages.",
  },
  {
    icon: ClipboardList,
    title: "Task Management",
    description:
      "Assign responsibilities, set deadlines and review team progress.",
  },
];

const workflow = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create an Account",
    description:
      "Register as an individual or create a company account for verification.",
  },
  {
    step: "02",
    icon: Search,
    title: "Discover Opportunities",
    description:
      "Browse available jobs or publish recruitment opportunities as a verified company.",
  },
  {
    step: "03",
    icon: Users,
    title: "Recruit and Connect",
    description:
      "Submit applications, review candidates and accept suitable applicants.",
  },
  {
    step: "04",
    icon: LayoutDashboard,
    title: "Collaborate Together",
    description:
      "Join approved workspaces, communicate with your team and manage tasks.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

export default function Landing() {
  const { currentUser } = useApp();

  const dashboardPath =
    currentUser?.role === "admin"
      ? "/admin"
      : currentUser?.role === "company"
        ? "/company/dashboard"
        : "/dashboard";

  return (
    <div className="overflow-x-hidden min-h-screen bg-linear-to-b from-gray-50/50 via-white to-gray-50/30">
      {/* Hero section */}
      <section className="relative pt-12 pb-20 md:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 text-left space-y-6"
          >
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full text-xs font-semibold text-gray-800 border border-gray-200"
            >
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Recruitment & Team Collaboration
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight"
            >
              Find Opportunities.
              <span className="block text-indigo-700">Build Better Teams.</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg text-gray-500 max-w-xl leading-relaxed"
            >
              IdeaDock connects individuals with verified companies through job
              opportunities, recruitment management and collaborative team
              workspaces.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link
                to="/jobs"
                className="bg-black hover:bg-gray-900 text-white font-semibold px-6 py-3.5 rounded-full shadow-md flex items-center gap-2 transition-all"
              >
                Explore Jobs
                <ArrowRight size={18} />
              </Link>

              <Link
                to={currentUser ? dashboardPath : "/register"}
                className="bg-white border border-gray-200 hover:border-black font-semibold text-gray-700 px-6 py-3.5 rounded-full transition-colors"
              >
                {currentUser ? "Open Dashboard" : "Create Account"}
              </Link>
            </motion.div>
          </motion.div>

          {/* Hero image */}
          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-white p-2"
            >
              <img
                src="/landing-page.png"
                alt="IdeaDock recruitment and collaboration"
                className="rounded-2xl object-cover w-full aspect-4/3"
              />
            </motion.div>

            <div className="absolute -bottom-6 -left-6 bg-white border border-gray-100 p-4 rounded-2xl shadow-xl hidden sm:flex items-center gap-3">
              <div className="p-3 bg-green-50 rounded-xl text-green-600">
                <ShieldCheck size={22} />
              </div>

              <div>
                <p className="text-xs text-gray-500 font-semibold">
                  Company Accounts
                </p>

                <p className="font-bold text-gray-900">Admin Verified</p>
              </div>
            </div>

            <div className="absolute -top-6 -right-6 bg-white border border-gray-100 p-4 rounded-2xl shadow-xl hidden sm:flex items-center gap-3">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Users size={22} />
              </div>

              <div>
                <p className="text-xs text-gray-500 font-semibold">
                  Collaboration
                </p>

                <p className="font-bold text-gray-900">Team Workspaces</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform capabilities */}
      <section className="bg-white border-y border-gray-100 py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            "Verified Companies",
            "Job Applications",
            "Team Communication",
            "Task Management",
          ].map((label) => (
            <div key={label} className="font-bold text-gray-800">
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Platform Features
          </p>

          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900">
            Everything Your Team Needs
          </h2>

          <p className="text-gray-500 max-w-xl mx-auto">
            Manage recruitment and collaboration within a single platform.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="bg-white border border-gray-100 p-7 rounded-2xl shadow-sm"
              >
                <div className="inline-flex p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-5">
                  <Icon size={25} />
                </div>

                <h3 className="font-bold text-lg text-gray-900 mb-2">
                  {feature.title}
                </h3>

                <p className="text-sm text-gray-500 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Account types */}
      <section className="bg-gray-50 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Built for Individuals and Companies
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-3xl p-8">
              <Users className="text-indigo-600 mb-5" size={32} />

              <h3 className="text-2xl font-bold mb-3">For Individuals</h3>

              <p className="text-gray-500 mb-6">
                Build your professional profile, discover opportunities, apply
                for jobs and collaborate with your team.
              </p>

              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 font-semibold text-indigo-700"
              >
                Browse Opportunities
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="bg-white border border-gray-200 rounded-3xl p-8">
              <Building2 className="text-indigo-600 mb-5" size={32} />

              <h3 className="text-2xl font-bold mb-3">For Companies</h3>

              <p className="text-gray-500 mb-6">
                Register your company, complete verification, recruit candidates
                and manage your teams.
              </p>

              {!currentUser ? (
                <Link
                  to="/register/company"
                  className="inline-flex items-center gap-2 font-semibold text-indigo-700"
                >
                  Register Company
                  <ArrowRight size={16} />
                </Link>
              ) : currentUser.role === "company" ? (
                <Link
                  to="/company/dashboard"
                  className="inline-flex items-center gap-2 font-semibold text-indigo-700"
                >
                  Company Dashboard
                  <ArrowRight size={16} />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Platform Workflow
          </p>

          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900">
            How IdeaDock Works
          </h2>

          <p className="text-gray-500 max-w-xl mx-auto">
            From account registration to recruitment and teamwork.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {workflow.map((step) => {
            const Icon = step.icon;

            return (
              <div key={step.step} className="space-y-4">
                <div className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center font-bold">
                  {step.step}
                </div>

                <Icon size={25} className="text-indigo-600" />

                <h3 className="font-extrabold text-gray-900">{step.title}</h3>

                <p className="text-sm text-gray-500 leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to action */}
      <section className="px-4 pb-20 max-w-7xl mx-auto">
        <div className="bg-gray-900 text-white rounded-3xl p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Your Next Opportunity Starts Here
          </h2>

          <p className="text-gray-300 mb-8">
            Connect with companies and build productive professional teams.
          </p>

          <Link
            to={currentUser ? dashboardPath : "/register"}
            className="inline-flex items-center gap-2 bg-white text-black px-7 py-3.5 rounded-full font-bold"
          >
            {currentUser ? "Go to Dashboard" : "Get Started"}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
