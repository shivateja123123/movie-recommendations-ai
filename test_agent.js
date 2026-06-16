// test_agent.js - Offline verification test for MovieAgent

import { MovieAgent } from "./agent.js";

function runTests() {
  console.log("🚀 Starting MovieAgent Unit Tests...");

  const agent = new MovieAgent();

  // Test 1: Initialization
  console.log("\n🧪 Test 1: Initial State check...");
  if (agent.state.stage === "welcome") {
    console.log("✅ State initialized to welcome.");
  } else {
    console.error("❌ Failed Stage Init");
  }

  // Test 2: Basic Mood Selection Flow
  console.log("\n🧪 Test 2: Mood selection flow...");
  let res = agent.processMessage("I want something inspiring");
  console.log(`User: "I want something inspiring"`);
  console.log(`Agent State Mood: ${agent.state.mood} (Expected: inspiring)`);
  console.log(`Agent Stage: ${agent.state.stage} (Expected: genre)`);
  if (agent.state.mood === "inspiring" && agent.state.stage === "genre") {
    console.log("✅ Mood selection succeeded.");
  } else {
    console.error("❌ Mood selection failed.");
  }

  // Test 3: Genre Selection Flow
  console.log("\n🧪 Test 3: Genre preferences input...");
  res = agent.processMessage("I like sci-fi and action, but no horror");
  console.log(`User: "I like sci-fi and action, but no horror"`);
  console.log(`Liked Genres: ${JSON.stringify(agent.state.genresLiked)} (Expected: Sci-Fi, Action)`);
  console.log(`Disliked Genres: ${JSON.stringify(agent.state.genresDisliked)} (Expected: Horror)`);
  if (
    agent.state.genresLiked.includes("Sci-Fi") &&
    agent.state.genresLiked.includes("Action") &&
    agent.state.genresDisliked.includes("Horror")
  ) {
    console.log("✅ Genre parsing succeeded.");
  } else {
    console.error("❌ Genre parsing failed.");
  }

  // Test 4: Group Configuration Flow
  console.log("\n🧪 Test 4: Group setup...");
  res = agent.processMessage("It is a date night for two of us");
  console.log(`User: "It is a date night for two of us"`);
  console.log(`Date Night: ${agent.state.isDateNight} (Expected: true)`);
  console.log(`Group Size: ${agent.state.groupSize} (Expected: 2)`);
  if (agent.state.isDateNight === true && agent.state.groupSize === 2) {
    console.log("✅ Group configuration succeeded.");
  } else {
    console.error("❌ Group configuration failed.");
  }

  // Test 5: Additional Options & Recommendation Generation
  console.log("\n🧪 Test 5: Additional criteria and recommendations...");
  res = agent.processMessage("Keep it under 2 hours, and in English, also I want hidden gems");
  console.log(`User: "Keep it under 2 hours, and in English, also I want hidden gems"`);
  console.log(`Runtime Max: ${agent.state.runtimeMax} (Expected: 120)`);
  console.log(`Language: ${agent.state.language} (Expected: English)`);
  console.log(`Prefers Hidden Gems: ${agent.state.prefersHiddenGems} (Expected: true)`);
  console.log(`Stage: ${agent.state.stage} (Expected: recommended)`);
  
  if (
    agent.state.runtimeMax === 120 &&
    agent.state.language === "English" &&
    agent.state.prefersHiddenGems === true &&
    agent.state.stage === "recommended"
  ) {
    console.log("✅ Options parsing succeeded.");
  } else {
    console.error("❌ Options parsing failed.");
  }

  // Test 6: Recommendation output verification
  console.log("\n🧪 Test 6: Verify recommendation outputs...");
  if (res.recommendations) {
    console.log(`Recommendation Type: ${res.recommendations.type} (Expected: four_categories)`);
    console.log(`Top Rec: ${res.recommendations.topRec?.title}`);
    console.log(`Crowd Pleaser: ${res.recommendations.crowdPleaser?.title}`);
    console.log(`Hidden Gem: ${res.recommendations.hiddenGem?.title}`);
    console.log(`Wild Card: ${res.recommendations.wildCard?.title}`);
    
    // Check that we don't recommend Horror because it is disliked
    const containsHorror = [
      res.recommendations.topRec,
      res.recommendations.crowdPleaser,
      res.recommendations.hiddenGem,
      res.recommendations.wildCard
    ].some(m => m && m.genres.includes("Horror"));

    console.log(`Contains Horror: ${containsHorror} (Expected: false)`);

    // Check runtime constraint
    const exceedsRuntime = [
      res.recommendations.topRec,
      res.recommendations.crowdPleaser,
      res.recommendations.hiddenGem,
      res.recommendations.wildCard
    ].some(m => m && m.runtime > 120);

    console.log(`Exceeds 120 mins: ${exceedsRuntime} (Expected: false)`);

    if (!containsHorror && !exceedsRuntime) {
      console.log("✅ Filtering and scoring validation succeeded.");
    } else {
      console.error("❌ Filtering validation failed.");
    }

    // Check textual format
    const textOutput = agent.formatResponse(res.recommendations);
    console.log("\nSample Response Format:\n" + textOutput.substring(0, 300) + "...\n");
    if (textOutput.includes("🏆 **Top Recommendation**") && textOutput.includes("Title:")) {
      console.log("✅ Formatting output matches expected style.");
    } else {
      console.error("❌ Formatting validation failed.");
    }
  } else {
    console.error("❌ No recommendations generated.");
  }

  // Test 7: Similar Movie Mode Command
  console.log("\n🧪 Test 7: Similar Movie Mode...");
  agent.resetState();
  let similarRes = agent.processMessage("Recommend movies like Interstellar");
  console.log(`User: "Recommend movies like Interstellar"`);
  console.log(`Similar Movie ID: ${agent.state.similarMovieId} (Expected: interstellar)`);
  console.log(`Stage: ${agent.state.stage} (Expected: recommended)`);
  console.log(`Memory Fav Movies: ${JSON.stringify(agent.state.favoriteMovies)} (Expected: includes Interstellar)`);
  
  if (
    agent.state.similarMovieId === "interstellar" &&
    agent.state.stage === "recommended" &&
    agent.state.favoriteMovies.includes("Interstellar")
  ) {
    console.log("✅ Similar Movie Mode succeeded.");
  } else {
    console.error("❌ Similar Movie Mode failed.");
  }

  // Test 8: Marathon Mode Command
  console.log("\n🧪 Test 8: Marathon Mode...");
  agent.resetState();
  agent.processMessage("inspiring");
  let marathonRes = agent.processMessage("marathon mode");
  console.log(`User: "marathon mode"`);
  console.log(`Marathon Mode Active: ${agent.state.marathonMode} (Expected: true)`);
  console.log(`Lineup Type: ${marathonRes.recommendations?.type} (Expected: marathon)`);
  if (agent.state.marathonMode && marathonRes.recommendations?.type === "marathon") {
    console.log(`Opening Movie: ${marathonRes.recommendations.opening.title}`);
    console.log(`Main Movie: ${marathonRes.recommendations.main.title}`);
    console.log(`Late-Night Movie: ${marathonRes.recommendations.late.title}`);
    console.log("✅ Marathon Mode succeeded.");
  } else {
    console.error("❌ Marathon Mode failed.");
  }

  console.log("\n🏁 MovieAgent tests finished.");
}

runTests();
