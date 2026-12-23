import {
  Rocket,
  Code2,
  Users,
  GraduationCap,
  Database,
  Monitor,
} from "lucide-react";

import "./About.css";

const teamMembers = [
  {
    name: "Gabani Swet",
    role: "Full Stack Developer",
    image: "../../../Private/swet.png",
    description:
      "Worked on the development and integration of the IdeaDock platform and backend functionality, APIs, database operations, and server logic.",
    skills: ["React", "Node.js", "MongoDB", "Express", "JavaScript", "CSS"],
  },
  {
    name: "Bhadani Rushank",
    role: "Frontend Developer",
    image: "../../../Private/rushank.png",
    description:
      "Worked on the frontend interface, responsive design, and user experience.",
    skills: ["React", "JavaScript", "CSS"],
  },
  {
    name: "Gadhiya Krishna",
    role: "Tester & QA",
    image: "../../../Private/krishna.png",
    description:
      "Worked on testing the platform, identifying bugs, and ensuring the quality of the application.",
    skills: ["Node.js", "Express", "MongoDB", "Testing"],
  },
];

const technologies = [
  {
    title: "Frontend",
    icon: Code2,
    description: "React.js, JavaScript, HTML, CSS",
  },
  {
    title: "Backend",
    icon: Database,
    description: "Node.js, Express.js, Socket.IO",
  },
  {
    title: "Database",
    icon: Database,
    description: "MongoDB, Mongoose",
  },
  {
    title: "Development",
    icon: Rocket,
    description: "Git, GitHub, REST APIs, JWT",
  },
];

export default function About() {
  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-badge">
          <GraduationCap className="about-badge-icon" />
          <span>COLLEGE MINOR PROJECT</span>
        </div>

        <h1>
          IdeaDock
          <br />
          <span>Connecting Talent & Companies.</span>
        </h1>

        <p>
          A recruitment and team collaboration platform designed to connect
          individuals with professional opportunities and help companies build
          and manage productive teams.
        </p>
      </section>

      {/* Project information */}
      <section className="project-info-section">
        <div className="about-section-label">
          <GraduationCap size={15} />
          PROJECT INFORMATION
        </div>

        <div className="project-info-grid">
          <div className="project-info-card">
            <span className="project-info-number">01</span>
            <span className="project-info-label">PROJECT</span>
            <h3>IdeaDock</h3>
            <p>College Minor Project</p>
          </div>

          <div className="project-info-card">
            <span className="project-info-number">02</span>
            <span className="project-info-label">COURSE</span>
            <h3>BCA</h3>
            <p>Computer Applications</p>
          </div>

          <div className="project-info-card">
            <span className="project-info-number">03</span>
            <span className="project-info-label">PROJECT TYPE</span>
            <h3>Web Application</h3>
            <p>Full Stack Development</p>
          </div>

          <div className="project-info-card">
            <span className="project-info-number">04</span>
            <span className="project-info-label">TEAM</span>
            <h3>{teamMembers.length} Members</h3>
            <p>Student Development Team</p>
          </div>
        </div>
      </section>

      {/* About the project */}
      <section className="about-platform">
        <div className="about-section-label">
          <Code2 size={15} />
          ABOUT THE PROJECT
        </div>

        <div className="about-platform-grid">
          <div>
            <h2>
              More than a
              <br />
              college project.
            </h2>
          </div>

          <div>
            <p>
              IdeaDock is a full-stack web application developed as a college
              minor project. It provides a common platform where individuals can
              discover jobs and companies can manage recruitment.
            </p>

            <p>
              Verified companies can publish job opportunities, review
              applications and select candidates. Accepted applicants can become
              members of approved team workspaces.
            </p>

            <p>
              The platform also provides workspace communication, task
              assignment, progress tracking and team membership management.
            </p>
          </div>
        </div>
      </section>

      {/* Project objective */}
      <section className="about-why">
        <div className="about-section-label">
          <Users size={15} />
          PROJECT OBJECTIVE
        </div>

        <div className="about-why-card">
          <div className="about-number">01</div>

          <div>
            <h2>Why we built IdeaDock</h2>

            <p>
              Finding suitable professional opportunities and managing
              recruitment can require multiple separate tools and communication
              channels.
            </p>

            <p>
              IdeaDock brings recruitment and team collaboration together,
              allowing companies and individuals to manage their professional
              activities in one place.
            </p>

            <div className="objective-list">
              <div>
                <span>01</span>
                Discover jobs and internships
              </div>

              <div>
                <span>02</span>
                Connect with verified companies
              </div>

              <div>
                <span>03</span>
                Manage recruitment and applications
              </div>

              <div>
                <span>04</span>
                Collaborate through team workspaces
              </div>

              <div>
                <span>05</span>
                Assign tasks and monitor progress
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technologies */}
      <section className="technology-section">
        <div className="about-section-label">
          <Monitor size={15} />
          TECHNOLOGIES USED
        </div>

        <div className="technology-grid">
          {technologies.map((technology) => {
            const Icon = technology.icon;

            return (
              <div className="technology-card" key={technology.title}>
                <div className="technology-icon">
                  <Icon size={20} />
                </div>

                <h3>{technology.title}</h3>
                <p>{technology.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Development team */}
      <section className="creator-section">
        <div className="about-section-label">
          <Users size={15} />
          MEET THE TEAM
        </div>

        <p className="team-intro">
          IdeaDock was developed by a team of {teamMembers.length} students as
          part of their college minor project.
        </p>

        <div className="team-grid">
          {teamMembers.map((member) => (
            <div className="team-card" key={member.name}>
              <div className="team-image-wrapper">
                <img
                  src={member.image}
                  alt={member.name}
                  className="team-image"
                />
              </div>

              <div className="team-content">
                <div className="creator-role">{member.role}</div>

                <h2>{member.name}</h2>

                <p className="creator-description">{member.description}</p>

                <div className="creator-skills">
                  {member.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project outcome */}
      <section className="outcome-section">
        <div className="about-section-label">
          <Rocket size={15} />
          PROJECT OUTCOME
        </div>

        <div className="outcome-card">
          <div className="outcome-number">04</div>

          <div>
            <h2>Learning through development.</h2>

            <p>
              Developing IdeaDock gave our team practical experience in frontend
              development, backend development, database management,
              authentication, API integration, real-time communication, access
              control, UI design and collaborative software development.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
