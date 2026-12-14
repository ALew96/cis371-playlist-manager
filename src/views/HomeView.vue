<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="home-page">
    <section class="welcome-section">
      <div class="welcome-copy">
        <span class="eyebrow">WELCOME TO MUSE</span>

        <h1>Your music.<br />Your collection.</h1>

        <p>
          Discover music, organize your favorite songs, and build playlists
          that fit every moment.
        </p>

        <div class="welcome-actions">
          <RouterLink to="/search" class="primary-link">
            Discover Music
          </RouterLink>

          <RouterLink to="/playlists" class="secondary-link">
            My Playlists
          </RouterLink>
        </div>
      </div>

      <div class="welcome-art">
        <div class="art-circle circle-one"></div>
        <div class="art-circle circle-two"></div>

        <div class="art-card art-card-back">
          <span>YOUR SOUND</span>
          <div class="art-lines"></div>
        </div>

        <div class="art-card art-card-front">
          <div class="art-symbol">♫</div>
          <span>MADE BY YOU</span>
        </div>
      </div>
    </section>

    <section class="section-heading">
      <div>
        <span class="eyebrow">GET STARTED</span>
        <h2>Make it yours.</h2>
      </div>
    </section>

    <section class="feature-grid">
      <RouterLink to="/search" class="feature-card">
        <div class="feature-icon">⌕</div>
        <h3>Find New Music</h3>
        <p>Search songs, artists, and albums to discover your next favorite track.</p>
        <span class="feature-link">Explore music →</span>
      </RouterLink>

      <RouterLink to="/playlists" class="feature-card">
        <div class="feature-icon">♫</div>
        <h3>Build Playlists</h3>
        <p>Create collections, organize your songs, and make every playlist your own.</p>
        <span class="feature-link">View playlists →</span>
      </RouterLink>

      <RouterLink to="/about" class="feature-card">
        <div class="feature-icon">✦</div>
        <h3>About Muse</h3>
        <p>Learn about the project and the tools that make your music collection work.</p>
        <span class="feature-link">Learn more →</span>
      </RouterLink>
    </section>
  </main>
</template>

<style scoped>
.home-page {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 38px 44px 60px;
}

.welcome-section {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 350px;
  overflow: hidden;
  padding: 48px 54px;
  border: 1px solid var(--border);
  border-radius: var(--radius-large);
  background:
    radial-gradient(circle at 80% 50%, rgba(57, 133, 214, 0.2), transparent 36%),
    linear-gradient(115deg, #1b2a40, #17263a);
}

.welcome-copy {
  position: relative;
  z-index: 2;
  max-width: 540px;
}

.eyebrow {
  color: var(--accent-hover);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.welcome-copy h1 {
  margin: 17px 0;
  font-size: clamp(38px, 5vw, 58px);
  letter-spacing: -2px;
}

.welcome-copy p {
  max-width: 440px;
  color: var(--text-secondary);
  font-size: 15px;
  line-height: 1.8;
}

.welcome-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.primary-link,
.secondary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 20px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.2s ease;
}

.primary-link {
  background: var(--accent);
  color: white;
}

.primary-link:hover {
  background: var(--accent-hover);
  color: #101827;
  transform: translateY(-2px);
}

.secondary-link {
  border: 1px solid var(--border-hover);
  color: var(--text-primary);
}

.secondary-link:hover {
  background: var(--accent-soft);
}

.welcome-art {
  position: relative;
  width: 300px;
  height: 260px;
  flex-shrink: 0;
}

.art-circle {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(101, 169, 243, 0.18);
}

.circle-one {
  width: 245px;
  height: 245px;
  top: 8px;
  left: 30px;
}

.circle-two {
  width: 185px;
  height: 185px;
  top: 38px;
  left: 60px;
}

.art-card {
  position: absolute;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.3);
}

.art-card-back {
  width: 135px;
  height: 175px;
  top: 26px;
  left: 35px;
  padding: 14px;
  transform: rotate(-13deg);
  background: linear-gradient(145deg, #345b88, #1d3553);
}

.art-card-back span,
.art-card-front span {
  color: rgba(255, 255, 255, 0.75);
  font-size: 9px;
  font-weight: 750;
  letter-spacing: 1px;
}

.art-lines {
  height: 65px;
  border-radius: 8px;
  background: repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.7) 0 4px,
    transparent 4px 9px
  );
  opacity: 0.5;
}

.art-card-front {
  width: 150px;
  height: 185px;
  top: 55px;
  left: 125px;
  padding: 16px;
  transform: rotate(9deg);
  background: linear-gradient(145deg, #65a9f3, #2864aa);
}

.art-symbol {
  color: white;
  font-size: 76px;
  font-weight: 800;
  text-align: center;
  line-height: 1;
}

.section-heading {
  margin: 38px 0 18px;
}

.section-heading h2 {
  margin: 7px 0 0;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.feature-card {
  display: flex;
  flex-direction: column;
  min-height: 205px;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: var(--radius-medium);
  background: var(--panel-background);
  transition: all 0.2s ease;
}

.feature-card:hover {
  border-color: var(--border-hover);
  background: #20334d;
  transform: translateY(-3px);
}

.feature-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: var(--accent-soft);
  color: var(--accent-hover);
  font-size: 23px;
}

.feature-card h3 {
  margin-top: 18px;
}

.feature-card p {
  font-size: 12px;
  line-height: 1.7;
}

.feature-link {
  margin-top: auto;
  padding-top: 12px;
  color: var(--accent-hover);
  font-size: 12px;
  font-weight: 700;
}

@media (max-width: 1050px) {
  .home-page {
    padding: 26px;
  }

  .welcome-art {
    transform: scale(0.8);
    transform-origin: center right;
  }
}

@media (max-width: 760px) {
  .home-page {
    padding: 20px 16px 45px;
  }

  .welcome-section {
    padding: 32px 24px;
  }

  .welcome-art {
    display: none;
  }

  .feature-grid {
    grid-template-columns: 1fr;
  }
}
</style>
