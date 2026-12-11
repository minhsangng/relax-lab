// TOÀN BỘ NỘI DUNG QUY TRÌNH NẰM Ở ĐÂY. Các giá trị (vòng/phút, thời gian, câu hỏi) chỉ là bản minh hoạ:
// hãy sửa theo SOP thực tế của khoa bạn. Thêm khoa mới = thêm một object vào DEPTS.
export const PPE = { q: 'Đầu ca, bạn chuẩn bị bảo hộ thế nào?', o: ['Áo blouse, găng tay, khẩu trang; tóc gọn', 'Chỉ áo blouse cho nhanh', 'Không cần, mình thao tác cẩn thận'], a: 0, why: 'Mẫu bệnh phẩm luôn coi là có nguy cơ lây nhiễm: bảo hộ đủ từ đầu ca.' }
export const SPIN = [
  { l: '3000 vòng/phút – 10 phút', ok: 1 }, { l: '800 vòng/phút – 2 phút', ok: 0 }, { l: '6000 vòng/phút – 30 phút', ok: 0 }
]
export const SPINSET = { rpm: 3000, min: 10, txt: '3000 vòng/phút – 10 phút (minh hoạ, sửa theo SOP)' }
export const DEF = [
  ['Ống có cục đông nhỏ ở đáy.', 'Mẫu đông'],
  ['Nhãn mờ, không đọc được họ tên.', 'Nhãn không đạt'],
  ['Máu thấp hơn vạch lấy mẫu (thiếu thể tích).', 'Thiếu thể tích']
]
export const CLEAN = {
  cent: { q: 'Vệ sinh máy ly tâm sau khi chạy:', o: ['Máy đã dừng hẳn, mang găng, lau rotor và buồng bằng dung dịch khử khuẩn theo quy định', 'Xịt dung dịch thẳng vào máy khi rotor còn quay', 'Chỉ lau vỏ ngoài cho nhanh'], a: 0, why: 'Chỉ làm khi rotor dừng hẳn; khử khuẩn cả buồng và rotor vì có thể có giọt bắn.' },
  an: { q: 'Vệ sinh máy xét nghiệm cuối lô:', o: ['Làm theo lịch bảo trì của máy, lau khay mẫu và bề mặt bằng dung dịch khử khuẩn phù hợp', 'Đổ cồn trực tiếp vào khay mẫu', 'Bỏ qua, mai làm'], a: 0, why: 'Dùng đúng dung dịch theo hướng dẫn nhà sản xuất; bỏ qua sẽ gây nhiễm chéo và lỗi máy.' }
}
export const EVENTS = [
  { q: 'Người mới hỏi: “Máy ly tâm vừa bấm dừng, em mở nắp luôn được không?”', o: ['Đợi rotor dừng hẳn rồi mới mở', 'Mở luôn cho nhanh', 'Mở ra rồi lấy tay hãm rotor'], a: 0, why: 'Rotor còn quay mà mở nắp hoặc đưa tay vào rất nguy hiểm.' },
  { q: 'Đồng nghiệp nhờ: máy bên cạnh báo lỗi, mẫu cấp cứu của họ đang chờ.', o: ['Giúp chạy mẫu cấp cứu đó và ghi lại vào sổ', 'Bỏ qua vì việc mình còn nhiều', 'Chạy giúp nhưng không ghi gì'], a: 0, why: 'Hỗ trợ khi cần nhưng phải ghi lại để truy vết mẫu.' },
  { q: 'Người mới làm đổ ít máu ra bàn, hoảng quá. Bạn hướng dẫn:', o: ['Lau khô bằng khăn giấy rồi thôi', 'Mang găng, phủ giấy thấm, đổ dung dịch khử khuẩn, chờ đủ thời gian rồi lau, bỏ vào thùng rác y tế', 'Để đó, lát lau'], a: 1, why: 'Xử lý đổ máu theo quy trình: giấy thấm, khử khuẩn đủ thời gian, vứt đúng thùng.' },
  { q: 'Người mới hỏi: “Em quên dán nhãn lên ống mẫu rồi, cứ chạy trước được không?”', o: ['Không, dừng lại và xác nhận đúng mẫu của bệnh nhân nào rồi mới tiếp tục', 'Được, nhìn ống đoán là biết', 'Chạy rồi dán sau'], a: 0, why: 'Nhầm mẫu là lỗi nghiêm trọng; mẫu không xác định được thì không chạy.' }
]
export const DEPTS = [
  {
    id: 'hh', n: 'Huyết học', qc: 0, an: 'Máy huyết học',
    kinds: [{ k: 'EDTA', n: 'ống EDTA (tế bào máu)', spin: 0, cap: '#8a4ac0', need: 8 }, { k: 'Citrate', n: 'ống citrate (đông máu)', spin: 1, cap: '#5fa8e0', need: 0 }],
    run: [
      { q: 'Chuẩn bị ống EDTA trước khi nạp vào máy huyết học:', o: ['Lắc mạnh 30 giây', 'Đảo nhẹ ống nhiều lần cho máu trộn đều', 'Nạp luôn, không cần trộn'], a: 1, why: 'Đảo nhẹ để trộn đều mà không gây vỡ hồng cầu; để lắng thì kết quả lệch.' },
      { q: 'Máy báo sẵn sàng. Bước tiếp theo?', o: ['Quét mã mẫu, nạp ống đúng vị trí rồi bấm chạy', 'Bấm chạy trước, nạp mẫu sau', 'Nạp mẫu, nhập mã bệnh nhân sau khi có kết quả'], a: 0, why: 'Đối chiếu mã mẫu trước khi chạy để kết quả đúng người.' }
    ],
    review: { q: 'Máy cảnh báo tiểu cầu thấp bất thường ở một mẫu. Bạn làm gì?', o: ['Trả kết quả luôn', 'Kiểm tra ống có cục đông hoặc xem phiến đồ máu, chạy lại nếu cần rồi mới báo', 'Xoá cảnh báo cho gọn'], a: 1, why: 'Tiểu cầu thấp giả có thể do mẫu đông; kiểm tra trước khi duyệt kết quả.' }
  },
  {
    id: 'sh', n: 'Sinh hoá', qc: 1, an: 'Máy sinh hoá',
    kinds: [{ k: 'Huyết thanh', n: 'ống huyết thanh', spin: 1, cap: '#e0b020', need: 0 }],
    run: [
      { q: 'Nạp ống huyết thanh sau ly tâm vào máy sinh hoá:', o: ['Lắc lại cho đều rồi nạp', 'Giữ ống thẳng đứng, không làm xáo lớp gel hay cặn, kiểm tra không có bọt hoặc fibrin', 'Rót sang ống khác bằng tay không găng'], a: 1, why: 'Làm xáo lớp phân tách hoặc có bọt, fibrin sẽ làm máy hút sai.' },
      { q: 'Trước khi chạy mẫu bệnh nhân, máy cần gì?', o: ['Mẫu QC đạt trong khoảng chấp nhận và thuốc thử còn đủ', 'Chỉ cần máy đã bật', 'Chỉ cần thuốc thử còn nhiều'], a: 0, why: 'QC đạt mới tin được kết quả của cả lô.' }
    ],
    review: { q: 'Một mẫu có kali cao bất thường và ống hơi hồng (tán huyết). Bạn làm gì?', o: ['Trả kết quả luôn', 'Báo mẫu tán huyết, đề nghị lấy lại mẫu', 'Tự hạ giá trị cho hợp lý'], a: 1, why: 'Tán huyết làm kali tăng giả; không trả số sai và tuyệt đối không tự sửa kết quả.' }
  }
]
