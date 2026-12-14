<template>
  <main class="about-page">
    <section class="about-hero">
      <p class="eyebrow">ABOUT MUSE</p>
      <h1>Your music. Your collection.</h1>
      <p class="about-intro">
        MUSE is a music playlist management application designed to
        help users discover music, organize their favorite songs, and
        create personalized playlists in one convenient place.
      </p>
    </section>

    <section class="about-section">
      <h2>What is MUSE?</h2>
      <p>
        MUSE provides a place for music listeners to build and manage
        their own music collections. Users can search for songs,
        artists, and albums, preview music, and organize songs into
        playlists based on their interests and preferences.
      </p>
      <p>
        Whether you're putting together a playlist for a workout,
        relaxing, or simply collecting your favorite songs, MUSE makes
        it easy to keep your music organized.
      </p>
    </section>

    <section class="about-section">
      <h2>What can you do?</h2>

      <div class="feature-grid">
        <article class="feature-card">
          <div class="feature-icon">⌕</div>
          <h3>Discover Music</h3>
          <p>
            Search for music by song title, artist, or album and explore
            available music results.
          </p>
        </article>

        <article class="feature-card">
          <div class="feature-icon">♫</div>
          <h3>Create Playlists</h3>
          <p>
            Create personalized playlists, add descriptions, and build
            collections of your favorite songs.
          </p>
        </article>

        <article class="feature-card">
          <div class="feature-icon">▶</div>
          <h3>Preview Music</h3>
          <p>
            Listen to available song previews using the built-in music
            player while exploring the application.
          </p>
        </article>

        <article class="feature-card">
          <div class="feature-icon">◎</div>
          <h3>Share Playlists</h3>
          <p>
            Choose whether playlists are private or public. Public
            playlists can be discovered by other users.
          </p>
        </article>
      </div>
    </section>

    <section class="about-section">
      <h2>Built Around Your Music</h2>
      <p>
        MUSE brings music discovery and playlist organization together
        in a simple interface. Users can manage their collections,
        organize songs, and explore playlists shared by the community.
      </p>
    </section>

    <section class="about-footer">
      <h2>MUSE Playlist Manager</h2>
      <p>Your music. Your collection.</p>
    </section>
  </main>
</template>

<style scoped>
.about-page {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 0 48px;
}

.about-hero {
  padding: 52px 48px;
  margin-bottom: 36px;
  border: 1px solid var(--border-color);
  border-radius: 22px;
  background: linear-gradient(135deg, #1b3552, #1b2a40 75%);
}

.eyebrow {
  color: var(--accent);
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 2px;
}

.about-hero h1 {
  margin: 18px 0;
  font-size: clamp(2rem, 5vw, 3.5rem);
}

.about-intro {
  max-width: 760px;
  color: var(--text-secondary);
  font-size: 1.1rem;
  line-height: 1.8;
}

.about-section {
  margin: 36px 0;
}

.about-section h2 {
  margin-bottom: 16px;
}

.about-section > p {
  max-width: 900px;
  color: var(--text-secondary);
  line-height: 1.8;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 24px;
}

.feature-card {
  padding: 26px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--panel-color);
}

.feature-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-bottom: 18px;
  border-radius: 12px;
  background: rgba(57, 133, 214, 0.15);
  color: var(--accent-light);
  font-size: 1.6rem;
}

.feature-card h3 {
  margin-bottom: 10px;
}

.feature-card p {
  color: var(--text-secondary);
  line-height: 1.7;
}

.about-footer {
  margin-top: 42px;
  padding: 28px;
  border-top: 1px solid var(--border-color);
  text-align: center;
}

.about-footer p {
  color: var(--text-muted);
}

@media (max-width: 700px) {
  .about-hero {
    padding: 32px 24px;
  }

  .feature-grid {
    grid-template-columns: 1fr;
  }
}
</style>
