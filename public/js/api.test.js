/**
 * 🧪 DUYDOODEE API UNIT TESTS
 * ทดสอบฟังก์ชันการ Fetch ข้อมูลผ่านการ Mock Firebase SDK
 */
import { fetchLeagues, fetchTeams } from './api.js';
import { getDocs } from './firebase-config.js';

// 1. จำลอง (Mock) ฟังก์ชันจาก firebase-config.js
jest.mock('./firebase-config.js', () => ({
    db: {},
    collection: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    orderBy: jest.fn(),
    getDocs: jest.fn(),
}));

describe('📦 DUYDOODEE API Engine Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('🏆 fetchLeagues: ควรส่งคืนอาเรย์ของ League พร้อม ID', async () => {
        // จำลองข้อมูลจาก Firestore
        const mockSnap = {
            docs: [
                { id: 'premier-league', data: () => ({ name: 'Premier League', order: 1 }) }
            ]
        };
        getDocs.mockResolvedValue(mockSnap);

        const result = await fetchLeagues();

        expect(result).toHaveLength(1);
        expect(result[0].id).toBe('premier-league');
        expect(result[0].name).toBe('Premier League');
    });

    test('🏟️ fetchTeams: ควรส่งคืนอาเรย์ว่างหากไม่พบข้อมูล', async () => {
        getDocs.mockResolvedValue({ docs: [] });

        const result = await fetchTeams('non-existent-league');

        expect(result).toEqual([]);
    });

    test('🚨 fetchLeagues: ควรจัดการ Error และส่งคืนอาเรย์ว่าง', async () => {
        // ดักจับ console.error เพื่อไม่ให้พ่นลง Terminal ระหว่างเทสต์
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

        getDocs.mockRejectedValue(new Error('Firestore Error'));

        const result = await fetchLeagues();
        expect(result).toEqual([]);
        
        // ตรวจสอบว่า console.error ถูกเรียกด้วย prefix ที่ถูกต้อง
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('🚨 FETCH_LEAGUES:'), expect.anything());

        consoleSpy.mockRestore(); // คืนค่าเดิมให้ console.error
    });

    test('🚨 fetchTeams: ควรจัดการ Error และส่งคืนอาเรย์ว่าง', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

        getDocs.mockRejectedValue(new Error('Firestore Error'));

        const result = await fetchTeams();
        expect(result).toEqual([]);
        
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('🚨 FETCH_TEAMS:'), expect.anything());

        consoleSpy.mockRestore();
    });
});