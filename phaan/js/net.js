// 👥 Hồ Sơ Phá Án – phòng nhiều máy online dùng simplenet.js:
// Hai chế độ: 'shared' (Chung hồ sơ – mọi máy thấy y như nhau) và 'split'
// (Chia hồ sơ – mỗi người giữ một phần tài liệu, đọc cho nhau nghe hoặc chia sẻ lên bàn).
// Luật nằm ở engine.js; file này chỉ là lớp mạng mỏng bọc DEF cho main.js.
import { makeNet } from '../../shared/net/simplenet.js?v=302';
import { DEF } from './def.js?v=1';
export const NET = makeNet(DEF);
export { DEF };
