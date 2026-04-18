#!/usr/bin/env node
/**
 * 🔄 Update League and Team Logos Only
 * อัปเดตเฉพาะ logoUrl โดยไม่ลบข้อมูลเดิม
 */

const admin = require("firebase-admin");

const serviceAccount = require('./service-account-key.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "duydodeesport",
});

const db = admin.firestore();
const teamsData = require("./seed-premier-league.json");

async function updateLogos() {
  console.log("🔄 Updating League and Team Logos...\n");

  try {
    // 1️⃣ Update League Logos
    console.log("📍 Step 1: Updating League Logos...");
    for (const league of teamsData.leagues) {
      const leagueRef = db.collection("leagues").doc(league.id);
      await leagueRef.update({
        logoUrl: league.logoUrl,
        updatedAt: new Date().toISOString(),
      });
      console.log(`  ✅ Updated league logo: ${league.nameTh}`);
    }
    console.log("✓ League logos updated successfully\n");

    // 2️⃣ Update Team Logos
    console.log("🏟️ Step 2: Updating Team Logos...");
    for (const team of teamsData.teams) {
      const teamRef = db.collection("teams").doc(team.id);
      await teamRef.update({
        logoUrl: team.logoUrl,
        color: team.color,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`  ✅ Updated team logo: ${team.nameTh} (${team.id})`);
    }
    console.log(`✓ ${teamsData.teams.length} Team logos updated successfully\n`);

    console.log("═══════════════════════════════════════");
    console.log("✨ Logo Update Complete!");
    console.log("═══════════════════════════════════════");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }

  process.exit(0);
}

updateLogos();
