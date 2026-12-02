import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Room, RoomDocument, RoomStatus } from '../../entities/room.entity.js';
import { UsersService } from '../users/users.service.js';

interface HistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface CachedReply {
  reply: string;
  at: number;
  rooms: SuggestedRoom[];
}

export interface SuggestedRoom {
  id: string;
  name: string;
  city: string;
  price: number;
  image: string;
}

function toSuggestions(rooms: any[]): SuggestedRoom[] {
  return rooms.slice(0, 3).map((r: any) => ({
    id: String(r._id),
    name: r.name,
    city: r.address?.city || r.address?.province || '',
    price: r.pricePerNight || 0,
    image: r.images?.[0] || '',
  }));
}

@Injectable()
export class ChatService implements OnModuleInit {
  /** Cache ngắn hạn cho câu hỏi lặp lại — trả lời gần như ngay lập tức. */
  private readonly cache = new Map<string, CachedReply>();
  private readonly cacheTtl = 5 * 60 * 1000;
  private roomsCache: { rooms: any[]; at: number } | null = null;

  constructor(
    @InjectModel(Room.name) private readonly roomModel: Model<RoomDocument>,
    private readonly usersService: UsersService,
  ) {}

  /** Nạp sẵn 3 câu gợi ý phổ biến để bấm chip là có đáp án ngay. */
  onModuleInit(): void {
    const quick = ['Phòng Đà Lạt', 'Dưới 1 triệu', 'Cho 4 khách'];
    for (const question of quick) {
      void this.reply(question).catch(() => undefined);
    }
  }

  private async getRooms(): Promise<any[]> {
    if (this.roomsCache && Date.now() - this.roomsCache.at < 30_000) {
      return this.roomsCache.rooms;
    }
    const rooms = await this.roomModel
      .find({ status: RoomStatus.AVAILABLE })
      .select('name roomType pricePerNight capacity address amenities rating totalReviews images')
      .limit(60)
      .lean()
      .exec();
    this.roomsCache = { rooms, at: Date.now() };
    return rooms;
  }

  async reply(
    message: string,
    history: HistoryItem[] = [],
    userId?: string,
  ): Promise<{ reply: string; rooms: SuggestedRoom[] }> {
    const text = (message || '').trim();
    const cacheKey = text.toLowerCase().replace(/\s+/g, ' ');

    const hit = this.cache.get(cacheKey);
    if (hit && Date.now() - hit.at < this.cacheTtl) {
      return { reply: hit.reply, rooms: hit.rooms };
    }

    // Chỉ lấy các phòng có liên quan để prompt ngắn hơn → Gemini trả lời nhanh hơn.
    const rooms = await this.getRooms();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { reply: this.localReply(text, rooms), rooms: toSuggestions(rooms) };
    }

    const picked = this.pickRooms(text, rooms).slice(0, 6);
    const roomContext = picked
      .map((r: any, i: number) => {
        const place = r.address?.city || r.address?.province || '';
        const price = Number(r.pricePerNight || 0).toLocaleString('vi-VN');
        return `${i + 1}. ${r.name} | ${place} | ${price}đ | ${r.capacity} khách | ★${r.rating ?? 5}`;
      })
      .join('\n');

    const systemPrompt =
      'Bạn là trợ lý của HD Home. Trả lời tiếng Việt, TỐI ĐA 4 câu, tối đa 3 phòng, mỗi phòng một dòng ngắn. ' +
      'Không dùng ký hiệu **, *, ` hoặc danh sách markdown. Viết đầy đủ mỗi câu, không bỏ ngỏ ý đang viết. ' +
      'Chỉ dùng dữ liệu phòng dưới đây; nêu tên phòng và giá, không bịa đặt. Nếu không khớp, gợi ý lọc trên trang chủ. ' +
      'KHÔNG trả lời chủ đề ngoài đặt phòng.\n\nPHÒNG:\n' +
      (roomContext || '(chưa có phòng)');

    const contents: { role: string; parts: { text: string }[] }[] = [];
    for (const h of history.slice(-2)) {
      contents.push({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(h.content || '').slice(0, 600) }],
      });
    }
    contents.push({ role: 'user', parts: [{ text: text.slice(0, 1000) }] });

    const primary = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const models = [primary, 'gemini-flash-lite-latest'].filter(
      (m, i, arr) => arr.indexOf(m) === i,
    );

    let data: any = null;
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: { temperature: 0.3, maxOutputTokens: 512 },
            }),
            signal: AbortSignal.timeout(6000),
          },
        );
        if (res.ok) {
          data = await res.json();
          break;
        }
      } catch {
        // Thử model dự phòng tiếp theo, không sleep để tránh cộng dồn độ trễ.
      }
    }

    const candidate = data?.candidates?.[0];
    const fromAi = !!candidate && candidate.finishReason !== 'MAX_TOKENS';
    // Bị cắt do giới hạn token hoặc AI lỗi → dùng câu trả lời rule-based (viết trọn ý).
    const reply = fromAi
      ? candidate?.content?.parts?.map((p: any) => p.text).join('')?.trim() ||
        this.localReply(text, rooms)
      : this.localReply(text, rooms);

    // Chỉ cache câu trả lời AI thành công; không cache fallback để lần sau vẫn thử lại AI.
    if (fromAi) {
      this.cache.set(cacheKey, { reply, at: Date.now(), rooms: toSuggestions(picked) });
      if (this.cache.size > 200) {
        const oldest = this.cache.keys().next().value;
        if (oldest !== undefined) this.cache.delete(oldest);
      }
    }

    if (userId) {
      try {
        await this.usersService.appendChatHistory(userId, text, reply);
      } catch {
        // Lưu lịch sử thất bại không ảnh hưởng câu trả lời.
      }
    }

    return { reply, rooms: toSuggestions(picked) };
  }

  /** Lọc nhanh theo địa điểm/giá/số khách rồi mới đưa vào ngữ cảnh cho Gemini. */
  private pickRooms(message: string, rooms: any[]): any[] {
    const m = message.toLowerCase();
    let picked = rooms.slice();

    const place = rooms
      .map((r) => r.address?.city || r.address?.province || '')
      .find((c) => c && m.includes(String(c).toLowerCase()));
    if (place) {
      picked = picked.filter((r) => {
        const hay = [r.address?.city, r.address?.province, ...(r.address?.aliases || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(String(place).toLowerCase());
      });
    }

    const budget = m.match(/(\d+(?:[.,]\d+)?)\s*(triệu|trien|nghìn|ngàn|tr|k)(?![a-zà-ỹ])/);
    if (budget) {
      const value = parseFloat(budget[1].replace(',', '.'));
      const unit = budget[2];
      const max = unit === 'k' || unit === 'nghìn' || unit === 'ngàn'
        ? value * 1000
        : value * 1000000;
      const affordable = picked.filter((r) => Number(r.pricePerNight || 0) <= max * 1.2);
      if (affordable.length) picked = affordable;
    }

    const guestMatch = m.match(/(\d+)\s*(khách|người|nguoi)/);
    if (guestMatch) {
      const guests = parseInt(guestMatch[1], 10);
      const fit = picked.filter((r) => Number(r.capacity || 0) >= guests);
      if (fit.length) picked = fit;
    }

    return picked.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  }

  /**
   * Trả lời rule-based khi chưa có GEMINI_API_KEY hoặc Gemini không phản hồi —
   * dùng dữ liệu phòng trong DB để widget vẫn hữu ích.
   */
  private localReply(message: string, rooms: any[]): string {
    const m = (message || '').toLowerCase();
    const fmt = (n: number) => (n || 0).toLocaleString('vi-VN') + 'đ';

    const guestMatch = m.match(/(\d+)\s*(khách|người|nguoi)/);
    const guests = guestMatch ? parseInt(guestMatch[1], 10) : null;

    let maxPrice: number | null = null;
    const priceMatch = m.match(/(\d+(?:[.,]\d+)?)\s*(triệu|trien|nghìn|ngàn|tr|k)(?![a-zà-ỹ])/);
    if (priceMatch) {
      const val = parseFloat(priceMatch[1].replace(',', '.'));
      const unit = priceMatch[2];
      if (unit === 'k' || unit === 'nghìn' || unit === 'ngàn') maxPrice = val * 1000;
      else if (unit === 'tr' || unit === 'triệu' || unit === 'trien') maxPrice = val * 1000000;
    }

    const cities = Array.from(
      new Set(rooms.map((r) => (r.address?.city || '').trim()).filter(Boolean)),
    );
    const city = cities.find((c) => m.includes(String(c).toLowerCase())) || null;

    const amenityKeywords = [
      'wifi', 'hồ bơi', 'ho boi', 'bể bơi', 'bếp', 'bep', 'điều hòa', 'dieu hoa',
      'ban công', 'ban cong', 'đậu xe', 'dau xe',
    ];
    const wantAmenity = amenityKeywords.find((a) => m.includes(a));

    let candidates = rooms.slice();
    if (city) {
      candidates = candidates.filter(
        (r) => (r.address?.city || '').toLowerCase() === String(city).toLowerCase(),
      );
    }
    if (guests) candidates = candidates.filter((r) => Number(r.capacity || 0) >= guests);
    if (maxPrice) candidates = candidates.filter((r) => Number(r.pricePerNight || 0) <= maxPrice!);
    if (wantAmenity) {
      candidates = candidates.filter((r: any) =>
        (r.amenities || []).some((a: string) => a.toLowerCase().includes(wantAmenity)),
      );
    }

    candidates.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));

    if (candidates.length === 0) {
      const fallback = rooms
        .slice()
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 3);
      if (fallback.length === 0) {
        return 'Hiện chưa có phòng khả dụng. Bạn xem danh sách trên trang chủ HD Home nhé.';
      }
      const list = fallback
        .map((r) => `• ${r.name} — ${r.address?.city || 'Việt Nam'} | ${fmt(r.pricePerNight)}/đêm | ★${r.rating ?? 5}`)
        .join('\n');
      return `Tôi chưa tìm thấy phòng khớp yêu cầu. Một số phòng nổi bật:\n${list}\n\nBạn có thể nới điều kiện để tôi tư vấn kỹ hơn.`;
    }

    const top = candidates.slice(0, 3);
    const list = top
      .map((r) => `• ${r.name} — ${r.address?.city || 'Việt Nam'} | ${fmt(r.pricePerNight)}/đêm | ${r.capacity} khách | ★${r.rating ?? 5} (${r.totalReviews ?? 0} đánh giá)`)
      .join('\n');

    let intro = 'Dựa trên yêu cầu của bạn, đây là các phòng phù hợp:';
    if (city) intro = `Các phòng phù hợp tại ${city}:`;
    if (guests && city) intro = `Phòng phù hợp cho ${guests} khách tại ${city}:`;

    let note = '';
    if (top.length < candidates.length) {
      note = `\n\n(Còn ${candidates.length - top.length} phòng khác cũng khớp — lọc thêm trên trang chủ.)`;
    }
    if (!process.env.GEMINI_API_KEY) {
      note += '\n\n(Chat đang ở chế độ cơ bản. Thêm GEMINI_API_KEY vào .env để bật AI.)';
    }

    return `${intro}\n${list}${note}`;
  }
}
