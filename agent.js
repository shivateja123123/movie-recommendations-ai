// agent.js - Conversational AI Engine for Movie Night Planner AI

import { movies } from "./movies.js";

export class MovieAgent {
  constructor() {
    this.resetState();
  }

  resetState() {
    this.state = {
      // Preferences
      mood: "", // funny, emotional, thrilling, scary, inspiring, relaxing
      genresLiked: [],
      genresDisliked: [],
      favoriteMovies: [],
      favoriteDirectors: [],
      favoriteActors: [],
      groupSize: 1,
      isDateNight: false,
      isFamilyFriendly: false,
      runtimeMax: 999,
      language: "Any", // "Any", "English", "Foreign"
      releasePeriod: "Any", // "Any", "90s", "00s", "10s", "20s"
      prefersHiddenGems: false,

      // Advanced Modes
      marathonMode: false,
      sleepoverMode: false,
      dateNightMode: false,
      hiddenGemsMode: false,
      similarMovieId: null, // If set, we are in Similar Movie Mode

      // Chat Flow
      stage: "welcome", // welcome -> mood -> genre -> group -> additional -> recommended
      history: []
    };
  }

  // Set individual preference
  setPreference(key, value) {
    this.state[key] = value;
  }

  // Add items to arrays
  addPreferenceItem(key, item) {
    if (Array.isArray(this.state[key])) {
      if (!this.state[key].includes(item)) {
        this.state[key].push(item);
      }
    }
  }

  // Remove items from arrays
  removePreferenceItem(key, item) {
    if (Array.isArray(this.state[key])) {
      this.state[key] = this.state[key].filter(i => i !== item);
    }
  }

  // Process user message and return agent response
  processMessage(userText) {
    const text = userText.toLowerCase().trim();

    // Check for global commands
    if (text === "reset" || text === "restart" || text === "start over") {
      this.resetState();
      return {
        text: "🔄 Let's start fresh! What mood are you in for your movie night?\n\n(Choose: **funny**, **emotional**, **thrilling**, **scary**, **inspiring**, or **relaxing**)",
        state: this.state
      };
    }

    // Similar Movie Mode Command
    // e.g. "Recommend movies like Interstellar"
    const similarMatch = userText.match(/like\s+([a-zA-Z0-9\s':\-\.]+)/i);
    if (similarMatch && similarMatch[1]) {
      const queryTitle = similarMatch[1].trim();
      const matchedMovie = movies.find(m => m.title.toLowerCase() === queryTitle.toLowerCase());
      if (matchedMovie) {
        this.state.similarMovieId = matchedMovie.id;
        this.state.stage = "recommended";
        this.addPreferenceItem("favoriteMovies", matchedMovie.title);
        if (matchedMovie.director) {
          this.addPreferenceItem("favoriteDirectors", matchedMovie.director);
        }
        return {
          text: `🌌 **Similar Movie Mode Activated!**\n\nI see you like **${matchedMovie.title}** (${matchedMovie.year}). I am analyzing its themes, genres, and director style to construct a curated list of recommendations similar to it.\n\nHere is your custom movie lineup:`,
          recommendations: this.getRecommendations(),
          state: this.state
        };
      } else {
        return {
          text: `🔍 I haven't watched a movie called "${queryTitle}" yet, but I can still make awesome recommendations! Let me know: what mood or genre are you looking for, or try another movie name?`,
          state: this.state
        };
      }
    }

    // Toggle Modes directly via text
    if (text.includes("marathon mode")) {
      this.state.marathonMode = !this.state.marathonMode;
      this.state.stage = "recommended";
      return {
        text: `🍿 **Marathon Mode is now ${this.state.marathonMode ? "ENABLED" : "DISABLED"}!** Let's see your multi-movie lineup:`,
        recommendations: this.getRecommendations(),
        state: this.state
      };
    }
    if (text.includes("sleepover mode")) {
      this.state.sleepoverMode = !this.state.sleepoverMode;
      this.state.stage = "recommended";
      return {
        text: `🎉 **Sleepover Mode is now ${this.state.sleepoverMode ? "ENABLED" : "DISABLED"}!** I'm prioritizing highly entertaining movies optimized for groups. Here is your updated deck:`,
        recommendations: this.getRecommendations(),
        state: this.state
      };
    }
    if (text.includes("date night mode")) {
      this.state.dateNightMode = !this.state.dateNightMode;
      this.state.isDateNight = this.state.dateNightMode;
      this.state.stage = "recommended";
      return {
        text: `🕯️ **Date Night Mode is now ${this.state.dateNightMode ? "ENABLED" : "DISABLED"}!** Prioritizing romance, comedy, and cozy dramas while avoiding heavy horror or high violence. Here is your romantic lineup:`,
        recommendations: this.getRecommendations(),
        state: this.state
      };
    }
    if (text.includes("hidden gem mode") || text.includes("hidden gems mode")) {
      this.state.hiddenGemsMode = !this.state.hiddenGemsMode;
      this.state.prefersHiddenGems = this.state.hiddenGemsMode;
      this.state.stage = "recommended";
      return {
        text: `💎 **Hidden Gems Mode is now ${this.state.hiddenGemsMode ? "ENABLED" : "DISABLED"}!** Prioritizing lesser-known films with high ratings. Here are your recommendations:`,
        recommendations: this.getRecommendations(),
        state: this.state
      };
    }

    // Parse Refinement Intents (if already recommended)
    if (this.state.stage === "recommended" || text.includes("more") || text.includes("less") || text.includes("shorter") || text.includes("scary") || text.includes("action")) {
      let refined = false;
      let refinementMsg = "";

      if (text.includes("more action")) {
        this.addPreferenceItem("genresLiked", "Action");
        this.removePreferenceItem("genresDisliked", "Action");
        refinementMsg += "💥 Boosting **Action** movies! ";
        refined = true;
      }
      if (text.includes("less scary") || text.includes("no horror") || text.includes("not scary")) {
        this.addPreferenceItem("genresDisliked", "Horror");
        this.removePreferenceItem("genresLiked", "Horror");
        refinementMsg += "🛡️ Filtering out **Horror** movies. ";
        refined = true;
      }
      if (text.includes("shorter") || text.includes("short runtime") || text.includes("under 2 hours") || text.includes("under 100")) {
        this.state.runtimeMax = text.includes("under 100") || text.includes("100") ? 100 : 120;
        refinementMsg += `⏱️ Capping runtime to **${this.state.runtimeMax} minutes**. `;
        refined = true;
      }
      if (text.includes("different language") || text.includes("foreign") || text.includes("subtitles")) {
        this.state.language = this.state.language === "Foreign" ? "English" : "Foreign";
        refinementMsg += `🌐 Switching language preference to **${this.state.language === "Foreign" ? "Foreign/Subtitled" : "English"}** films. `;
        refined = true;
      }
      if (text.includes("more hidden gems") || text.includes("hidden gem")) {
        this.state.prefersHiddenGems = true;
        this.state.hiddenGemsMode = true;
        refinementMsg += "💎 Prioritizing lesser-known **hidden gems**. ";
        refined = true;
      }
      if (text.includes("family friendly") || text.includes("for kids") || text.includes("family")) {
        this.state.isFamilyFriendly = true;
        refinementMsg += "👪 Setting **family-friendly mode** (filtering inappropriate content). ";
        refined = true;
      }

      if (refined) {
        return {
          text: `Got it! I've updated my movie settings: ${refinementMsg}\n\nHere are your refined movie recommendations:`,
          recommendations: this.getRecommendations(),
          state: this.state
        };
      }
    }

    // Chat stage routing for the basic discovery questions
    if (this.state.stage === "welcome" || this.state.stage === "mood") {
      // Moods: funny, emotional, thrilling, scary, inspiring, relaxing
      const moods = ["funny", "emotional", "thrilling", "scary", "inspiring", "relaxing"];
      let matchedMood = moods.find(m => text.includes(m));

      // Extra mood mapping aliases
      if (!matchedMood) {
        if (text.includes("comedy") || text.includes("laugh") || text.includes("hilarious")) matchedMood = "funny";
        else if (text.includes("sad") || text.includes("cry") || text.includes("tear")) matchedMood = "emotional";
        else if (text.includes("action") || text.includes("suspense") || text.includes("exciting") || text.includes("adventure")) matchedMood = "thrilling";
        else if (text.includes("spooky") || text.includes("creepy") || text.includes("frighten")) matchedMood = "scary";
        else if (text.includes("uplift") || text.includes("motivate") || text.includes("deep")) matchedMood = "inspiring";
        else if (text.includes("calm") || text.includes("chill") || text.includes("peaceful") || text.includes("cozy")) matchedMood = "relaxing";
      }

      if (matchedMood) {
        this.state.mood = matchedMood;
        this.state.stage = "genre";
        return {
          text: `Awesome choice! A **${matchedMood}** movie sounds perfect. 🎬\n\nWhat **genres** do you prefer? (You can say things like: *Sci-Fi, Action, Romance, Drama, Comedy, Horror, Family, Adventure, Animation* or specify if there are genres you **dislike**!).`,
          state: this.state
        };
      } else {
        return {
          text: `I want to get the mood just right! Please choose one of these moods:\n💡 **funny**, **emotional**, **thrilling**, **scary**, **inspiring**, or **relaxing**.`,
          state: this.state
        };
      }
    }

    if (this.state.stage === "genre") {
      // Parse genres
      const availableGenres = ["Sci-Fi", "Action", "Drama", "Romance", "Thriller", "Comedy", "Horror", "Family", "Adventure", "Animation", "Fantasy", "Mystery", "Music"];
      let detectedLikes = [];
      let detectedDislikes = [];

      // Look for disliked phrases like "no horror", "don't like comedy", "except horror"
      const dislikePatterns = [
        /no\s+([a-z\-]+)/gi,
        /except\s+([a-z\-]+)/gi,
        /hate\s+([a-z\-]+)/gi,
        /dislike\s+([a-z\-]+)/gi,
        /don't\s+like\s+([a-z\-]+)/gi,
        /avoid\s+([a-z\-]+)/gi
      ];

      dislikePatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(text)) !== null) {
          const genWord = match[1].toLowerCase();
          const matchedG = availableGenres.find(g => g.toLowerCase() === genWord);
          if (matchedG) {
            detectedDislikes.push(matchedG);
          }
        }
      });

      // Now scan the whole text for positive genres, excluding those we identified as dislikes
      availableGenres.forEach(g => {
        if (text.includes(g.toLowerCase())) {
          if (!detectedDislikes.includes(g)) {
            detectedLikes.push(g);
          }
        }
      });

      // Save to state
      detectedLikes.forEach(g => this.addPreferenceItem("genresLiked", g));
      detectedDislikes.forEach(g => this.addPreferenceItem("genresDisliked", g));

      // Also parse favorite directors/movies from text if present (e.g. "I love Christopher Nolan" or "my favorite is Inception")
      const nolanMatch = text.includes("nolan");
      if (nolanMatch) this.addPreferenceItem("favoriteDirectors", "Christopher Nolan");
      const miyazakiMatch = text.includes("miyazaki");
      if (miyazakiMatch) this.addPreferenceItem("favoriteDirectors", "Hayao Miyazaki");

      this.state.stage = "group";
      return {
        text: `Got your genre preferences! 🍿\n\nTell me about your viewing group:\n• How many people are watching? (**solo, couple, group**)\n• Is it a **date night** or a **friends night**?\n• Do you need it to be **family-friendly**?`,
        state: this.state
      };
    }

    if (this.state.stage === "group") {
      // Parse group preferences
      if (text.includes("solo") || text.includes("alone") || text.includes("myself")) {
        this.state.groupSize = 1;
      } else if (text.includes("couple") || text.includes("two") || text.includes("date") || text.includes("romantic")) {
        this.state.groupSize = 2;
        this.state.isDateNight = true;
        this.state.dateNightMode = true;
      } else if (text.includes("group") || text.includes("friends") || text.includes("sleepover") || text.includes("party") || text.includes("family")) {
        this.state.groupSize = 4;
      }

      if (text.includes("date night") || text.includes("date")) {
        this.state.isDateNight = true;
        this.state.dateNightMode = true;
      }

      if (text.includes("family") || text.includes("family-friendly") || text.includes("kids") || text.includes("children")) {
        this.state.isFamilyFriendly = true;
      }

      this.state.stage = "additional";
      return {
        text: `Perfect! Almost done. 🌟\n\nDo you have any specific requirements? \n• **Runtime** preference (e.g. under 2 hours, short film)?\n• **Language** (English or Foreign subtitled)?\n• **Popularity** (Blockbusters or Hidden Gems)?\n• Do you want a movie **Marathon**?`,
        state: this.state
      };
    }

    if (this.state.stage === "additional") {
      // Parse additional features
      if (text.includes("short") || text.includes("under 2 hours") || text.includes("120") || text.includes("under 100") || text.includes("90")) {
        this.state.runtimeMax = text.includes("90") ? 90 : (text.includes("100") ? 100 : 120);
      }

      if (text.includes("foreign") || text.includes("subtitled") || text.includes("japanese") || text.includes("korean") || text.includes("french")) {
        this.state.language = "Foreign";
      } else if (text.includes("english")) {
        this.state.language = "English";
      }

      if (text.includes("hidden gem") || text.includes("gems") || text.includes("indie") || text.includes("lesser known")) {
        this.state.prefersHiddenGems = true;
        this.state.hiddenGemsMode = true;
      }

      if (text.includes("marathon")) {
        this.state.marathonMode = true;
      }

      this.state.stage = "recommended";
      return {
        text: `Fantastic! I have all the ingredients for a legendary movie night. 🎬🍿 Here are my handpicked recommendations matching your profile:`,
        recommendations: this.getRecommendations(),
        state: this.state
      };
    }

    // Default conversational reply if already generated
    return {
      text: `🎬 I'm ready to keep refining! You can ask me to:
• **"Recommend movies like Interstellar"** (Similar Movie Mode)
• Try **"Marathon Mode"** for a 3-movie schedule
• Toggle **"Sleepover Mode"** or **"Date Night Mode"**
• Ask for **"more action"**, **"less scary"**, **"shorter runtime"**, or **"more hidden gems"**!
• Type **"reset"** to start the questionnaire again.`,
      state: this.state
    };
  }

  // Scoring engine & recommendation selector
  getRecommendations() {
    const scoredList = [];
    const sourceMovie = this.state.similarMovieId ? movies.find(m => m.id === this.state.similarMovieId) : null;

    movies.forEach(movie => {
      // 1. HARD FILTERS

      // Filter current movie if it is the source movie in Similar Movie Mode
      if (sourceMovie && movie.id === sourceMovie.id) return;

      // Family friendly filter
      if (this.state.isFamilyFriendly && !movie.familyFriendly) return;

      // Runtime filter
      if (movie.runtime > this.state.runtimeMax) return;

      // Language filter
      if (this.state.language === "English" && movie.language !== "English") return;
      if (this.state.language === "Foreign" && movie.language === "English") return;

      // Release period filter
      if (this.state.releasePeriod !== "Any") {
        if (movie.releasePeriod !== this.state.releasePeriod) return;
      }

      // Disliked genres filter
      const hasDislikedGenre = movie.genres.some(g => this.state.genresDisliked.includes(g));
      if (hasDislikedGenre) return;

      // 2. SCORING SCENARIO
      let score = 50; // Base starting score

      // IMDb Rating score component (up to 30 points)
      score += (movie.imdbRating - 5) * 6; // e.g. 8.0 IMDb -> (8-5)*6 = 18 points

      // Mood match score component (up to 20 points)
      if (this.state.mood) {
        const moodScore = movie.moodMatchScores[this.state.mood] || 5;
        score += moodScore * 2.5; // (up to 25 points)
      }

      // Genre match score component (up to 20 points)
      movie.genres.forEach(g => {
        if (this.state.genresLiked.includes(g)) {
          score += 8;
        }
      });

      // Director matching (15 points)
      if (this.state.favoriteDirectors.includes(movie.director)) {
        score += 15;
      }

      // Actor matching (10 points)
      const hasFavActor = movie.actors.some(a => this.state.favoriteActors.includes(a));
      if (hasFavActor) {
        score += 10;
      }

      // 3. ADVANCED MODES ADJUSTMENTS

      // Similar Movie Mode Overrides
      if (sourceMovie) {
        // Boost for matching director (20 points)
        if (movie.director === sourceMovie.director) score += 20;

        // Boost for overlapping genres (6 points per genre)
        const genreOverlap = movie.genres.filter(g => sourceMovie.genres.includes(g)).length;
        score += genreOverlap * 6;

        // Boost for overlapping keywords (5 points per keyword)
        const keywordOverlap = movie.keywords.filter(kw => sourceMovie.keywords.includes(kw)).length;
        score += keywordOverlap * 5;
      }

      // Sleepover Mode adjustment
      if (this.state.sleepoverMode) {
        score += movie.groupWatchScore * 3.5; // Up to 35 points boost
        // Boost funny/scary/thrilling for sleepovers
        if (movie.genres.includes("Comedy") || movie.genres.includes("Horror") || movie.genres.includes("Sci-Fi") || movie.genres.includes("Action")) {
          score += 10;
        }
      }

      // Date Night Mode adjustment
      if (this.state.dateNightMode || this.state.isDateNight) {
        // Boost romance & comedy & feel-good
        if (movie.genres.includes("Romance")) score += 25;
        if (movie.genres.includes("Comedy") || movie.genres.includes("Drama")) score += 10;
        if (movie.keywords.includes("wholesome") || movie.keywords.includes("feel-good")) score += 15;
        // Heavy penalty on horror/violence unless explicitly selected
        if (movie.genres.includes("Horror")) score -= 35;
        if (movie.genres.includes("Crime") && !this.state.genresLiked.includes("Crime")) score -= 20;
      }

      // Hidden Gems Mode adjustment
      if (this.state.hiddenGemsMode || this.state.prefersHiddenGems) {
        if (movie.popularity < 50) {
          score += 25; // boost hidden gems
          score += (50 - movie.popularity) * 0.5; // additional boost for deeper gems
        } else {
          score -= 20; // penalize super blockbusters
        }
      }

      scoredList.push({ movie, score: Math.round(score) });
    });

    // Sort by descending score
    scoredList.sort((a, b) => b.score - a.score);

    // If Marathon Mode is active, generate a 3-movie marathon lineup
    if (this.state.marathonMode) {
      return this.selectMarathon(scoredList);
    }

    // Otherwise, select the 4 standard categories
    return this.selectFourCategories(scoredList);
  }

  // Marathon Mode selector (returns 3-movie lineup object)
  selectMarathon(scoredList) {
    const list = scoredList.map(item => item.movie);

    // 1. Opening Movie: High pacing, fun, high group watch rating, shorter runtime
    const opening = list.find(m => 
      m.runtime <= 115 && 
      m.groupWatchScore >= 8 && 
      (m.genres.includes("Comedy") || m.genres.includes("Action") || m.genres.includes("Animation") || m.genres.includes("Adventure"))
    ) || list.find(m => m.runtime <= 110) || list[0];

    // 2. Main Feature: Highest scoring remaining movie
    const main = list.find(m => m.id !== opening?.id) || list[0];

    // 3. Late-Night Pick: Sci-fi, Thriller, Horror, or chilling/relaxing movie
    const late = list.find(m => 
      m.id !== opening?.id && 
      m.id !== main?.id && 
      (m.genres.includes("Sci-Fi") || m.genres.includes("Thriller") || m.genres.includes("Horror") || m.genres.includes("Mystery") || m.moodMatchScores.relaxing >= 8)
    ) || list.find(m => m.id !== opening?.id && m.id !== main?.id) || list[0];

    return {
      type: "marathon",
      opening,
      main,
      late
    };
  }

  // Four categories selector
  selectFourCategories(scoredList) {
    const selectedIds = new Set();
    const list = scoredList.map(item => item.movie);

    if (list.length === 0) {
      return { type: "empty" };
    }

    // 🏆 1. Top Recommendation: Absolute highest scoring movie
    const topRec = list[0];
    selectedIds.add(topRec.id);

    // 😎 2. Crowd Pleaser: Popular and high group watch rating
    const crowdPleaser = list.find(m => 
      !selectedIds.has(m.id) && 
      m.popularity >= 80 && 
      m.groupWatchScore >= 8
    ) || list.find(m => !selectedIds.has(m.id)) || topRec;
    selectedIds.add(crowdPleaser.id);

    // 💎 3. Hidden Gem: Lesser known (popularity < 55) and high rating (IMDb >= 7.0)
    const hiddenGem = list.find(m => 
      !selectedIds.has(m.id) && 
      m.popularity < 55 && 
      m.imdbRating >= 7.0
    ) || list.find(m => !selectedIds.has(m.id) && m.popularity < 65) || list.find(m => !selectedIds.has(m.id)) || topRec;
    selectedIds.add(hiddenGem.id);

    // 🎲 4. Wild Card Pick: Fits the mood matches nicely, but from an unexpected genre/style
    // We select a movie down the ranked list (ranks 4-12) or from a completely different genre
    const topGenres = topRec.genres;
    const wildCard = list.find(m => 
      !selectedIds.has(m.id) && 
      !m.genres.some(g => topGenres.includes(g)) && 
      (this.state.mood ? m.moodMatchScores[this.state.mood] >= 6 : m.imdbRating >= 7.2)
    ) || list.find(m => !selectedIds.has(m.id) && list.indexOf(m) >= 3) || list.find(m => !selectedIds.has(m.id)) || topRec;

    return {
      type: "four_categories",
      topRec,
      crowdPleaser,
      hiddenGem,
      wildCard
    };
  }

  // Formats recommendations into the precise text format requested
  formatResponse(recs) {
    if (!recs || recs.type === "empty") {
      return "⚠️ **No movies found matching these criteria!** Try relaxing some of your filters (like family friendly constraints or strict runtime caps). Type **'reset'** to start over.";
    }

    if (recs.type === "marathon") {
      return `🍿 **Movie Night Marathon Lineup** 🍿
Here is your ultimate back-to-back lineup:

🎬 **Opening Movie**
Title: ${recs.opening.title}
Year: ${recs.opening.year}
Genre: ${recs.opening.genres.join(", ")}
Director: ${recs.opening.director}
Runtime: ${recs.opening.runtime} min
IMDb: ${recs.opening.imdbRating || "N/A"}
Summary: ${recs.opening.summary}
Why It Matches: Great high-energy opening act! Perfect pacing to set the mood for the evening.
Mood Match Score: ${recs.opening.moodMatchScores[this.state.mood] || 7}/10
Group Watch Score: ${recs.opening.groupWatchScore}/10

🌟 **Main Feature**
Title: ${recs.main.title}
Year: ${recs.main.year}
Genre: ${recs.main.genres.join(", ")}
Director: ${recs.main.director}
Runtime: ${recs.main.runtime} min
IMDb: ${recs.main.imdbRating || "N/A"}
Summary: ${recs.main.summary}
Why It Matches: The absolute best fit for your profile. Highly rated and aligns with all core preferences.
Mood Match Score: ${recs.main.moodMatchScores[this.state.mood] || 8}/10
Group Watch Score: ${recs.main.groupWatchScore}/10

🌙 **Late-Night Pick**
Title: ${recs.late.title}
Year: ${recs.late.year}
Genre: ${recs.late.genres.join(", ")}
Director: ${recs.late.director}
Runtime: ${recs.late.runtime} min
IMDb: ${recs.late.imdbRating || "N/A"}
Summary: ${recs.late.summary}
Why It Matches: A fantastic wind-down choice. Immersive storytelling for late-night viewing.
Mood Match Score: ${recs.late.moodMatchScores[this.state.mood] || 7}/10
Group Watch Score: ${recs.late.groupWatchScore}/10

*You can refine this marathon lineup at any time (e.g. say "less scary", "more action", "shorter runtime").*`;
    }

    // 4 standard categories format
    return `🏆 **Top Recommendation**
Title: ${recs.topRec.title}
Year: ${recs.topRec.year}
Genre: ${recs.topRec.genres.join(", ")}
Director: ${recs.topRec.director}
Runtime: ${recs.topRec.runtime} min
IMDb: ${recs.topRec.imdbRating || "N/A"}
Summary: ${recs.topRec.summary}
Why It Matches: This movie has an exceptional ${this.state.mood ? `mood match for '${this.state.mood}'` : 'overall fit'} and matches your selected criteria.
Mood Match Score: ${recs.topRec.moodMatchScores[this.state.mood] || 8}/10
Group Watch Score: ${recs.topRec.groupWatchScore}/10

😎 **Crowd Pleaser**
Title: ${recs.crowdPleaser.title}
Year: ${recs.crowdPleaser.year}
Genre: ${recs.crowdPleaser.genres.join(", ")}
Director: ${recs.crowdPleaser.director}
Runtime: ${recs.crowdPleaser.runtime} min
IMDb: ${recs.crowdPleaser.imdbRating || "N/A"}
Summary: ${recs.crowdPleaser.summary}
Why It Matches: Widely acclaimed, highly entertaining, and excellent for group viewings.
Mood Match Score: ${recs.crowdPleaser.moodMatchScores[this.state.mood] || 8}/10
Group Watch Score: ${recs.crowdPleaser.groupWatchScore}/10

💎 **Hidden Gem**
Title: ${recs.hiddenGem.title}
Year: ${recs.hiddenGem.year}
Genre: ${recs.hiddenGem.genres.join(", ")}
Director: ${recs.hiddenGem.director}
Runtime: ${recs.hiddenGem.runtime} min
IMDb: ${recs.hiddenGem.imdbRating || "N/A"}
Summary: ${recs.hiddenGem.summary}
Why It Matches: A lesser-known highly rated masterpiece that you might have missed.
Mood Match Score: ${recs.hiddenGem.moodMatchScores[this.state.mood] || 7}/10
Group Watch Score: ${recs.hiddenGem.groupWatchScore}/10

🎲 **Wild Card Pick**
Title: ${recs.wildCard.title}
Year: ${recs.wildCard.year}
Genre: ${recs.wildCard.genres.join(", ")}
Director: ${recs.wildCard.director}
Runtime: ${recs.wildCard.runtime} min
IMDb: ${recs.wildCard.imdbRating || "N/A"}
Summary: ${recs.wildCard.summary}
Why It Matches: An unexpected twist! Fits your mood profile but introduces a different genre flavor.
Mood Match Score: ${recs.wildCard.moodMatchScores[this.state.mood] || 7}/10
Group Watch Score: ${recs.wildCard.groupWatchScore}/10`;
  }
}
