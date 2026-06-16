// app.js - Frontend Controller for Movie Night Planner AI

import { MovieAgent } from "./agent.js";

// Initialize Agent
const agent = new MovieAgent();

// DOM Selector Cache
const chatHistory = document.getElementById("chat-history");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const suggestionPanel = document.getElementById("suggestion-panel");
const btnReset = document.getElementById("btn-reset");
const movieDeck = document.getElementById("movie-deck");
const recommendationCount = document.getElementById("recommendation-count");
const emptyDeckState = document.getElementById("empty-deck-state");

// Sidebar Memory Selectors
const memMood = document.getElementById("mem-mood");
const memLikedGenres = document.getElementById("mem-liked-genres");
const memDislikedGenres = document.getElementById("mem-disliked-genres");
const memRuntime = document.getElementById("mem-runtime");
const memLanguage = document.getElementById("mem-language");
const memFavorites = document.getElementById("mem-favorites");

// Sidebar Toggle Selectors
const toggleMarathon = document.getElementById("toggle-marathon");
const toggleSleepover = document.getElementById("toggle-sleepover");
const toggleDateNight = document.getElementById("toggle-datenight");
const toggleHiddenGems = document.getElementById("toggle-hiddengems");

let typingIndicator = null;

// Initialize Application
window.addEventListener("DOMContentLoaded", () => {
  // Clear any default UI
  chatHistory.innerHTML = "";
  
  // Render welcome message
  showTypingIndicator();
  setTimeout(() => {
    hideTypingIndicator();
    addChatMessage(
      "agent", 
      "👋 Hello there! I am **Movie Night Planner AI**, your friendly, spoiler-free cinematic assistant. 🍿🎥\n\nI'm here to help you plan the absolute perfect movie night, marathon, or cozy viewing. Let's find your film match!\n\nTo get started, tell me: **What mood are you in?**"
    );
    renderSuggestionChips("mood");
  }, 1000);

  updateMemoryUI(agent.state);
  setupToggleListeners();
});

// Setup Toggle Event Listeners
function setupToggleListeners() {
  btnReset.addEventListener("click", () => {
    submitUserAction("reset");
  });

  toggleMarathon.addEventListener("change", (e) => {
    submitUserAction(e.target.checked ? "marathon mode" : "disable marathon");
  });

  toggleSleepover.addEventListener("change", (e) => {
    submitUserAction(e.target.checked ? "sleepover mode" : "disable sleepover");
  });

  toggleDateNight.addEventListener("change", (e) => {
    submitUserAction(e.target.checked ? "date night mode" : "disable date night mode");
  });

  toggleHiddenGems.addEventListener("change", (e) => {
    submitUserAction(e.target.checked ? "hidden gems mode" : "disable hidden gems mode");
  });
}

// Helper to feed actions into the agent conversational pipeline
function submitUserAction(text) {
  addChatMessage("user", text);
  handleAgentResponse(text);
}

// Chat Form Submission Handler
chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  chatInput.value = "";
  submitUserAction(text);
});

// Handle Agent Conversational Response Cycle
function handleAgentResponse(userMessage) {
  showTypingIndicator();
  
  // Dynamic typing simulation
  const responseDelay = 800 + Math.random() * 600;
  
  setTimeout(() => {
    hideTypingIndicator();
    
    const res = agent.processMessage(userMessage);
    addChatMessage("agent", res.text);
    
    // Sync state features
    updateMemoryUI(res.state);
    
    if (res.recommendations) {
      renderMovieDeck(res.recommendations);
    }
    
    // Render dynamic options chips based on stage
    renderSuggestionChips(res.state.stage);
    
  }, responseDelay);
}

// Add Message bubble to Chat History Log
function addChatMessage(sender, text) {
  const messageBubble = document.createElement("div");
  messageBubble.classList.add("chat-bubble", sender);
  
  const senderLabel = document.createElement("span");
  senderLabel.classList.add("bubble-sender");
  senderLabel.innerText = sender === "user" ? "You" : "Movie Night AI 🍿";
  
  const bubbleContent = document.createElement("div");
  bubbleContent.classList.add("bubble-content");
  bubbleContent.innerHTML = parseMarkdown(text);
  
  messageBubble.appendChild(senderLabel);
  messageBubble.appendChild(bubbleContent);
  
  chatHistory.appendChild(messageBubble);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// Show pulsing typing indicators
function showTypingIndicator() {
  if (typingIndicator) return;
  
  typingIndicator = document.createElement("div");
  typingIndicator.classList.add("chat-bubble", "agent");
  
  const senderLabel = document.createElement("span");
  senderLabel.classList.add("bubble-sender");
  senderLabel.innerText = "Movie Night AI 🍿";
  
  const indicatorContent = document.createElement("div");
  indicatorContent.classList.add("typing-bubble");
  
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("div");
    dot.classList.add("typing-dot");
    indicatorContent.appendChild(dot);
  }
  
  typingIndicator.appendChild(senderLabel);
  typingIndicator.appendChild(indicatorContent);
  chatHistory.appendChild(typingIndicator);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
  if (typingIndicator && typingIndicator.parentNode) {
    typingIndicator.parentNode.removeChild(typingIndicator);
    typingIndicator = null;
  }
}

// Render dynamic chips for faster screen interactions
function renderSuggestionChips(stage) {
  suggestionPanel.innerHTML = "";
  let chips = [];
  
  if (stage === "welcome" || stage === "mood") {
    chips = [
      { text: "🎭 Inspiring", value: "inspiring" },
      { text: "😂 Funny", value: "funny" },
      { text: "⚡ Thrilling", value: "thrilling" },
      { text: "👻 Scary", value: "scary" },
      { text: "😢 Emotional", value: "emotional" },
      { text: "🍃 Relaxing", value: "relaxing" }
    ];
  } else if (stage === "genre") {
    chips = [
      { text: "🚀 Sci-Fi", value: "Sci-Fi" },
      { text: "💥 Action", value: "Action" },
      { text: "🎭 Drama", value: "Drama" },
      { text: "❤️ Romance", value: "Romance" },
      { text: "🧩 Mystery", value: "Mystery" },
      { text: "🍿 Popcorn Fun", value: "Comedy and Adventure" },
      { text: "🚫 No Horror", value: "no horror" },
      { text: "👍 Surprise Me", value: "I like all genres" }
    ];
  } else if (stage === "group") {
    chips = [
      { text: "👤 Solo Night", value: "solo viewing" },
      { text: "🕯️ Date Night", value: "date night for two" },
      { text: "👥 Friends Hangout", value: "friends night" },
      { text: "👪 Family Evening", value: "family friendly movie" }
    ];
  } else if (stage === "additional") {
    chips = [
      { text: "⏱️ Under 2 Hours", value: "under 2 hours" },
      { text: "🇺🇸 English Only", value: "English language" },
      { text: "🌐 Foreign/Subtitled", value: "foreign language" },
      { text: "💎 Hidden Gems Only", value: "hidden gems" },
      { text: "🍿 Make it a Marathon", value: "marathon mode" }
    ];
  } else if (stage === "recommended") {
    chips = [
      { text: "💥 More Action", value: "more action" },
      { text: "🛡️ Less Scary", value: "less scary" },
      { text: "⏱️ Shorter Runtime", value: "shorter runtime" },
      { text: "🌐 Different Language", value: "different language" },
      { text: "💎 More Hidden Gems", value: "more hidden gems" },
      { text: "🔄 Start Fresh", value: "reset" }
    ];
  }
  
  chips.forEach(item => {
    const chipBtn = document.createElement("button");
    chipBtn.classList.add("chip");
    chipBtn.innerText = item.text;
    chipBtn.addEventListener("click", () => {
      submitUserAction(item.value);
    });
    suggestionPanel.appendChild(chipBtn);
  });
}

// Update Left Sidebar session state visuals
function updateMemoryUI(state) {
  // 1. Mood
  if (state.mood) {
    memMood.innerText = state.mood;
    memMood.className = "mem-value success";
    memMood.style.textTransform = "capitalize";
  } else {
    memMood.innerText = "None";
    memMood.className = "mem-value none";
  }
  
  // 2. Liked Genres
  memLikedGenres.innerHTML = "";
  if (state.genresLiked.length > 0) {
    state.genresLiked.forEach(genre => {
      const span = document.createElement("span");
      span.classList.add("mem-tag");
      span.innerText = genre;
      memLikedGenres.appendChild(span);
    });
  } else {
    memLikedGenres.innerHTML = '<span class="empty-tag">None yet</span>';
  }
  
  // 3. Disliked Genres
  memDislikedGenres.innerHTML = "";
  if (state.genresDisliked.length > 0) {
    state.genresDisliked.forEach(genre => {
      const span = document.createElement("span");
      span.classList.add("mem-tag", "disliked");
      span.innerText = genre;
      memDislikedGenres.appendChild(span);
    });
  } else {
    memDislikedGenres.innerHTML = '<span class="empty-tag">None yet</span>';
  }
  
  // 4. Runtime
  if (state.runtimeMax === 999) {
    memRuntime.innerText = "Unlimited";
  } else {
    memRuntime.innerText = `Under ${state.runtimeMax} min`;
  }
  
  // 5. Language
  memLanguage.innerText = state.language === "Any" ? "Any Language" : (state.language === "Foreign" ? "Foreign Only" : "English Only");
  
  // 6. Favorites
  memFavorites.innerHTML = "";
  const favItems = [...state.favoriteMovies, ...state.favoriteDirectors, ...state.favoriteActors];
  if (favItems.length > 0) {
    favItems.forEach(item => {
      const span = document.createElement("span");
      span.classList.add("mem-tag");
      span.style.background = "rgba(245, 158, 11, 0.12)";
      span.style.borderColor = "rgba(245, 158, 11, 0.25)";
      span.style.color = "#fef08a";
      span.innerText = item;
      memFavorites.appendChild(span);
    });
  } else {
    memFavorites.innerHTML = '<span class="empty-tag">None yet</span>';
  }

  // Sync Checkboxes
  toggleMarathon.checked = state.marathonMode;
  toggleSleepover.checked = state.sleepoverMode;
  toggleDateNight.checked = state.dateNightMode || state.isDateNight;
  toggleHiddenGems.checked = state.hiddenGemsMode || state.prefersHiddenGems;
}

// Render Recommendations Grid
function renderMovieDeck(recs) {
  // Clear active content
  // Remove existing movie cards
  const cards = movieDeck.querySelectorAll(".movie-card");
  cards.forEach(c => c.remove());
  
  if (!recs || recs.type === "empty" || (!recs.opening && !recs.topRec)) {
    emptyDeckState.style.display = "flex";
    recommendationCount.innerText = "0 Movies";
    return;
  }
  
  emptyDeckState.style.display = "none";
  
  if (recs.type === "marathon") {
    recommendationCount.innerText = "3 Movies (Marathon)";
    
    // Render marathon cards
    movieDeck.appendChild(createMovieCard(recs.opening, "Opening Movie", "card-marathon", "badge-marathon", "Great high-energy pacing to kick off the night."));
    movieDeck.appendChild(createMovieCard(recs.main, "Main Feature", "card-marathon", "badge-marathon", "The ultimate centerpiece film matching your preferences."));
    movieDeck.appendChild(createMovieCard(recs.late, "Late-Night Pick", "card-marathon", "badge-marathon", "A chilling, immersive, or relaxing wind-down movie."));
  } else {
    recommendationCount.innerText = "4 Movies";
    
    // Render 4 standard cards
    movieDeck.appendChild(createMovieCard(recs.topRec, "🏆 Top Recommendation", "card-toprec", "badge-toprec", "The absolute best matched film based on your filters."));
    movieDeck.appendChild(createMovieCard(recs.crowdPleaser, "😎 Crowd Pleaser", "card-crowd", "badge-crowd", "High group entertainment value & highly popular choice."));
    movieDeck.appendChild(createMovieCard(recs.hiddenGem, "💎 Hidden Gem", "card-gem", "badge-gem", "Lesser-known masterpiece with outstanding ratings."));
    movieDeck.appendChild(createMovieCard(recs.wildCard, "🎲 Wild Card Pick", "card-wildcard", "badge-wildcard", "Unexpected genre match that fits your current mood perfectly."));
  }
}

// Helper: Build Movie Card DOM Elements
function createMovieCard(movie, categoryLabel, borderClass, badgeClass, genericWhy) {
  if (!movie) return document.createElement("div");

  const card = document.createElement("article");
  card.className = `movie-card ${borderClass}`;
  
  // Custom interactive click logic to search similar movies
  card.setAttribute("title", `Click to search movies similar to ${movie.title}`);
  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    submitUserAction(`Recommend movies like ${movie.title}`);
  });
  
  // Header Row
  const header = document.createElement("div");
  header.className = "card-header";
  
  const titleGroup = document.createElement("div");
  titleGroup.className = "movie-title-year";
  const title = document.createElement("h3");
  title.innerText = movie.title;
  const year = document.createElement("span");
  year.className = "movie-year";
  year.innerText = ` (${movie.year})`;
  title.appendChild(year);
  titleGroup.appendChild(title);
  
  const badge = document.createElement("span");
  badge.className = `card-badge ${badgeClass}`;
  badge.innerText = categoryLabel;
  
  header.appendChild(titleGroup);
  header.appendChild(badge);
  card.appendChild(header);
  
  // Badges Row
  const badgesRow = document.createElement("div");
  badgesRow.className = "badges-row";
  
  const ratingBadge = document.createElement("span");
  ratingBadge.className = "movie-badge badge-rating";
  ratingBadge.innerText = `★ ${movie.imdbRating.toFixed(1)}`;
  badgesRow.appendChild(ratingBadge);
  
  const runtimeBadge = document.createElement("span");
  runtimeBadge.className = "movie-badge";
  runtimeBadge.innerText = `${movie.runtime} min`;
  badgesRow.appendChild(runtimeBadge);
  
  movie.genres.slice(0, 2).forEach(g => {
    const genreB = document.createElement("span");
    genreB.className = "movie-badge";
    genreB.innerText = g;
    badgesRow.appendChild(genreB);
  });
  
  card.appendChild(badgesRow);
  
  // Metadata Details
  const metadata = document.createElement("div");
  metadata.className = "movie-metadata";
  
  const directorRow = document.createElement("div");
  directorRow.className = "meta-row";
  directorRow.innerHTML = `<span class="meta-label">Director:</span> <span>${movie.director}</span>`;
  metadata.appendChild(directorRow);

  const actorsRow = document.createElement("div");
  actorsRow.className = "meta-row";
  actorsRow.innerHTML = `<span class="meta-label">Starring:</span> <span>${movie.actors.slice(0, 3).join(", ")}</span>`;
  metadata.appendChild(actorsRow);

  card.appendChild(metadata);
  
  // Spoiler-free Summary
  const summary = document.createElement("p");
  summary.className = "movie-summary";
  summary.innerText = movie.summary;
  card.appendChild(summary);
  
  // Why It Matches
  const matchesText = document.createElement("div");
  matchesText.className = "movie-match-reason";
  
  const activeMood = agent.state.mood || "general selection";
  const moodScore = movie.moodMatchScores[agent.state.mood] || 7;
  
  let matchesReason = "";
  if (agent.state.similarMovieId) {
    matchesReason = `✨ Matches themes and styles of **${agent.state.favoriteMovies[0]}**.`;
  } else {
    matchesReason = `✨ Matches your **${activeMood}** mood profile and selected runtime caps.`;
  }
  
  matchesText.innerHTML = `<strong>Why it matches:</strong> ${matchesReason}`;
  card.appendChild(matchesText);
  
  // Progress/Score Bars
  const scores = document.createElement("div");
  scores.className = "scores-container";
  
  // Mood Match Score Bar
  const moodGroup = document.createElement("div");
  moodGroup.className = "score-bar-group";
  moodGroup.innerHTML = `
    <div class="score-header">
      <span>Mood Match</span>
      <span class="score-value-text">${moodScore}/10</span>
    </div>
    <div class="score-track">
      <div class="score-fill fill-mood" style="width: ${moodScore * 10}%"></div>
    </div>
  `;
  scores.appendChild(moodGroup);
  
  // Group Watch Score Bar
  const groupGroup = document.createElement("div");
  groupGroup.className = "score-bar-group";
  groupGroup.innerHTML = `
    <div class="score-header">
      <span>Group Watch</span>
      <span class="score-value-text">${movie.groupWatchScore}/10</span>
    </div>
    <div class="score-track">
      <div class="score-fill fill-group" style="width: ${movie.groupWatchScore * 10}%"></div>
    </div>
  `;
  scores.appendChild(groupGroup);
  
  card.appendChild(scores);
  
  return card;
}

// Simple Parser for Markdown formatting in chat messages
function parseMarkdown(text) {
  let html = text;

  // Bold first (before other transforms)
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Split into lines for better processing
  const lines = html.split('\n');
  const processedLines = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check if line is a heading
    if (/^###\s+(.*)$/.test(line)) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      processedLines.push(line.replace(/^###\s+(.*)$/, '<h4>$1</h4>'));

    } else if (/^##\s+(.*)$/.test(line)) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      processedLines.push(line.replace(/^##\s+(.*)$/, '<h3>$1</h3>'));

    } else if (/^#\s+(.*)$/.test(line)) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      processedLines.push(line.replace(/^#\s+(.*)$/, '<h2>$1</h2>'));

    // Bullet list items  
    } else if (/^\s*[\*•]\s+(.*)$/.test(line)) {
      if (!inList) { processedLines.push('<ul>'); inList = true; }
      processedLines.push(line.replace(/^\s*[\*•]\s+(.*)$/, '<li>$1</li>'));

    } else {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      // Normal line — convert empty lines to spacing
      if (line.trim() === '') {
        processedLines.push('<br>');
      } else {
        processedLines.push(line);
      }
    }
  }

  // Close any dangling list
  if (inList) processedLines.push('</ul>');

  // Join all lines with breaks (non-heading, non-list lines)
  let result = '';
  for (let i = 0; i < processedLines.length; i++) {
    const l = processedLines[i];
    const isBlock = l.startsWith('<h') || l.startsWith('<ul>') || l.startsWith('</ul>') || l.startsWith('<li>') || l === '<br>';
    result += l;
    if (!isBlock) result += '<br>';
  }

  return result;
}
