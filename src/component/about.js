import React, { useEffect, useState } from 'react';

function About() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('https://test.shahryarinfo.com/api/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        const data = await response.json();
        setCategories(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="container py-5 text-start">
      <h1 className="mb-4 ">About Us</h1>
      <p className="lead">
        <strong>Achieving Web Success, One Milestone at A Time</strong>
      </p>

      <p>
        CampusFin supports businesses to excel in the digital realm by providing state-of-the-art,
        scalable, and smart technology solutions. Since our inception in 2018, our focus has remained
        unchanged: helping businesses and learners grow through innovation, education, and leadership.
      </p>

      <p>
        Whether you're studying for a competitive exam or starting your crypto journey, we offer
        helpful and trustworthy resources. We’ve built lasting relationships with clients across the USA,
        UK, Pakistan, and Qatar—from startups to global businesses.
      </p>

      <hr />

      <h2 className="text-secondary mt-5">Our Message</h2>
      <p>
        We created this platform to bridge learning gaps and open new opportunities in both conventional
        careers and digital fields. From job exam preparation to crypto education, our content is
        reliable, useful, and career-focused.
      </p>
      <p>
        We pride ourselves in offering learning solutions that go beyond textbooks, evolving with time
        and individual needs—reaching users worldwide.
      </p>

      <hr />

      <h2 className="text-secondary mt-5">What We Offer</h2>

      <div className="mb-3">
        <h5>📘 MCQs That Encourage Self-Belief</h5>
        <p>
          Our MCQ collection aligns with PPSC, FPSC, NTS, and other authorities—designed to simulate real
          exams and build confidence.
        </p>
      </div>

      <div className="mb-3">
        <h5>📚 Expert Books for Higher Learning</h5>
        <p>
          Access well-crafted guides covering academics, test prep, and practical skills—each designed
          to be simple and valuable.
        </p>
      </div>

      <div className="mb-3">
        <h5>🎓 Helpful Learning Resources</h5>
        <p>
          Get quick notes and topic problems to make studying more engaging—whether at home or school.
        </p>
      </div>

      <div className="mb-3">
        <h5>₿ Cryptocurrency Made Easy</h5>
        <p>
          From beginner to pro, explore blockchain, crypto markets, and digital finance trends through
          our easy-to-follow tutorials.
        </p>
      </div>

      <hr />

      <h2 className="text-secondary mt-5">Our Idea Process</h2>
      <p>
        At CampusFin, we don’t just deliver code—we build around your vision, users, and goals. We offer
        transparent, collaborative partnerships that evolve with your needs.
      </p>

      <h2 className="text-secondary mt-4">Our Objective</h2>
      <p>
        Our goal is to help you stay competitive in the digital world by providing scalable, innovative
        solutions tailored to your growth.
      </p>

      <hr />

      <h2 className="text-secondary mt-5">Why CampusFin?</h2>
      <ul>
        <li><strong>Client-first service:</strong> Your satisfaction is our success.</li>
        <li><strong>Full project management:</strong> From planning to implementation, we manage it all.</li>
        <li><strong>Scalable infrastructure:</strong> We future-proof your system with tech upgrades.</li>
        <li><strong>Tech-driven focus:</strong> Cloud, analytics, AI, and automation at your service.</li>
        <li><strong>Beyond expectations:</strong> Trusted by long-term global partners.</li>
      </ul>

      <div className="mt-5">
        <h3 className="text">Let's Work Together for Success</h3>
        <p><strong>Contact Us:</strong> +92 336 4458 101</p>
        <p><strong>Email:</strong> <a href="mailto:Sales@campusfin.com">Sales@campusfin.com</a></p>
      </div>
    </div>
  );
}

export default About;
