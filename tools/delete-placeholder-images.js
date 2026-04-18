#!/usr/bin/env node
/**
 * 🗑️ Delete Placeholder Images Only
 * ลบเฉพาะรูป placeholder ที่มีชื่อแปลกๆ โดยไม่ลบรูปนักเตะจริง
 */

const admin = require("firebase-admin");

const serviceAccount = require('./service-account-key.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "duydodeesport",
});

const db = admin.firestore();

// Pattern ของ placeholder ที่ต้องการลบ
const PLACEHOLDER_PATTERNS = [
  // ชื่อที่เป็นตัวอักษะ A-F เท่านั้น (เช่น ABFABFFFBEECB)
  /^[A-F]+$/,
  // ชื่อที่ขึ้นต้นด้วย ASSET
  /^ASSET/,
  // ชื่อที่เป็น "Player X" โดยไม่มีชื่อจริง
  /^Player \d+$/,
  // ชื่อที่เป็นเครื่องหมายเดียว
  /^-$/,
  // ชื่อที่เป็นตัวเลข ID (img-2025, img-2026)
  /^img-\d+$/,
  // ชื่อที่เป็นภาษาไทยแปลกๆ
  /^[ก-ฮ]+$/,
];

function isPlaceholderImage(image) {
  const playerName = image.playerName || "";
  
  // เช็ค pattern
  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (pattern.test(playerName)) {
      return true;
    }
  }
  
  return false;
}

async function deletePlaceholderImages() {
  console.log("🗑️ Deleting Placeholder Images...\n");

  try {
    // ดึงข้อมูลทั้งหมด
    console.log("📥 Fetching all images...");
    const snapshot = await db.collection("images").get();
    const allImages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    console.log(`📊 Total images: ${allImages.length}\n`);
    
    // กรองเฉพาะ placeholder
    const placeholders = allImages.filter(img => isPlaceholderImage(img));
    console.log(`🎯 Found ${placeholders.length} placeholder images to delete\n`);
    
    if (placeholders.length === 0) {
      console.log("✨ No placeholder images found. Nothing to delete.");
      process.exit(0);
    }
    
    // แสดงตัวอย่าง
    console.log("📋 Sample placeholders to delete:");
    placeholders.slice(0, 10).forEach(img => {
      console.log(`  - ${img.playerName} (${img.teamId})`);
    });
    if (placeholders.length > 10) {
      console.log(`  ... and ${placeholders.length - 10} more`);
    }
    console.log("");
    
    // ลบทีละ batch (max 500 operations per batch)
    const BATCH_SIZE = 400;
    let deletedCount = 0;
    
    for (let i = 0; i < placeholders.length; i += BATCH_SIZE) {
      const batch = db.batch();
      const chunk = placeholders.slice(i, i + BATCH_SIZE);
      
      chunk.forEach(img => {
        batch.delete(db.collection("images").doc(img.id));
      });
      
      await batch.commit();
      deletedCount += chunk.length;
      console.log(`✅ Deleted ${deletedCount}/${placeholders.length} placeholder images`);
    }
    
    console.log("\n═══════════════════════════════════════");
    console.log("✨ Placeholder Images Deleted!");
    console.log("═══════════════════════════════════════");
    console.log(`📊 Summary:`);
    console.log(`  • Total images before: ${allImages.length}`);
    console.log(`  • Placeholders deleted: ${deletedCount}`);
    console.log(`  • Remaining images: ${allImages.length - deletedCount}`);
    console.log("\n🎉 Placeholder images have been removed!");
    
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }

  process.exit(0);
}

deletePlaceholderImages();
