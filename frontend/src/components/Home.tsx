import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="home-page">

      {/* ========================================
          NAVBAR
      ======================================== */}

      <nav className="home-navbar">

        <Link to="/" className="home-logo">
          <div className="home-logo-icon">
            M
          </div>

          <div>
            <strong>
              Market<span>IQ</span>
            </strong>

            <small>
              Marketing Intelligence
            </small>
          </div>
        </Link>


        <div className="home-nav-links">

          <a href="#features">
            Features
          </a>

          <a href="#analytics">
            Analytics
          </a>

          <a href="#insights">
            Insights
          </a>

          <a href="#about">
            About
          </a>

        </div>


        <div className="home-nav-actions">

          <Link
            to="/login"
            className="home-login"
          >
            Sign In
          </Link>

          <Link
            to="/register"
            className="home-register"
          >
            Get Started
          </Link>

        </div>

      </nav>


      {/* ========================================
          HERO SECTION
      ======================================== */}

      <section className="home-hero">

        <div className="hero-content">

          <div className="hero-badge">
            <span className="hero-badge-dot" />
            AI-Powered Marketing Intelligence
          </div>


          <h1>
            Turn Your Marketing Data
            <br />

            Into{" "}
            <span className="hero-gradient">
              Growth.
            </span>
          </h1>


          <p>
            MarketIQ brings your SEO, marketing,
            content and performance data together
            in one intelligent platform so you can
            make smarter decisions and grow faster.
          </p>


          <div className="hero-actions">

            <Link
              to="/register"
              className="hero-primary-button"
            >
              Start for Free
              <span>→</span>
            </Link>

            <Link
              to="/login"
              className="hero-secondary-button"
            >
              Sign In
            </Link>

          </div>


          <div className="hero-trust">

            <div className="trust-avatars">
              <span>A</span>
              <span>M</span>
              <span>R</span>
              <span>+</span>
            </div>

            <div>
              <strong>
                Built for modern marketers
              </strong>

              <p>
                Analyze. Optimize. Grow.
              </p>
            </div>

          </div>

        </div>


        {/* ========================================
            HERO DASHBOARD PREVIEW
        ======================================== */}

        <div className="hero-dashboard">

          <div className="dashboard-window">

            <div className="window-topbar">

              <div className="window-dots">
                <span />
                <span />
                <span />
              </div>

              <div className="window-title">
                MarketIQ Dashboard
              </div>

              <div className="window-status">
                ● Live
              </div>

            </div>


            <div className="preview-layout">

              {/* Preview Sidebar */}

              <div className="preview-sidebar">

                <div className="preview-logo">
                  M
                </div>

                <div className="preview-nav active">
                  <span>⌂</span>
                </div>

                <div className="preview-nav">
                  <span>⌕</span>
                </div>

                <div className="preview-nav">
                  <span>◈</span>
                </div>

                <div className="preview-nav">
                  <span>▤</span>
                </div>

                <div className="preview-nav">
                  <span>✦</span>
                </div>

              </div>


              {/* Preview Main */}

              <div className="preview-main">

                <div className="preview-header">

                  <div>
                    <h3>
                      Marketing Overview
                    </h3>

                    <p>
                      Performance at a glance
                    </p>
                  </div>

                  <div className="preview-date">
                    Last 30 days
                  </div>

                </div>


                {/* Preview Stats */}

                <div className="preview-stats">

                  <div className="preview-stat">

                    <span>
                      Website Traffic
                    </span>

                    <strong>
                      24.8K
                    </strong>

                    <small>
                      ↑ 12.5%
                    </small>

                  </div>


                  <div className="preview-stat">

                    <span>
                      Organic Traffic
                    </span>

                    <strong>
                      18.4K
                    </strong>

                    <small>
                      ↑ 8.4%
                    </small>

                  </div>


                  <div className="preview-stat">

                    <span>
                      Keywords
                    </span>

                    <strong>
                      1,284
                    </strong>

                    <small>
                      ↑ 15.2%
                    </small>

                  </div>


                  <div className="preview-stat">

                    <span>
                      Conversions
                    </span>

                    <strong>
                      3.8K
                    </strong>

                    <small>
                      ↑ 11.8%
                    </small>

                  </div>

                </div>


                {/* Preview Chart */}

                <div className="preview-chart-card">

                  <div className="preview-chart-header">

                    <div>
                      <strong>
                        Traffic Overview
                      </strong>

                      <span>
                        Visitors
                      </span>
                    </div>

                    <span>
                      30 Days
                    </span>

                  </div>


                  <div className="preview-chart">

                    <div className="preview-line line-one" />
                    <div className="preview-line line-two" />
                    <div className="preview-line line-three" />

                    <svg
                      viewBox="0 0 600 180"
                      preserveAspectRatio="none"
                    >

                      <defs>

                        <linearGradient
                          id="homeChartGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >

                          <stop
                            offset="0%"
                            stopColor="#6366f1"
                            stopOpacity="0.35"
                          />

                          <stop
                            offset="100%"
                            stopColor="#6366f1"
                            stopOpacity="0"
                          />

                        </linearGradient>

                      </defs>


                      <path
                        d="
                          M0 145
                          C35 135 55 138 85 120
                          C115 102 135 118 165 105
                          C195 92 215 105 245 82
                          C275 60 295 78 325 70
                          C355 62 375 75 405 52
                          C435 30 455 58 485 42
                          C515 25 545 35 600 12
                          L600 180
                          L0 180
                          Z
                        "
                        fill="url(#homeChartGradient)"
                      />


                      <path
                        d="
                          M0 145
                          C35 135 55 138 85 120
                          C115 102 135 118 165 105
                          C195 92 215 105 245 82
                          C275 60 295 78 325 70
                          C355 62 375 75 405 52
                          C435 30 455 58 485 42
                          C515 25 545 35 600 12
                        "
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="3"
                      />

                    </svg>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================
          FEATURE STRIP
      ======================================== */}

      <section
        className="feature-strip"
        id="features"
      >

        <div className="feature-item">

          <div className="feature-icon">
            ◈
          </div>

          <div>
            <strong>
              Unified Intelligence
            </strong>

            <p>
              All your marketing data in one place.
            </p>
          </div>

        </div>


        <div className="feature-item">

          <div className="feature-icon">
            ↗
          </div>

          <div>
            <strong>
              Real-Time Insights
            </strong>

            <p>
              See what's driving your performance.
            </p>
          </div>

        </div>


        <div className="feature-item">

          <div className="feature-icon">
            ✦
          </div>

          <div>
            <strong>
              Smart Recommendations
            </strong>

            <p>
              Discover your next growth opportunity.
            </p>
          </div>

        </div>

      </section>


      {/* ========================================
          FEATURES SECTION
      ======================================== */}

      <section
        className="home-features"
        id="analytics"
      >

        <div className="section-heading">

          <div className="section-badge">
            POWERFUL ANALYTICS
          </div>

          <h2>
            Everything you need to
            <br />
            understand your marketing.
          </h2>

          <p>
            MarketIQ gives your team the intelligence
            needed to understand what's working,
            identify opportunities and take action.
          </p>

        </div>


        <div className="feature-grid">

          <div className="large-feature-card">

            <div className="large-feature-icon">
              ⌕
            </div>

            <h3>
              SEO Analytics
            </h3>

            <p>
              Track keyword rankings, organic traffic,
              search visibility and technical SEO
              performance from one dashboard.
            </p>

            <div className="feature-mini-chart">

              <span style={{ height: "35%" }} />
              <span style={{ height: "50%" }} />
              <span style={{ height: "42%" }} />
              <span style={{ height: "65%" }} />
              <span style={{ height: "58%" }} />
              <span style={{ height: "78%" }} />
              <span style={{ height: "90%" }} />

            </div>

          </div>


          <div className="feature-card">

            <div className="feature-card-icon">
              ◈
            </div>

            <h3>
              Marketing Intelligence
            </h3>

            <p>
              Understand campaign performance,
              channels and customer acquisition.
            </p>

            <div className="mini-stat">
              <strong>
                +24.8%
              </strong>

              <span>
                campaign growth
              </span>
            </div>

          </div>


          <div className="feature-card">

            <div className="feature-card-icon green">
              ▤
            </div>

            <h3>
              Content Intelligence
            </h3>

            <p>
              Find content gaps and discover topics
              that can attract your audience.
            </p>

            <div className="content-tags">

              <span>
                SEO
              </span>

              <span>
                Content
              </span>

              <span>
                Growth
              </span>

            </div>

          </div>


          <div className="feature-card">

            <div className="feature-card-icon orange">
              ✦
            </div>

            <h3>
              Smart Recommendations
            </h3>

            <p>
              Get actionable recommendations based
              on your marketing performance.
            </p>

            <div className="recommendation-preview">
              <span>
                ✓
              </span>

              Improve keyword rankings
            </div>

          </div>

        </div>

      </section>


      {/* ========================================
          INSIGHTS SECTION
      ======================================== */}

      <section
        className="insights-section"
        id="insights"
      >

        <div className="insights-content">

          <div className="section-badge">
            MAKE BETTER DECISIONS
          </div>

          <h2>
            Stop guessing.
            <br />
            Start growing.
          </h2>

          <p>
            Your marketing data tells a story.
            MarketIQ helps you understand it.
            Connect your data, uncover hidden
            opportunities and turn insights into
            measurable growth.
          </p>


          <div className="insight-list">

            <div>
              <span>01</span>

              <div>
                <strong>
                  Understand performance
                </strong>

                <p>
                  Know exactly where your traffic
                  and conversions are coming from.
                </p>
              </div>
            </div>


            <div>
              <span>02</span>

              <div>
                <strong>
                  Find opportunities
                </strong>

                <p>
                  Identify keywords, campaigns and
                  content with untapped potential.
                </p>
              </div>
            </div>


            <div>
              <span>03</span>

              <div>
                <strong>
                  Take action
                </strong>

                <p>
                  Turn recommendations into measurable
                  marketing improvements.
                </p>
              </div>
            </div>

          </div>

        </div>


        <div className="insights-visual">

          <div className="insight-circle circle-one" />
          <div className="insight-circle circle-two" />
          <div className="insight-circle circle-three" />

          <div className="insight-center">

            <div>
              <span>
                MarketIQ
              </span>

              <strong>
                Intelligence
              </strong>
            </div>

          </div>


          <div className="floating-insight traffic">
            <span>Traffic</span>
            <strong>+24.8%</strong>
          </div>


          <div className="floating-insight seo">
            <span>SEO Score</span>
            <strong>92/100</strong>
          </div>


          <div className="floating-insight conversion">
            <span>Conversions</span>
            <strong>+18.4%</strong>
          </div>

        </div>

      </section>


      {/* ========================================
          CTA
      ======================================== */}

      <section
        className="home-cta"
        id="about"
      >

        <div className="cta-glow" />

        <div className="cta-content">

          <div className="section-badge">
            GET STARTED TODAY
          </div>

          <h2>
            Your next growth opportunity
            <br />
            is already in your data.
          </h2>

          <p>
            Start using MarketIQ to turn marketing
            data into actionable intelligence.
          </p>

          <Link
            to="/register"
            className="cta-button"
          >
            Start Your Free Account
            <span>→</span>
          </Link>

        </div>

      </section>


      {/* ========================================
          FOOTER
      ======================================== */}

      <footer className="home-footer">

        <div className="footer-brand">

          <div className="home-logo">

            <div className="home-logo-icon">
              M
            </div>

            <div>
              <strong>
                Market<span>IQ</span>
              </strong>

              <small>
                Marketing Intelligence
              </small>
            </div>

          </div>

          <p>
            Intelligent marketing analytics
            for smarter growth.
          </p>

        </div>


        <div className="footer-links">

          <div>
            <strong>
              Product
            </strong>

            <a href="#features">
              Features
            </a>

            <a href="#analytics">
              Analytics
            </a>

            <a href="#insights">
              Insights
            </a>
          </div>


          <div>
            <strong>
              Company
            </strong>

            <a href="#about">
              About
            </a>

            <a href="#features">
              Solutions
            </a>

            <a href="#insights">
              Resources
            </a>
          </div>


          <div>
            <strong>
              Account
            </strong>

            <Link to="/login">
              Sign In
            </Link>

            <Link to="/register">
              Register
            </Link>
          </div>

        </div>

      </footer>


      <div className="footer-bottom">

        <span>
          © 2026 MarketIQ. All rights reserved.
        </span>

        <span>
          Marketing Intelligence Platform
        </span>

      </div>

    </div>
  );
}