<script setup lang="ts">
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const activePage = computed(() => route.name)

async function handleLogout() {
  await auth.logout()
  await router.push({ name: 'login' })
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="brand-icon">M</div>
      <div class="brand-text">
        <span class="brand-name">MUSE</span>
        <span class="brand-subtitle">PLAYLIST MANAGER</span>
      </div>
    </div>

    <div class="sidebar-section">
      <p class="section-label">MENU</p>

      <nav class="sidebar-nav">
        <RouterLink to="/" class="nav-link" :class="{ active: activePage === 'home' }">
          <span class="nav-icon">⌂</span>
          <span>Home</span>
        </RouterLink>

        <RouterLink to="/search" class="nav-link" :class="{ active: activePage === 'search' }">
          <span class="nav-icon">⌕</span>
          <span>Discover Music</span>
        </RouterLink>

        <RouterLink
          to="/playlists"
          class="nav-link"
          :class="{ active: activePage === 'playlists' || activePage === 'playlist-detail' }"
        >
          <span class="nav-icon">♫</span>
          <span>Playlists</span>
        </RouterLink>

        <RouterLink to="/about" class="nav-link" :class="{ active: activePage === 'about' }">
          <span class="nav-icon">ⓘ</span>
          <span>About</span>
        </RouterLink>
      </nav>
    </div>

    <div class="sidebar-spacer"></div>

    <div class="sidebar-account">
      <template v-if="auth.user">
        <div class="account-info">
          <div class="account-avatar">
            {{ (auth.user.displayName || auth.user.email || 'U').charAt(0).toUpperCase() }}
          </div>

          <div class="account-text">
            <span class="account-name">
              {{ auth.user.displayName || 'Music Listener' }}
            </span>
            <span class="account-status">Signed in</span>
          </div>
        </div>

        <button class="account-action" @click="handleLogout">
          Log Out
        </button>
      </template>

      <template v-else>
        <p class="account-prompt">Make your own playlists.</p>

        <RouterLink to="/login" class="account-login">
          Log In
        </RouterLink>

        <RouterLink to="/register" class="account-register">
          Create Account
        </RouterLink>
      </template>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  width: var(--sidebar-width);
  height: 100vh;
  padding: 30px 20px 22px;
  background: var(--sidebar-background);
  border-right: 1px solid var(--border);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px;
  margin-bottom: 55px;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  border-radius: 13px;
  background: linear-gradient(145deg, #65a9f3, #2864aa);
  color: white;
  font-size: 24px;
  font-weight: 800;
  box-shadow: 0 6px 18px rgba(57, 133, 214, 0.25);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  color: var(--text-primary);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 2px;
  line-height: 1.2;
}

.brand-subtitle {
  color: var(--text-muted);
  font-size: 9px;
  letter-spacing: 1.5px;
  margin-top: 4px;
}

.section-label {
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.6px;
  padding: 0 12px;
  margin-bottom: 14px;
}

.sidebar-nav {
  display: grid;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 15px;
  min-height: 48px;
  padding: 0 13px;
  border-radius: 10px;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.045);
  color: white;
}

.nav-link.active {
  background: var(--accent-soft);
  color: var(--accent-hover);
  box-shadow: inset 3px 0 0 var(--accent);
}

.nav-icon {
  width: 22px;
  text-align: center;
  font-size: 21px;
  line-height: 1;
}

.sidebar-spacer {
  flex: 1;
}

.sidebar-account {
  padding: 18px 12px 4px;
  border-top: 1px solid var(--border);
}

.account-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.account-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #2b4260;
  color: var(--accent-hover);
  font-weight: 700;
}

.account-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.account-name {
  overflow: hidden;
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.account-status,
.account-prompt {
  color: var(--text-muted);
  font-size: 11px;
}

.account-action {
  width: 100%;
  padding: 8px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
}

.account-action:hover {
  color: white;
}

.account-prompt {
  margin-bottom: 12px;
}

.account-login,
.account-register {
  display: block;
  text-align: center;
  padding: 9px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 650;
  margin-top: 8px;
}

.account-login {
  background: var(--accent);
  color: white;
}

.account-register {
  border: 1px solid var(--border);
  color: var(--text-secondary);
}

@media (max-width: 760px) {
  .sidebar {
    position: relative;
    width: 100%;
    height: auto;
    padding: 14px 16px;
    border-right: 0;
    border-bottom: 1px solid var(--border);
  }

  .sidebar-brand {
    margin-bottom: 16px;
  }

  .sidebar-section {
    overflow-x: auto;
  }

  .section-label,
  .sidebar-spacer,
  .sidebar-account {
    display: none;
  }

  .sidebar-nav {
    display: flex;
    gap: 6px;
    min-width: max-content;
  }

  .nav-link {
    min-height: 40px;
    padding: 0 12px;
    font-size: 12px;
  }
}
</style>
