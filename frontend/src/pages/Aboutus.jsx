import React from "react";
import { BookOpen, FileText, ClipboardList, Search } from "lucide-react";
import Navigate from "../component/Nav";
import Footer from "../component/Footer";

const features = [
  {
    title: "Access to Handouts",
    desc: "Students can easily view and download subject-wise handouts uploaded by the admin or instructor. These are organized per course and chapter for quick reference.",
    icon: FileText,
  },
  {
    title: "Books and Study Material Links",
    desc: "Curated links to textbooks, reference books, and online study resources are available to help students deepen their understanding of the subjects.",
    icon: BookOpen,
  },
  {
    title: "Assignments and Practice Questions",
    desc: "Assignments for different subjects are uploaded regularly. Students can download them for practice and submission purposes.",
    icon: ClipboardList,
  },
  {
    title: "Smart Search Feature",
    desc: "A powerful search bar allows students to search for specific handouts, books, or assignments across all subjects and semesters in one place.",
    icon: Search,
  },
];

function About({ showNav = true }) {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-gray-300 transition-colors duration-300">
      {showNav && <Navigate />}
      <section className="bg-[rgb(30,30,32)] dark:bg-gray-900 text-white dark:text-gray-200 transition-colors duration-300 py-16 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold">About Us</h1>
            <div className="w-20 h-1 bg-green-400 mx-auto mt-3 rounded-full"></div>
          </div>

          <p className="max-w-3xl mx-auto mt-6 text-center text-gray-200 leading-relaxed">
            Welcome to University Handout and Resource Management, a comprehensive
            platform designed to simplify access to essential study materials for
            software engineering students. Our goal is to empower students with
            the tools they need to succeed by providing a centralized repository
            of resources such as lecture handouts, textbooks, tutorials, coding
            exercises, and project guides. The platform is designed to cater to
            diverse academic needs, offering features like organized content
            categories, a powerful search functionality, and user-friendly
            navigation. Additionally, we promote collaboration through interactive
            discussion forums where students can share insights, ask questions,
            and connect with peers.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
            <img
              src="/images/girl.png"
              alt="Student studying with course materials"
              className="w-full h-52 object-cover rounded-xl shadow-lg border border-white/10"
            />
            <img
              src="/images/imagee.png"
              alt="Software engineering books and notes"
              className="w-full h-52 object-cover rounded-xl shadow-lg border border-white/10"
            />
            <img
              src="/images/image.png"
              alt="University learning resources"
              className="w-full h-52 object-cover rounded-xl shadow-lg border border-white/10"
            />
          </div>
        </div>
      </section>

      <section className="container mx-auto max-w-6xl px-6 py-16">
        <div className="text-center mb-12">
          <p className="text-black dark:text-white text-2xl md:text-3xl font-bold">
            WELCOME TO OUR WEBSITE
          </p>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Everything you need for your software engineering studies in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="group p-8 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <div className="flex items-start space-x-5">
                  <div className="bg-green-500 text-white p-4 rounded-xl shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <Icon size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-semibold mb-2 text-gray-900 dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default About;
