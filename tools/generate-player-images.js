#!/usr/bin/env node
/**
 * 🖼️ Generate Mock Player Image Data
 * สร้างข้อมูลรูปนักเตะจำนวน 100 รูปต่อทีม
 *
 * ใช้ placeholder images ชั่วคราวหรือจาก Picsum/Unsplash
 */

const admin = require("firebase-admin");

admin.initializeApp({
  projectId: "duydodeesport",
});

const db = admin.firestore();

/**
 * ข้อมูลนักเตะแต่ละทีม (ตัวอย่าง)
 */
const TEAMS_PLAYERS = {
  arsenal: {
    name: "Arsenal FC",
    players: [
      "Bukayo Saka",
      "Kai Havertz",
      "Gabriel",
      "Martin Ødegaard",
      "Aaron Ramsdale",
      "Ben White",
      "Oleksandr Zinchenko",
      "Reiss Nelson",
      "Gabriel Jesus",
      "Antony",
      "Thomas Partey",
      "Declan Rice",
      "Leandro Trossard",
      "Takehiro Tomiyasu",
      "Jorginho",
      "Fabio Vieira",
      "Albert Lokonga",
      "Emile Smith Rowe",
      "Alex Iwobi",
      "Eddie Nketiah",
      // เพิ่มอีก 80 นักเตะในการใช้จริง
    ],
  },
  "manchester-city": {
    name: "Manchester City",
    players: [
      "Erling Haaland",
      "Kevin De Bruyne",
      "Kasper Schmeichel",
      "Rodri",
      "Alex Akanji",
      "John Stones",
      "Manuel Akanji",
      "Ederson",
      "Kyle Walker",
      "Raphaël Dias",
      "Julian Álvarez",
      "Phil Foden",
      "Riyad Mahrez",
      "Andy Pony",
      "Balotelli",
      "İlkay Gündoğan",
      "Sergio Gómez",
      "Iké Ugbo",
      "Oscar Bobb",
      "Cole Palmer",
    ],
  },
  "manchester-united": {
    name: "Manchester United",
    players: [
      "Bruno Fernandes",
      "Marcus Rashford",
      "Jadon Sancho",
      "Antony",
      "Romário Báez",
      "André Onana",
      "Harry Maguire",
      "Lisandro Martínez",
      "Aaron Wan-Bissaka",
      "Diogo Dalot",
      "Scott McTominay",
      "Casemiro",
      "Jordan Henderson",
      "Donny van de Beek",
      "Amad Diallo",
      "Marcus Rashford",
    ],
  },
  liverpool: {
    name: "Liverpool FC",
    players: [
      "Mohamed Salah",
      "Sadio Mané",
      "Alexis Mac Allister",
      "Dominic Szoboszlai",
      "Alisson Ramses Becker",
      "Van Dijk",
      "Ibrahima Konaté",
      "Joe Gomez",
      "Andrew Robertson",
      "Trent Alexander-Arnold",
      "Jordan Henderson",
      "James Milner",
      "Naby Keïta",
      "Harvey Elliott",
      "Luis García",
      "Roberto Firmino",
    ],
  },
  chelsea: {
    name: "Chelsea FC",
    players: [
      "Cole Palmer",
      "Enzo Fernández",
      "Moisés Caicedo",
      "Reece James",
      "Conor Gallagher",
      "Ben Chilwell",
      "Thiago Silva",
      "Wesley Fofana",
      "Malo Gusto",
      "Robert Sánchez",
      "Nicolas Jackson",
      "Mykhailo Mudryk",
      "Kai Havertz",
      "Raheem Sterling",
      "Christen Pulisic",
      "Axel Disasi",
    ],
  },
};

/**
 * สร้าง placeholder image URL
 */
function generateImageUrl(teamId, playerName, type) {
  const imageType = type === "Portrait" ? "300x400" : "400x300";
  return `https://picsum.photos/${imageType}?random=${Math.random()}&sig=${encodeURIComponent(playerName)}-${teamId}`;
}

/**
 * Main function: Generate and upload image data
 */
async function generatePlayerImages() {
  console.log("🖼️ Generating Player Image Data...\n");

  try {
    let totalImages = 0;

    for (const [teamId, teamData] of Object.entries(TEAMS_PLAYERS)) {
      console.log(`📊 Processing ${teamData.name} (${teamId})...`);

      const batch = db.batch();
      let imagesPerTeam = 0;

      // สร้าง ~120 รูปต่อทีม (โดยใช้นักเตะ ~15 คน x 8 รูปต่อนักเตะ = 120 รูป)
      for (let i = 0; i < 120; i++) {
        const playerIndex = i % teamData.players.length;
        const playerName = teamData.players[playerIndex];
        const types = ["Portrait", "Action", "Render"];
        const type = types[i % types.length];

        const docRef = db.collection("images").doc();
        batch.set(docRef, {
          teamId,
          playerName: `${playerName} #${Math.floor(i / teamData.players.length) + 1}`,
          type,
          imageUrl: generateImageUrl(teamId, playerName, type),
          url: generateImageUrl(teamId, playerName, type),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        imagesPerTeam++;
        totalImages++;
      }

      await batch.commit();
      console.log(`  ✅ Added ${imagesPerTeam} images for ${teamData.name}`);
    }

    console.log("\n═══════════════════════════════════════");
    console.log(`✨ Generated ${totalImages} player images!`);
    console.log("═══════════════════════════════════════\n");
  } catch (error) {
    console.error("❌ Generation Error:", error);
    process.exit(1);
  }

  process.exit(0);
}

generatePlayerImages();
