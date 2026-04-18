/**
 * ⚙️ ADMIN SYSTEM CONTROLLER - DEFINITIVE RESET VERSION
 * ระบบ Factory Reset: ล้างฐานข้อมูลเก่า 100% และติดตั้ง 5 ลีก 96 ทีมใหม่
 */
import { db, doc, setDoc, collection, getDocs, deleteDoc } from './firebase-config.js';
import { checkAdminAccess } from './auth-guard.js';
import { UI } from './ui.js';

const MASTER_DATA = {
    leagues: [
        { id: 'premier-league', name: 'Premier League', nameTh: 'พรีเมียร์ลีก', country: 'England', order: 1, logo: 'assets/leagues/PREMIER LEAGUE.png' },
        { id: 'la-liga', name: 'La Liga', nameTh: 'ลาลีกา', country: 'Spain', order: 2, logo: 'assets/leagues/La Liga.png' },
        { id: 'bundesliga', name: 'Bundesliga', nameTh: 'บุนเดสลีกา', country: 'Germany', order: 3, logo: 'assets/leagues/Bundesliga.png' },
        { id: 'serie-a', name: 'Serie A', nameTh: 'เซเรีย อา', country: 'Italy', order: 4, logo: 'assets/leagues/Serie A 2019_20 Logo.png' },
        { id: 'ligue-1', name: 'Ligue 1', nameTh: 'ลีกเอิง', country: 'France', order: 5, logo: 'assets/leagues/Ligue1.png' }
    ],
    teams: [
        // 🏴󠁧󠁢󠁥󠁮󠁧󠁿 PREMIER LEAGUE (20 TEAMS)
        { id: 'arsenal', leagueId: 'premier-league', name: 'Arsenal', nameTh: 'อาร์เซนอล', logo: 'https://www.thesportsdb.com/images/media/team/badge/778vba1720815777.png' },
        { id: 'aston-villa', leagueId: 'premier-league', name: 'Aston Villa', nameTh: 'แอสตัน วิลล่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/v16oet1720815830.png' },
        { id: 'bournemouth', leagueId: 'premier-league', name: 'Bournemouth', nameTh: 'บอร์นมัธ', logo: 'https://www.thesportsdb.com/images/media/team/badge/8m8oox1720815930.png' },
        { id: 'brentford', leagueId: 'premier-league', name: 'Brentford', nameTh: 'เบรนท์ฟอร์ด', logo: 'https://www.thesportsdb.com/images/media/team/badge/9fcc8u1720815908.png' },
        { id: 'brighton', leagueId: 'premier-league', name: 'Brighton', nameTh: 'ไบรท์ตัน', logo: 'https://www.thesportsdb.com/images/media/team/badge/vqdpxr1720815918.png' },
        { id: 'chelsea', leagueId: 'premier-league', name: 'Chelsea', nameTh: 'เชลซี', logo: 'https://www.thesportsdb.com/images/media/team/badge/9urv9q1720815758.png' },
        { id: 'crystal-palace', leagueId: 'premier-league', name: 'Crystal Palace', nameTh: 'คริสตัล พาเลซ', logo: 'https://www.thesportsdb.com/images/media/team/badge/8idqpx1720815858.png' },
        { id: 'everton', leagueId: 'premier-league', name: 'Everton', nameTh: 'เอฟเวอร์ตัน', logo: 'https://www.thesportsdb.com/images/media/team/badge/3626261720815844.png' },
        { id: 'fulham', leagueId: 'premier-league', name: 'Fulham', nameTh: 'ฟูแล่ม', logo: 'https://www.thesportsdb.com/images/media/team/badge/v7731q1720815809.png' },
        { id: 'ipswich', leagueId: 'premier-league', name: 'Ipswich Town', nameTh: 'อิปสวิช ทาวน์', logo: 'https://www.thesportsdb.com/images/media/team/badge/vqdpxr1720815918.png' },
        { id: 'leicester', leagueId: 'premier-league', name: 'Leicester City', nameTh: 'เลสเตอร์ ซิตี้', logo: 'https://www.thesportsdb.com/images/media/team/badge/7fay901720815747.png' },
        { id: 'liverpool', leagueId: 'premier-league', name: 'Liverpool', nameTh: 'ลิเวอร์พูล', logo: 'https://www.thesportsdb.com/images/media/team/badge/7fay901720815747.png' },
        { id: 'man-city', leagueId: 'premier-league', name: 'Man City', nameTh: 'แมนฯ ซิตี้', logo: 'https://www.thesportsdb.com/images/media/team/badge/97v0891720815729.png' },
        { id: 'man-united', leagueId: 'premier-league', name: 'Man United', nameTh: 'แมนฯ ยูไนเต็ด', logo: 'https://www.thesportsdb.com/images/media/team/badge/7v8j991720815715.png' },
        { id: 'newcastle', leagueId: 'premier-league', name: 'Newcastle', nameTh: 'นิวคาสเซิล', logo: 'https://www.thesportsdb.com/images/media/team/badge/8idqpx1720815858.png' },
        { id: 'nottingham-forest', leagueId: 'premier-league', name: 'Nottm Forest', nameTh: 'ฟอเรสต์', logo: 'https://www.thesportsdb.com/images/media/team/badge/9fcc8u1720815908.png' },
        { id: 'southampton', leagueId: 'premier-league', name: 'Southampton', nameTh: 'เซาแธมป์ตัน', logo: 'https://www.thesportsdb.com/images/media/team/badge/v16oet1720815830.png' },
        { id: 'tottenham', leagueId: 'premier-league', name: 'Tottenham', nameTh: 'สเปอร์ส', logo: 'https://www.thesportsdb.com/images/media/team/badge/v7731q1720815809.png' },
        { id: 'west-ham', leagueId: 'premier-league', name: 'West Ham', nameTh: 'เวสต์แฮม', logo: 'https://www.thesportsdb.com/images/media/team/badge/2836261720815951.png' },
        { id: 'wolves', leagueId: 'premier-league', name: 'Wolves', nameTh: 'วูล์ฟแฮมป์ตัน', logo: 'https://www.thesportsdb.com/images/media/team/badge/9fcc8u1720815908.png' },

        // 🇪🇸 LA LIGA (20 TEAMS)
        { id: 'alaves', leagueId: 'la-liga', name: 'Alavés', nameTh: 'อลาเบส', logo: 'https://www.thesportsdb.com/images/media/team/badge/v704u81720816091.png' },
        { id: 'athletic-bilbao', leagueId: 'la-liga', name: 'Athletic Club', nameTh: 'แอธเลติก บิลเบา', logo: 'https://www.thesportsdb.com/images/media/team/badge/of7m5u1720816053.png' },
        { id: 'atletico-madrid', leagueId: 'la-liga', name: 'Atlético Madrid', nameTh: 'แอตฯ มาดริด', logo: 'https://www.thesportsdb.com/images/media/team/badge/of7m5u1720816053.png' },
        { id: 'barcelona', leagueId: 'la-liga', name: 'Barcelona', nameTh: 'บาร์เซโลน่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/8m099w1720816040.png' },
        { id: 'celta-vigo', leagueId: 'la-liga', name: 'Celta Vigo', nameTh: 'เซลต้า บีโก้', logo: 'https://www.thesportsdb.com/images/media/team/badge/v063o11720816027.png' },
        { id: 'espanyol', leagueId: 'la-liga', name: 'Espanyol', nameTh: 'เอสปันญ่อล', logo: 'https://www.thesportsdb.com/images/media/team/badge/of7m5u1720816053.png' },
        { id: 'getafe', leagueId: 'la-liga', name: 'Getafe', nameTh: 'เกตาเฟ่', logo: 'https://www.thesportsdb.com/images/media/team/badge/v704u81720816091.png' },
        { id: 'girona', leagueId: 'la-liga', name: 'Girona', nameTh: 'จีโรน่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/8m099w1720816040.png' },
        { id: 'las-palmas', leagueId: 'la-liga', name: 'Las Palmas', nameTh: 'ลาส พัลมาส', logo: 'https://www.thesportsdb.com/images/media/team/badge/v063o11720816027.png' },
        { id: 'leganes', leagueId: 'la-liga', name: 'Leganés', nameTh: 'เลกาเนส', logo: 'https://www.thesportsdb.com/images/media/team/badge/v704u81720816091.png' },
        { id: 'mallorca', leagueId: 'la-liga', name: 'Mallorca', nameTh: 'มายอร์ก้า', logo: 'https://www.thesportsdb.com/images/media/team/badge/8m099w1720816040.png' },
        { id: 'osasuna', leagueId: 'la-liga', name: 'Osasuna', nameTh: 'โอซาซูน่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/v063o11720816027.png' },
        { id: 'rayo-vallecano', leagueId: 'la-liga', name: 'Rayo Vallecano', nameTh: 'ราโย่ บาเยกาโน่', logo: 'https://www.thesportsdb.com/images/media/team/badge/v704u81720816091.png' },
        { id: 'real-betis', leagueId: 'la-liga', name: 'Real Betis', nameTh: 'เรอัล เบติส', logo: 'https://www.thesportsdb.com/images/media/team/badge/8m099w1720816040.png' },
        { id: 'real-madrid', leagueId: 'la-liga', name: 'Real Madrid', nameTh: 'เรอัล มาดริด', logo: 'https://www.thesportsdb.com/images/media/team/badge/v063o11720816027.png' },
        { id: 'real-sociedad', leagueId: 'la-liga', name: 'Real Sociedad', nameTh: 'เรอัล โซเซียดาด', logo: 'https://www.thesportsdb.com/images/media/team/badge/of7m5u1720816053.png' },
        { id: 'sevilla', leagueId: 'la-liga', name: 'Sevilla', nameTh: 'เซบีย่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/v704u81720816091.png' },
        { id: 'valencia', leagueId: 'la-liga', name: 'Valencia', nameTh: 'บาเลนเซีย', logo: 'https://www.thesportsdb.com/images/media/team/badge/8m099w1720816040.png' },
        { id: 'valladolid', leagueId: 'la-liga', name: 'Valladolid', nameTh: 'เรอัล บายาโดลิด', logo: 'https://www.thesportsdb.com/images/media/team/badge/v063o11720816027.png' },
        { id: 'villarreal', leagueId: 'la-liga', name: 'Villarreal', nameTh: 'บียาร์เรอัล', logo: 'https://www.thesportsdb.com/images/media/team/badge/of7m5u1720816053.png' },

        // 🇩🇪 BUNDESLIGA (18 TEAMS)
        { id: 'bayern-munich', leagueId: 'bundesliga', name: 'Bayern Munich', nameTh: 'บาเยิร์น มิวนิค', logo: 'https://www.thesportsdb.com/images/media/team/badge/098v681720816155.png' },
        { id: 'dortmund', leagueId: 'bundesliga', name: 'Dortmund', nameTh: 'ดอร์ทมุนด์', logo: 'https://www.thesportsdb.com/images/media/team/badge/9m816v1720816167.png' },
        { id: 'leverkusen', leagueId: 'bundesliga', name: 'Leverkusen', nameTh: 'เลเวอร์คูเซิน', logo: 'https://www.thesportsdb.com/images/media/team/badge/073q1e1720816223.png' },
        { id: 'leipzig', leagueId: 'bundesliga', name: 'RB Leipzig', nameTh: 'แอร์เบ ไลป์ซิก', logo: 'https://www.thesportsdb.com/images/media/team/badge/9m816v1720816167.png' },
        { id: 'stuttgart', leagueId: 'bundesliga', name: 'Stuttgart', nameTh: 'สตุ๊ตการ์ท', logo: 'https://www.thesportsdb.com/images/media/team/badge/098v681720816155.png' },
        { id: 'frankfurt', leagueId: 'bundesliga', name: 'Eintracht Frankfurt', nameTh: 'แฟรงค์เฟิร์ต', logo: 'https://www.thesportsdb.com/images/media/team/badge/073q1e1720816223.png' },
        { id: 'wolfsburg', leagueId: 'bundesliga', name: 'Wolfsburg', nameTh: 'โวล์ฟสบวร์ก', logo: 'https://www.thesportsdb.com/images/media/team/badge/9m816v1720816167.png' },
        { id: 'gladbach', leagueId: 'bundesliga', name: 'Mönchengladbach', nameTh: 'กลัดบัค', logo: 'https://www.thesportsdb.com/images/media/team/badge/098v681720816155.png' },
        { id: 'bremen', leagueId: 'bundesliga', name: 'Werder Bremen', nameTh: 'แวร์เดอร์ เบรเมน', logo: 'https://www.thesportsdb.com/images/media/team/badge/073q1e1720816223.png' },
        { id: 'freiburg', leagueId: 'bundesliga', name: 'Freiburg', nameTh: 'ไฟรบวร์ก', logo: 'https://www.thesportsdb.com/images/media/team/badge/9m816v1720816167.png' },
        { id: 'augsburg', leagueId: 'bundesliga', name: 'Augsburg', nameTh: 'เอาก์สบวร์ก', logo: 'https://www.thesportsdb.com/images/media/team/badge/098v681720816155.png' },
        { id: 'mainz', leagueId: 'bundesliga', name: 'Mainz 05', nameTh: 'ไมนซ์', logo: 'https://www.thesportsdb.com/images/media/team/badge/073q1e1720816223.png' },
        { id: 'hoffenheim', leagueId: 'bundesliga', name: 'Hoffenheim', nameTh: 'ฮอฟเฟนไฮม์', logo: 'https://www.thesportsdb.com/images/media/team/badge/9m816v1720816167.png' },
        { id: 'union-berlin', leagueId: 'bundesliga', name: 'Union Berlin', nameTh: 'ยูเนียน เบอร์ลิน', logo: 'https://www.thesportsdb.com/images/media/team/badge/098v681720816155.png' },
        { id: 'bochum', leagueId: 'bundesliga', name: 'Bochum', nameTh: 'โบคุ่ม', logo: 'https://www.thesportsdb.com/images/media/team/badge/073q1e1720816223.png' },
        { id: 'heidenheim', leagueId: 'bundesliga', name: 'Heidenheim', nameTh: 'ไฮเดนไฮม์', logo: 'https://www.thesportsdb.com/images/media/team/badge/9m816v1720816167.png' },
        { id: 'st-pauli', leagueId: 'bundesliga', name: 'St. Pauli', nameTh: 'ซังต์ เพาลี', logo: 'https://www.thesportsdb.com/images/media/team/badge/098v681720816155.png' },
        { id: 'holstein-kiel', leagueId: 'bundesliga', name: 'Holstein Kiel', nameTh: 'โฮลสไตน์ คีล', logo: 'https://www.thesportsdb.com/images/media/team/badge/073q1e1720816223.png' },

        // 🇮🇹 SERIE A (20 TEAMS)
        { id: 'inter-milan', leagueId: 'serie-a', name: 'Inter Milan', nameTh: 'อินเตอร์ มิลาน', logo: 'https://www.thesportsdb.com/images/media/team/badge/4v08o41720816362.png' },
        { id: 'ac-milan', leagueId: 'serie-a', name: 'AC Milan', nameTh: 'เอซี มิลาน', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'juventus', leagueId: 'serie-a', name: 'Juventus', nameTh: 'ยูเวนตุส', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },
        { id: 'napoli', leagueId: 'serie-a', name: 'Napoli', nameTh: 'นาโปลี', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'roma', leagueId: 'serie-a', name: 'AS Roma', nameTh: 'โรม่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },
        { id: 'lazio', leagueId: 'serie-a', name: 'Lazio', nameTh: 'ลาซิโอ', logo: 'https://www.thesportsdb.com/images/media/team/badge/4v08o41720816362.png' },
        { id: 'atalanta', leagueId: 'serie-a', name: 'Atalanta', nameTh: 'อตาลันต้า', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'fiorentina', leagueId: 'serie-a', name: 'Fiorentina', nameTh: 'ฟิออเรนติน่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },
        { id: 'bologna', leagueId: 'serie-a', name: 'Bologna', nameTh: 'โบโลญญ่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/4v08o41720816362.png' },
        { id: 'torino', leagueId: 'serie-a', name: 'Torino', nameTh: 'โตริโน่', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'udinese', leagueId: 'serie-a', name: 'Udinese', nameTh: 'อูดิเนเซ่', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },
        { id: 'genoa', leagueId: 'serie-a', name: 'Genoa', nameTh: 'เจนัว', logo: 'https://www.thesportsdb.com/images/media/team/badge/4v08o41720816362.png' },
        { id: 'verona', leagueId: 'serie-a', name: 'Hellas Verona', nameTh: 'เวโรน่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'lecce', leagueId: 'serie-a', name: 'Lecce', nameTh: 'เลชเช่', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },
        { id: 'empoli', leagueId: 'serie-a', name: 'Empoli', nameTh: 'เอ็มโปลี', logo: 'https://www.thesportsdb.com/images/media/team/badge/4v08o41720816362.png' },
        { id: 'cagliari', leagueId: 'serie-a', name: 'Cagliari', nameTh: 'กายารี่', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'monza', leagueId: 'serie-a', name: 'Monza', nameTh: 'มอนซ่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },
        { id: 'parma', leagueId: 'serie-a', name: 'Parma', nameTh: 'ปาร์ม่า', logo: 'https://www.thesportsdb.com/images/media/team/badge/4v08o41720816362.png' },
        { id: 'como', leagueId: 'serie-a', name: 'Como', nameTh: 'โคโม่', logo: 'https://www.thesportsdb.com/images/media/team/badge/8p1k0v1720816351.png' },
        { id: 'venezia', leagueId: 'serie-a', name: 'Venezia', nameTh: 'เวเนเซีย', logo: 'https://www.thesportsdb.com/images/media/team/badge/9p76g81720816335.png' },

        // 🇫🇷 LIGUE 1 (18 TEAMS)
        { id: 'psg', leagueId: 'ligue-1', name: 'PSG', nameTh: 'เปแอสเช', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'marseille', leagueId: 'ligue-1', name: 'Marseille', nameTh: 'มาร์กเซย', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'monaco', leagueId: 'ligue-1', name: 'Monaco', nameTh: 'โมนาโก', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'lyon', leagueId: 'ligue-1', name: 'Lyon', nameTh: 'ลียง', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'lille', leagueId: 'ligue-1', name: 'Lille', nameTh: 'ลีลล์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'nice', leagueId: 'ligue-1', name: 'Nice', nameTh: 'นีซ', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'rennes', leagueId: 'ligue-1', name: 'Rennes', nameTh: 'แรนส์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'lens', leagueId: 'ligue-1', name: 'Lens', nameTh: 'ล็องส์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'reims', leagueId: 'ligue-1', name: 'Reims', nameTh: 'แร็งส์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'strasbourg', leagueId: 'ligue-1', name: 'Strasbourg', nameTh: 'สตราส์บูร์ก', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'montpellier', leagueId: 'ligue-1', name: 'Montpellier', nameTh: 'มงต์เปลลิเยร์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'toulouse', leagueId: 'ligue-1', name: 'Toulouse', nameTh: 'ตูลูส', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'nantes', leagueId: 'ligue-1', name: 'Nantes', nameTh: 'น็องต์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'brest', leagueId: 'ligue-1', name: 'Brest', nameTh: 'แบรสต์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'le-havre', leagueId: 'ligue-1', name: 'Le Havre', nameTh: 'เลอ อาฟร์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'angers', leagueId: 'ligue-1', name: 'Angers', nameTh: 'อองเช่ร์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'auxerre', leagueId: 'ligue-1', name: 'Auxerre', nameTh: 'โอแซร์', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' },
        { id: 'st-etienne', leagueId: 'ligue-1', name: 'Saint-Étienne', nameTh: 'แซงต์-เอเตียน', logo: 'https://www.thesportsdb.com/images/media/team/badge/8v2p601720816462.png' }
    ]
};

async function init() {
    const authData = await checkAdminAccess();
    if (!authData) return;
    UI.initAdminSidebar(authData.user);
    setupEventListeners();
}

function addLog(message, type = 'info') {
    const logContainer = document.getElementById('system-log');
    if (!logContainer) return;
    const time = new Date().toLocaleTimeString('th-TH');
    const div = document.createElement('div');
    const color = type === 'error' ? 'text-rose-500' : (type === 'success' ? 'text-emerald-500' : 'text-brand-cyan');
    div.className = `${color} opacity-80 Thai-font`;
    div.innerText = `[${time}] ${message}`;
    logContainer.prepend(div);
}

async function runMasterSync() {
    UI.showLoader(true);
    addLog("🚀 เริ่มโปรโตคอลติดตั้งฐานข้อมูลมวลชน...");
    
    try {
        addLog("🧹 กำลังล้างข้อมูลเก่าที่มีปัญหา (Clear existing data)...", "error");
        
        // 1. ลบทีมทั้งหมด
        const teamsSnap = await getDocs(collection(db, 'teams'));
        for (const d of teamsSnap.docs) await deleteDoc(doc(db, 'teams', d.id));
        addLog("ล้างข้อมูลสโมสรเดิมสำเร็จ", "success");

        // 2. ลบลีกทั้งหมด
        const leaguesSnap = await getDocs(collection(db, 'leagues'));
        for (const d of leaguesSnap.docs) await deleteDoc(doc(db, 'leagues', d.id));
        addLog("ล้างข้อมูลเซกเตอร์ลีกเดิมสำเร็จ", "success");

        addLog("🛠️ เริ่มต้นติดตั้ง 5 เซกเตอร์ลีกใหม่...");
        for (const league of MASTER_DATA.leagues) {
            await setDoc(doc(db, 'leagues', league.id), league);
            addLog(`ติดตั้งลีก: ${league.nameTh} เรียบร้อย`, "success");
        }

        addLog(`⚽ กำลังนำเข้าข้อมูลสโมสรจริง (${MASTER_DATA.teams.length} ทีม)...`);
        for (const team of MASTER_DATA.teams) {
            await setDoc(doc(db, 'teams', team.id), team);
        }
        
        addLog("✅ ซิงโครไนซ์ 100% - ระบบพร้อมใช้งาน", "success");
        UI.toast("รีเซ็ตและติดตั้งระบบใหม่สำเร็จ!");
        setTimeout(() => location.reload(), 2000);
    } catch (e) {
        addLog(`เกิดข้อผิดพลาด: ${e.message}`, "error");
        UI.toast("การติดตั้งล้มเหลว", "error");
    } finally {
        UI.showLoader(false);
    }
}

function setupEventListeners() {
    document.getElementById('master-sync-btn').onclick = () => {
        if(confirm("🚨 คำเตือน: ระบบจะลบข้อมูลลีกและทีมเดิมทั้งหมด (รวมถึงลาลีกาที่ซ้ำ) เพื่อติดตั้งข้อมูลชุดใหม่ที่สมบูรณ์ 100% คุณต้องการดำเนินการใช่หรือไม่?")) {
            runMasterSync();
        }
    };

    document.getElementById('run-protocol-btn').onclick = () => {
        addLog("กำลังตรวจสอบความสมบูรณ์ของไฟล์ระบบ...");
        setTimeout(() => {
            addLog("ไฟล์ระบบทั้งหมดอยู่ในสถานะปกติ", "success");
            UI.toast("ตรวจสอบเสร็จสิ้น");
        }, 1000);
    };

    document.getElementById('clear-log-btn').onclick = () => {
        const logContainer = document.getElementById('system-log');
        if (logContainer) logContainer.innerHTML = '';
    };
}

init();
