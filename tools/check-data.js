#!/usr/bin/env node
/**
 * 🔍 Check Firebase Data
 * ตรวจสอบข้อมูล league และ team ใน Firebase
 */

const admin = require("firebase-admin");

const serviceAccount = require('./service-account-key.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "duydodeesport",
});

const db = admin.firestore();

async function checkData() {
  console.log("🔍 Checking Firebase Data...\n");

  try {
    // Check Leagues
    console.log("📍 Leagues:");
    const leagueSnap = await db.collection("leagues").get();
    leagueSnap.forEach(doc => {
      const data = doc.data();
      console.log(`  ${doc.id}:`);
      console.log(`    - name: ${data.name}`);
      console.log(`    - nameTh: ${data.nameTh}`);
      console.log(`    - logoUrl: ${data.logoUrl || 'MISSING'}`);
      console.log(`    - logo: ${data.logo || 'MISSING'}`);
      console.log('');
    });

    // Check Teams
    console.log("🏟️ Teams (first 5):");
    const teamSnap = await db.collection("teams").limit(5).get();
    teamSnap.forEach(doc => {
      const data = doc.data();
      console.log(`  ${doc.id}:`);
      console.log(`    - name: ${data.name}`);
      console.log(`    - nameTh: ${data.nameTh}`);
      console.log(`    - logoUrl: ${data.logoUrl || 'MISSING'}`);
      console.log(`    - logo: ${data.logo || 'MISSING'}`);
      console.log('');
    });

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }

  process.exit(0);
}

checkData();
