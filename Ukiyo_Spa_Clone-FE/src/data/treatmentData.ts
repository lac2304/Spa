export const treatmentMap: Record<string, any> = {
  // Da bị đỏ, kích ứng
  'Redness': {
    title: "Phục Hồi Da Nhạy Cảm & Giảm Đỏ",
    description: "Làn da đang bị tổn thương hàng rào bảo vệ, cần làm dịu tức thì bằng hoạt chất phục hồi.",
    steps: ["Làm sạch dịu nhẹ", "Điện di tinh chất Skin-Soothing", "Đắp mặt nạ làm dịu", "Khóa ẩm phục hồi"],
    recommendServices: [
      {
        name: "12 bước chăm sóc da mặt",
        url: "/dich-vu/cham-soc-da/12b-cham-soc-da-mat"
      },
      {
        name: "12B+ Phục hồi da chuyên sâu",
        url: "dich-vu/cham-soc-da/12b-phuc-hoi-da-chuyen-sau"
      }
    ]
  },

  // Các đốm thâm, nám
  'dark spots': {
    title: "Xử Lý Sắc Tố & Mờ Thâm Nám",
    description: "Tập trung phá hủy hắc sắc tố Melanin và làm đều màu da vùng bị sạm.",
    steps: ["Tẩy tế bào chết hóa học", "Chạy Vitamin C/Arbutin", "Đắp mặt nạ dưỡng sáng", "Thoa kem đặc trị thâm"],
    recommendServices: [
      {
        name: "12 bước chăm sóc da mặt",
        url: "/dich-vu/cham-soc-da/12b-cham-soc-da-mat"
      },
      {
        name: "12B+ Thải độc chì",
        url: "/dich-vu/cham-soc-da/12b-thai-doc-chi"
      }
    ]
  },

  // Mụn viêm (có sưng đỏ)
  'inflammatory acne': {
    title: "Đặc Trị Mụn Viêm Chuẩn Y Khoa",
    description: "Tiêu diệt vi khuẩn gây mụn, giảm sưng và ngăn ngừa để lại sẹo lõm.",
    steps: ["Sát khuẩn bề mặt", "Lấy nhân mụn vô trùng", "Chiếu ánh sáng Blue Light diệt khuẩn", "Thoa kháng sinh tại chỗ"],
    recommendServices: [
      {
        name: "12 bước chăm sóc da mặt",
        url: "/dich-vu/cham-soc-da/12b-cham-soc-da-mat"
      },
      {
        name: "Nặn mụn Chuyên sâu",
        url: "/dich-vu/cham-soc-da/nan-mun-chuyen-sau"
      }
    ]
  },

  // Mụn đầu đen
  'non inflammatory acne black heads': {
    title: "Sạch Sâu & Loại Bỏ Mụn Đầu Đen",
    description: "Làm sạch lỗ chân lông bị bít tắc và ngăn ngừa mụn tái phát.",
    steps: ["Xông hơi mở lỗ chân lông", "Hút mụn bằng máy hút chân không", "Cà da chết sóng siêu âm", "Thoa tinh chất se khít"],
    recommendServices: [
      {
        name: "12 bước chăm sóc da mặt",
        url: "/dich-vu/cham-soc-da/12b-cham-soc-da-mat"
      },
      {
        name: "12B+ Nano Diệp lục & Collagen",
        url: "/dich-vu/cham-soc-da/12b-nano-diep-luc-collagen"
      }
    ]
  },

  // Mụn đầu trắng (mụn ẩn/mụn cám)
  'non inflammatory acne white heads': {
    title: "Xử Lý Mụn Ẩn & Mụn Đầu Trắng",
    description: "Giải phóng bã nhờn tích tụ dưới da mà không gây tổn thương mô.",
    steps: ["Tẩy trang sâu", "Peel da nhẹ nhàng để đẩy mụn", "Lấy nhân mụn đầu trắng", "Đắp mặt nạ cân bằng dầu"],
    recommendServices: [
      {
        name: "12 bước chăm sóc da mặt",
        url: "/dich-vu/cham-soc-da/12b-cham-soc-da-mat"
      }
    ]
  },

  // Rối loạn sắc tố
  'pigmentation': {
    title: "Điều Trị Rối Loạn Sắc Tố Da",
    description: "Cân bằng lại tông màu da và ngăn chặn sự hình thành các mảng sắc tố mới.",
    steps: ["Sử dụng Laser/IPL điều trị sắc tố", "Điện di tinh chất ức chế Melanin", "Thoa kem dưỡng phục hồi", "Kem chống nắng vật lý"],
    recommendServices: [
      {
        name: "12B+ Mặt nạ vàng",
        url: "/dich-vu/cham-soc-da/12b-mat-na-chi-vang"
      },
    ]
  },

  // Lỗ chân lông to
  'pores': {
    title: "Thu Nhỏ Lỗ Chân Lông & Kiềm Dầu",
    description: "Cải thiện cấu trúc bề mặt da, giúp da mịn màng và giảm tiết bã nhờn.",
    steps: ["Làm sạch sâu Aqua Peel", "Phi kim/Lăn kim nano thu nhỏ lỗ chân lông", "Chạy máy lạnh se khít", "Mặt nạ đất sét khoáng"],
    recommendServices: [
      {
        name: "Lăn kim",
        url: "/dich-vu/cham-soc-da/lan-kim"
      }
    ]
  },

  // Nếp nhăn, lão hóa
  'wrinkles': {
    title: "Trẻ Hóa & Xóa Nhăn Toàn Diện",
    description: "Kích thích Collagen và Elastin tự thân để làm đầy các rãnh nhăn.",
    steps: ["Massage nâng cơ mặt", "Chạy công nghệ HIFU/RF nâng cơ", "Điện di tinh chất Collagen thủy phân", "Thoa kem dưỡng chống lão hóa"],
    recommendServices: [
      {
        name: "12S+ Thải độc da",
        url: "/dich-vu/cham-soc-da/12b-thai-doc-da"
      },
      {
        name: "12B+ Mặt nạ vàng",
        url: "/dich-vu/cham-soc-da/12b-mat-na-vang"
      }
    ]
  }
};