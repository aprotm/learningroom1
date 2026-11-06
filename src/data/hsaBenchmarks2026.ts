export interface HsaMajorBenchmark {
  majorName: string;
  combo: string;
  originalScore: string;
  hsaScore: number;
  note?: string;
}

export interface HsaUniversityBenchmark {
  code: string;
  shortName: string;
  fullName: string;
  group: "Top Kinh Tế" | "Khối ĐHQGHN (VNU)" | "Công Nghệ & Kỹ Thuật";
  totalMajors: number;
  minHsa: number;
  maxHsa: number;
  topMajorName: string;
  topMajorScore: number;
  sourceUrl: string;
  majors: HsaMajorBenchmark[];
}

export const TOTAL_HSA_BENCHMARK_MAJORS = 432;

export const HSA_UNIVERSITY_BENCHMARKS_2026: HsaUniversityBenchmark[] = [
  {
    "code": "KHA",
    "shortName": "NEU",
    "fullName": "ĐH Kinh tế Quốc dân (NEU)",
    "group": "Top Kinh Tế",
    "totalMajors": 104,
    "minHsa": 86,
    "maxHsa": 127,
    "topMajorName": "Kiểm toán",
    "topMajorScore": 127,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-kinh-te-quoc-dan-KHA.html",
    "majors": [
      {
        "majorName": "Kiểm toán",
        "combo": "Q00",
        "originalScore": "28.84",
        "hsaScore": 127
      },
      {
        "majorName": "Thương mại điện tử",
        "combo": "Q00",
        "originalScore": "28.62",
        "hsaScore": 123
      },
      {
        "majorName": "Logistics và Quản lý chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "28.53",
        "hsaScore": 122
      },
      {
        "majorName": "Kinh doanh quốc tế",
        "combo": "Q00",
        "originalScore": "28.5",
        "hsaScore": 121
      },
      {
        "majorName": "Kinh tế quốc tế",
        "combo": "Q00",
        "originalScore": "28.3",
        "hsaScore": 117
      },
      {
        "majorName": "Kiểm toán tích hợp chứng chỉ quốc tế (ICAEW CFAB)",
        "combo": "Q00",
        "originalScore": "28.25",
        "hsaScore": 116
      },
      {
        "majorName": "Hệ thống thông tin quản lý",
        "combo": "Q00",
        "originalScore": "28.01",
        "hsaScore": 112
      },
      {
        "majorName": "Marketing",
        "combo": "Q00",
        "originalScore": "27.99",
        "hsaScore": 111
      },
      {
        "majorName": "Kinh doanh thương mại",
        "combo": "Q00",
        "originalScore": "27.94",
        "hsaScore": 111
      },
      {
        "majorName": "Logistics và Quản lý CCU tích hợp chứng chỉ Logistic quốc tế (LSIC)",
        "combo": "Q00",
        "originalScore": "27.87",
        "hsaScore": 111
      },
      {
        "majorName": "Quan hệ công chúng",
        "combo": "Q00",
        "originalScore": "27.58",
        "hsaScore": 109
      },
      {
        "majorName": "Kinh tế đầu tư",
        "combo": "Q00",
        "originalScore": "27.56",
        "hsaScore": 108
      },
      {
        "majorName": "Tài chính – Ngân hàng",
        "combo": "Q00",
        "originalScore": "27.43",
        "hsaScore": 108
      },
      {
        "majorName": "Công nghệ tài chính (dự kiến)",
        "combo": "Q00",
        "originalScore": "27.52",
        "hsaScore": 108
      },
      {
        "majorName": "Thống kê kinh tế",
        "combo": "Q00",
        "originalScore": "27.29",
        "hsaScore": 107
      },
      {
        "majorName": "Kế toán",
        "combo": "Q00",
        "originalScore": "27.3",
        "hsaScore": 107
      },
      {
        "majorName": "Phân tích kinh doanh (BA)",
        "combo": "Q00",
        "originalScore": "27.4",
        "hsaScore": 107
      },
      {
        "majorName": "Công nghệ Logistics và Quản trị chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "27.39",
        "hsaScore": 107
      },
      {
        "majorName": "Truyền thông Marketing",
        "combo": "Q00",
        "originalScore": "27.39",
        "hsaScore": 107
      },
      {
        "majorName": "Toán kinh tế",
        "combo": "Q00",
        "originalScore": "27.22",
        "hsaScore": 106
      },
      {
        "majorName": "Quản trị nhân lực",
        "combo": "Q00",
        "originalScore": "27.25",
        "hsaScore": 106
      },
      {
        "majorName": "Phân tích dữ liệu kinh tế (EDA)",
        "combo": "Q00",
        "originalScore": "27.24",
        "hsaScore": 106
      },
      {
        "majorName": "Kinh tế quốc tế",
        "combo": "Q00",
        "originalScore": "27.2",
        "hsaScore": 106
      },
      {
        "majorName": "Kinh tế và quản lý nguồn nhân lực",
        "combo": "Q00",
        "originalScore": "27.07",
        "hsaScore": 105
      },
      {
        "majorName": "Hệ thống thông tin",
        "combo": "Q00",
        "originalScore": "27.09",
        "hsaScore": 105
      },
      {
        "majorName": "Công nghệ tài chính và Ngân hàng số",
        "combo": "Q00",
        "originalScore": "26.86",
        "hsaScore": 104
      },
      {
        "majorName": "Kinh tế phát triển",
        "combo": "Q00",
        "originalScore": "26.79",
        "hsaScore": 103
      },
      {
        "majorName": "Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "26.85",
        "hsaScore": 103
      },
      {
        "majorName": "Kinh doanh số (E-BDB)",
        "combo": "Q00",
        "originalScore": "26.84",
        "hsaScore": 103
      },
      {
        "majorName": "Tài chính và Đầu tư (BFI)",
        "combo": "Q00",
        "originalScore": "26.76",
        "hsaScore": 103
      },
      {
        "majorName": "Kinh tế học",
        "combo": "Q00",
        "originalScore": "26.64",
        "hsaScore": 102
      },
      {
        "majorName": "Quản lý dự án",
        "combo": "Q00",
        "originalScore": "26.67",
        "hsaScore": 102
      },
      {
        "majorName": "Luật kinh tế",
        "combo": "Q00",
        "originalScore": "26.62",
        "hsaScore": 102
      },
      {
        "majorName": "Kế toán tích hợp chứng chỉ quốc tế (ICAEW CFAB)",
        "combo": "Q00",
        "originalScore": "26.62",
        "hsaScore": 102
      },
      {
        "majorName": "Công nghệ Marketing",
        "combo": "Q00",
        "originalScore": "26.68",
        "hsaScore": 102
      },
      {
        "majorName": "Quản trị kinh doanh thương mại",
        "combo": "Q00",
        "originalScore": "26.64",
        "hsaScore": 102
      },
      {
        "majorName": "Ngôn ngữ Anh",
        "combo": "Q00",
        "originalScore": "26.46",
        "hsaScore": 101
      },
      {
        "majorName": "Khoa học tính toán trong Tài chính và Bảo hiểm",
        "combo": "Q00",
        "originalScore": "26.44",
        "hsaScore": 101
      },
      {
        "majorName": "Khoa học dữ liệu",
        "combo": "Q00",
        "originalScore": "26.52",
        "hsaScore": 101
      },
      {
        "majorName": "Kinh tế số (dự kiến)",
        "combo": "Q00",
        "originalScore": "26.51",
        "hsaScore": 101
      },
      {
        "majorName": "Khoa học quản lý",
        "combo": "Q00",
        "originalScore": "26.3",
        "hsaScore": 100
      },
      {
        "majorName": "Luật thương mại quốc tế",
        "combo": "Q00",
        "originalScore": "26.38",
        "hsaScore": 100
      },
      {
        "majorName": "Kiểm toán nội bộ",
        "combo": "Q00",
        "originalScore": "26.39",
        "hsaScore": 100
      },
      {
        "majorName": "Khoa học máy tính",
        "combo": "Q00",
        "originalScore": "26.19",
        "hsaScore": 99
      },
      {
        "majorName": "Quản trị rủi ro định lượng",
        "combo": "Q00",
        "originalScore": "26.15",
        "hsaScore": 99
      },
      {
        "majorName": "An toàn thông tin",
        "combo": "Q00",
        "originalScore": "26",
        "hsaScore": 98
      },
      {
        "majorName": "Quản trị khách sạn",
        "combo": "Q00",
        "originalScore": "26.08",
        "hsaScore": 98
      },
      {
        "majorName": "(1) Tài chính",
        "combo": "Q00",
        "originalScore": "26",
        "hsaScore": 98
      },
      {
        "majorName": "(2) Kinh doanh quốc tế",
        "combo": "Q00",
        "originalScore": "26",
        "hsaScore": 98
      },
      {
        "majorName": "Kinh tế và quản lý đô thị",
        "combo": "Q00",
        "originalScore": "25.9",
        "hsaScore": 97
      },
      {
        "majorName": "(1) Tài chính doanh nghiệp",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(2) Marketing số",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(3) Quản trị Marketing",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(4) Quản trị Kinh doanh quốc tế",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(5) Kinh tế quốc tế",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(6) Logistics và quản lý chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(7) Thương mại điện tử",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "(8) Kiểm toán tích hợp chứng chỉ ACCA",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "Kinh tế học tài chính (FE)",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "Quản trị giải trí và sự kiện",
        "combo": "Q00",
        "originalScore": "25.89",
        "hsaScore": 97
      },
      {
        "majorName": "Công nghệ thông tin",
        "combo": "Q00",
        "originalScore": "25.68",
        "hsaScore": 96
      },
      {
        "majorName": "Quản trị dịch vụ du lịch và lữ hành",
        "combo": "Q00",
        "originalScore": "25.79",
        "hsaScore": 96
      },
      {
        "majorName": "Quản trị kinh doanh (E-BBA)",
        "combo": "Q00",
        "originalScore": "25.74",
        "hsaScore": 96
      },
      {
        "majorName": "Quản trị điều hành thông minh (E-SOM)",
        "combo": "Q00",
        "originalScore": "25.8",
        "hsaScore": 96
      },
      {
        "majorName": "Trí tuệ nhân tạo",
        "combo": "Q00",
        "originalScore": "25.64",
        "hsaScore": 96
      },
      {
        "majorName": "Quản trị nhân lực quốc tế",
        "combo": "Q00",
        "originalScore": "25.75",
        "hsaScore": 96
      },
      {
        "majorName": "Luật kinh doanh",
        "combo": "Q00",
        "originalScore": "25.68",
        "hsaScore": 96
      },
      {
        "majorName": "Quan hệ lao động",
        "combo": "Q00",
        "originalScore": "25.52",
        "hsaScore": 95
      },
      {
        "majorName": "Luật",
        "combo": "Q00",
        "originalScore": "25.52",
        "hsaScore": 95
      },
      {
        "majorName": "Toán ứng dụng (dự kiến)",
        "combo": "Q00",
        "originalScore": "25.6",
        "hsaScore": 95
      },
      {
        "majorName": "Thống kê và Trí tuệ kinh doanh",
        "combo": "Q00",
        "originalScore": "25.54",
        "hsaScore": 95
      },
      {
        "majorName": "Bất động sản",
        "combo": "Q00",
        "originalScore": "25.36",
        "hsaScore": 94
      },
      {
        "majorName": "Bảo hiểm",
        "combo": "Q00",
        "originalScore": "25.35",
        "hsaScore": 94
      },
      {
        "majorName": "Quản lý công",
        "combo": "Q00",
        "originalScore": "25.37",
        "hsaScore": 94
      },
      {
        "majorName": "(1) Kinh tế phát triển",
        "combo": "Q00",
        "originalScore": "25.28",
        "hsaScore": 94
      },
      {
        "majorName": "(2) Ngân hàng",
        "combo": "Q00",
        "originalScore": "25.28",
        "hsaScore": 94
      },
      {
        "majorName": "(3) Công nghệ thông tin và chuyển đổi số",
        "combo": "Q00",
        "originalScore": "25.28",
        "hsaScore": 94
      },
      {
        "majorName": "(4) Bảo hiểm tích hợp chứng chỉ ANZIIF",
        "combo": "Q00",
        "originalScore": "25.28",
        "hsaScore": 94
      },
      {
        "majorName": "Khởi nghiệp và phát triển kinh doanh (BBAE)",
        "combo": "Q00",
        "originalScore": "25.22",
        "hsaScore": 93
      },
      {
        "majorName": "Quản trị chất lượng và Đổi mới (E-MQI)",
        "combo": "Q00",
        "originalScore": "25.12",
        "hsaScore": 93
      },
      {
        "majorName": "(1) Kế toán",
        "combo": "Q00",
        "originalScore": "25.25",
        "hsaScore": 93
      },
      {
        "majorName": "(2) Kế hoạch tài chính",
        "combo": "Q00",
        "originalScore": "25.25",
        "hsaScore": 93
      },
      {
        "majorName": "(3) Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "25.25",
        "hsaScore": 93
      },
      {
        "majorName": "Quản trị khách sạn quốc tế (IHME)",
        "combo": "Q00",
        "originalScore": "24.93",
        "hsaScore": 92
      },
      {
        "majorName": "Kỹ thuật phần mềm",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 92
      },
      {
        "majorName": "Quản trị khách sạn",
        "combo": "Q00",
        "originalScore": "25.05",
        "hsaScore": 92
      },
      {
        "majorName": "Thẩm định giá",
        "combo": "Q00",
        "originalScore": "24.96",
        "hsaScore": 92
      },
      {
        "majorName": "Kinh doanh nông nghiệp",
        "combo": "Q00",
        "originalScore": "24.75",
        "hsaScore": 91
      },
      {
        "majorName": "Quản lý đất đai",
        "combo": "Q00",
        "originalScore": "24.75",
        "hsaScore": 91
      },
      {
        "majorName": "(1) Kinh tế Đầu tư",
        "combo": "Q00",
        "originalScore": "24.83",
        "hsaScore": 91
      },
      {
        "majorName": "(2) Quản trị nhân lực",
        "combo": "Q00",
        "originalScore": "24.83",
        "hsaScore": 91
      },
      {
        "majorName": "(3) Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "24.83",
        "hsaScore": 91
      },
      {
        "majorName": "(4) Quan hệ công chúng",
        "combo": "Q00",
        "originalScore": "24.83",
        "hsaScore": 91
      },
      {
        "majorName": "Quản trị lữ hành",
        "combo": "Q00",
        "originalScore": "24.77",
        "hsaScore": 91
      },
      {
        "majorName": "Quản lý thị trường",
        "combo": "Q00",
        "originalScore": "24.89",
        "hsaScore": 91
      },
      {
        "majorName": "Kinh tế nông nghiệp",
        "combo": "Q00",
        "originalScore": "24.59",
        "hsaScore": 90
      },
      {
        "majorName": "Phát triển quốc tế",
        "combo": "Q00",
        "originalScore": "24.68",
        "hsaScore": 90
      },
      {
        "majorName": "Kinh tế tài nguyên thiên nhiên",
        "combo": "Q00",
        "originalScore": "24.38",
        "hsaScore": 89
      },
      {
        "majorName": "Kinh tế Y tế",
        "combo": "Q00",
        "originalScore": "24.42",
        "hsaScore": 89
      },
      {
        "majorName": "Quản lý tài nguyên và môi trường",
        "combo": "Q00",
        "originalScore": "24.2",
        "hsaScore": 88
      },
      {
        "majorName": "Quản trị công nghiệp sáng tạo",
        "combo": "Q00",
        "originalScore": "24.08",
        "hsaScore": 87
      },
      {
        "majorName": "Thẩm định giá",
        "combo": "Q00",
        "originalScore": "24.1",
        "hsaScore": 87
      },
      {
        "majorName": "Quản lý công và Chính sách (E-PMP)",
        "combo": "Q00",
        "originalScore": "24.05",
        "hsaScore": 87
      },
      {
        "majorName": "Công nghệ môi trường và phát triển bền vững",
        "combo": "Q00",
        "originalScore": "23.48",
        "hsaScore": 86
      }
    ]
  },
  {
    "code": "NTH",
    "shortName": "FTU",
    "fullName": "ĐH Ngoại thương (FTU)",
    "group": "Top Kinh Tế",
    "totalMajors": 37,
    "minHsa": 52,
    "maxHsa": 129,
    "topMajorName": "CT TC Kinh doanh quốc tế",
    "topMajorScore": 129,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-ngoai-thuong-NTH.html",
    "majors": [
      {
        "majorName": "CT TC Kinh doanh quốc tế",
        "combo": "Q00",
        "originalScore": "28.75",
        "hsaScore": 129
      },
      {
        "majorName": "CT TC Kinh tế đối ngoại",
        "combo": "Q00",
        "originalScore": "28.75",
        "hsaScore": 129
      },
      {
        "majorName": "CT ĐHNNQT Logistics toàn cầu và đổi mới chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "28.7",
        "hsaScore": 128
      },
      {
        "majorName": "CT ĐHNNQT Logistics toàn cầu và đổi mới chuỗi cung ứng (Cơ sở HCM)",
        "combo": "Q00",
        "originalScore": "28.5",
        "hsaScore": 125
      },
      {
        "majorName": "CT TC Kinh tế quốc tế",
        "combo": "Q00",
        "originalScore": "28",
        "hsaScore": 117
      },
      {
        "majorName": "CT ĐHNNQT Kinh tế số và Phân tích dữ liệu",
        "combo": "Q00",
        "originalScore": "28",
        "hsaScore": 117
      },
      {
        "majorName": "CT ĐHNNQT Kinh doanh số toàn cầu",
        "combo": "Q00",
        "originalScore": "27.9",
        "hsaScore": 115
      },
      {
        "majorName": "CT ĐHNNQT Kinh doanh quốc tế theo mô hình tiên tiến Nhật Bản",
        "combo": "Q00",
        "originalScore": "27.9",
        "hsaScore": 115
      },
      {
        "majorName": "CT TC Kinh tế đối ngoại (Cơ sở HCM)",
        "combo": "Q00",
        "originalScore": "27.9",
        "hsaScore": 115
      },
      {
        "majorName": "CT ĐHNNQT Truyền thông Marketing tích hợp (Cơ sở HCM)",
        "combo": "Q00",
        "originalScore": "27.65",
        "hsaScore": 111
      },
      {
        "majorName": "CT TC Tài chính - Ngân hàng (Cơ sở HCM)",
        "combo": "Q00",
        "originalScore": "27.45",
        "hsaScore": 108
      },
      {
        "majorName": "CT ĐHNNQT Thương mại số thông minh và đổi mới kinh doanh",
        "combo": "Q00",
        "originalScore": "27.2",
        "hsaScore": 103
      },
      {
        "majorName": "CT ĐHNNQT Marketing số",
        "combo": "Q00",
        "originalScore": "27.2",
        "hsaScore": 103
      },
      {
        "majorName": "CT TC Kế toán - Kiểm toán",
        "combo": "Q00",
        "originalScore": "27.1",
        "hsaScore": 102
      },
      {
        "majorName": "CT ĐHNNQT Kế toán - Kiểm toán theo định hướng ACCA",
        "combo": "Q00",
        "originalScore": "27.1",
        "hsaScore": 102
      },
      {
        "majorName": "CT ĐHNNQT Kiểm toán tích hợp công nghệ",
        "combo": "Q00",
        "originalScore": "27.1",
        "hsaScore": 102
      },
      {
        "majorName": "CT TH Tiếng Trung thương mại",
        "combo": "Q00",
        "originalScore": "36",
        "hsaScore": 100
      },
      {
        "majorName": "CT TC Tài chính - Ngân hàng",
        "combo": "Q00",
        "originalScore": "27",
        "hsaScore": 100
      },
      {
        "majorName": "CT ĐHNNQT Công nghệ tài chính và Tài chính bền vững",
        "combo": "Q00",
        "originalScore": "27",
        "hsaScore": 100
      },
      {
        "majorName": "CT TC Kế toán - Kiểm toán (Cơ sở HCM)",
        "combo": "Q00",
        "originalScore": "26.85",
        "hsaScore": 98
      },
      {
        "majorName": "CT TC Quản trị kinh doanh (Cơ sở HCM)",
        "combo": "Q00",
        "originalScore": "26.8",
        "hsaScore": 97
      },
      {
        "majorName": "CT TC Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "26.6",
        "hsaScore": 93
      },
      {
        "majorName": "CT ĐHNNQT Quản trị nguồn nhân lực số và phát triển tổ chức",
        "combo": "Q00",
        "originalScore": "26.6",
        "hsaScore": 93
      },
      {
        "majorName": "CT TH Trí tuệ nhân tạo cho đổi mới sáng tạo trong kinh tế và kinh doanh",
        "combo": "Q00",
        "originalScore": "34.66",
        "hsaScore": 83
      },
      {
        "majorName": "CT TH Khoa học dữ liệu cho đổi mới sáng tạo trong kinh tế và kinh doanh",
        "combo": "Q00",
        "originalScore": "34.66",
        "hsaScore": 83
      },
      {
        "majorName": "CT TH Khoa học máy tính và dữ liệu trong kinh tế và kinh doanh",
        "combo": "Q00",
        "originalScore": "34.66",
        "hsaScore": 83
      },
      {
        "majorName": "CT TH Tiếng Anh thương mại",
        "combo": "Q00",
        "originalScore": "33.88",
        "hsaScore": 74
      },
      {
        "majorName": "CT ĐHNNQT Kinh doanh sáng tạo và Công nghiệp văn hóa",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT ĐHNNQT Quản lý công nghiệp thông minh",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT TC Luật thương mại quốc tế",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT ĐHNNQT Luật Kinh doanh quốc tế theo mô hình thực hành nghề nghiệp",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT ĐHNNQT Luật Kinh tế và kinh doanh số",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT TH Luật dân sự và tố tụng dân sự",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT ĐHPTQT Kinh tế chính trị quốc tế",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT ĐHNNQT Quản trị khách sạn",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 67
      },
      {
        "majorName": "CT TH Tiếng Pháp thương mại",
        "combo": "Q00",
        "originalScore": "32.25",
        "hsaScore": 53
      },
      {
        "majorName": "CT TH Tiếng Nhật thương mại",
        "combo": "Q00",
        "originalScore": "32.15",
        "hsaScore": 52
      }
    ]
  },
  {
    "code": "QHI",
    "shortName": "UET",
    "fullName": "ĐH Công nghệ – ĐHQGHN (UET)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 20,
    "minHsa": 77,
    "maxHsa": 113,
    "topMajorName": "Kỹ thuật điều khiển và tự động hoá",
    "topMajorScore": 113,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-cong-nghe-dai-hoc-quoc-gia-ha-noi-QHI.html",
    "majors": [
      {
        "majorName": "Kỹ thuật điều khiển và tự động hoá",
        "combo": "Q00",
        "originalScore": "27.78",
        "hsaScore": 113
      },
      {
        "majorName": "Khoa học dữ liệu (CT Khoa học và Kỹ thuật dữ liệu)",
        "combo": "Q00",
        "originalScore": "26.85",
        "hsaScore": 106
      },
      {
        "majorName": "Công nghệ kỹ thuật cơ - điện tử",
        "combo": "Q00",
        "originalScore": "26.86",
        "hsaScore": 106
      },
      {
        "majorName": "Khoa học máy tính",
        "combo": "Q00",
        "originalScore": "26.86",
        "hsaScore": 106
      },
      {
        "majorName": "Kỹ thuật máy tính",
        "combo": "Q00",
        "originalScore": "26.63",
        "hsaScore": 105
      },
      {
        "majorName": "Công nghệ kỹ thuật điện tử – viễn thông",
        "combo": "Q00",
        "originalScore": "26.29",
        "hsaScore": 103
      },
      {
        "majorName": "Trí tuệ nhân tạo",
        "combo": "Q00",
        "originalScore": "26.26",
        "hsaScore": 102
      },
      {
        "majorName": "Kỹ thuật Robot",
        "combo": "Q00",
        "originalScore": "26.05",
        "hsaScore": 102
      },
      {
        "majorName": "Cơ kỹ thuật",
        "combo": "Q00",
        "originalScore": "26.13",
        "hsaScore": 102
      },
      {
        "majorName": "Hệ thống thông tin",
        "combo": "Q00",
        "originalScore": "25.85",
        "hsaScore": 100
      },
      {
        "majorName": "Mạng máy tính và truyền thông dữ liệu",
        "combo": "Q00",
        "originalScore": "26",
        "hsaScore": 100
      },
      {
        "majorName": "Công nghệ vật liệu (CT Công nghệ vật liệu và Vi điện tử)",
        "combo": "Q00",
        "originalScore": "25.67",
        "hsaScore": 98
      },
      {
        "majorName": "Vật lý kỹ thuật",
        "combo": "Q00",
        "originalScore": "25.41",
        "hsaScore": 97
      },
      {
        "majorName": "Kỹ thuật năng lượng",
        "combo": "Q00",
        "originalScore": "25.25",
        "hsaScore": 95
      },
      {
        "majorName": "Công nghệ thông tin",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 94
      },
      {
        "majorName": "Công nghệ hàng không vũ trụ",
        "combo": "Q00",
        "originalScore": "24.49",
        "hsaScore": 90
      },
      {
        "majorName": "Thiết kế công nghiệp và Đồ họa",
        "combo": "Q00",
        "originalScore": "23",
        "hsaScore": 82
      },
      {
        "majorName": "Công nghệ sinh học (CT Công nghệ kỹ thuật sinh học)",
        "combo": "Q00",
        "originalScore": "22.48",
        "hsaScore": 79
      },
      {
        "majorName": "Công nghệ kỹ thuật xây dựng",
        "combo": "Q00",
        "originalScore": "22.51",
        "hsaScore": 79
      },
      {
        "majorName": "Công nghệ nông nghiệp",
        "combo": "Q00",
        "originalScore": "22",
        "hsaScore": 77
      }
    ]
  },
  {
    "code": "QHE",
    "shortName": "UEB",
    "fullName": "ĐH Kinh tế – ĐHQGHN (UEB)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 8,
    "minHsa": 68,
    "maxHsa": 106,
    "topMajorName": "Ngành Kinh tế quốc tế",
    "topMajorScore": 106,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-kinh-te-dai-hoc-quoc-gia-ha-noi-QHE.html",
    "majors": [
      {
        "majorName": "Ngành Kinh tế quốc tế",
        "combo": "Q00",
        "originalScore": "25.17",
        "hsaScore": 106
      },
      {
        "majorName": "Ngành Kế toán",
        "combo": "Q00",
        "originalScore": "24.54",
        "hsaScore": 103
      },
      {
        "majorName": "Ngành Kinh tế",
        "combo": "Q00",
        "originalScore": "24.44",
        "hsaScore": 101
      },
      {
        "majorName": "Ngành Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "24.4",
        "hsaScore": 101
      },
      {
        "majorName": "Ngành Tài chính – Ngân hàng",
        "combo": "Q00",
        "originalScore": "24.4",
        "hsaScore": 101
      },
      {
        "majorName": "Ngành Kinh tế phát triển",
        "combo": "Q00",
        "originalScore": "24.2",
        "hsaScore": 99
      },
      {
        "majorName": "Ngành Quản trị kinh doanh (do Đại học Troy cấp bằng)",
        "combo": "Q00",
        "originalScore": "19",
        "hsaScore": 68
      },
      {
        "majorName": "Ngành Quản trị kinh doanh (do Đại học St.Francis cấp bằng)",
        "combo": "Q00",
        "originalScore": "19",
        "hsaScore": 68
      }
    ]
  },
  {
    "code": "QHF",
    "shortName": "ULIS",
    "fullName": "ĐH Ngoại ngữ – ĐHQGHN (ULIS)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 16,
    "minHsa": 81,
    "maxHsa": 128,
    "topMajorName": "Sư phạm tiếng Anh",
    "topMajorScore": 128,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-ngoai-ngu-dai-hoc-quoc-gia-ha-noi-QHF.html",
    "majors": [
      {
        "majorName": "Sư phạm tiếng Anh",
        "combo": "Q00",
        "originalScore": "28.12",
        "hsaScore": 128
      },
      {
        "majorName": "Sư phạm tiếng Trung Quốc",
        "combo": "Q00",
        "originalScore": "28.11",
        "hsaScore": 128
      },
      {
        "majorName": "Sư phạm tiếng Hàn Quốc",
        "combo": "Q00",
        "originalScore": "27.6",
        "hsaScore": 124
      },
      {
        "majorName": "Sư phạm tiếng Nhật",
        "combo": "Q00",
        "originalScore": "27.1",
        "hsaScore": 120
      },
      {
        "majorName": "Sư phạm tiếng Đức",
        "combo": "Q00",
        "originalScore": "26.1",
        "hsaScore": 113
      },
      {
        "majorName": "Ngôn ngữ Trung Quốc",
        "combo": "Q00",
        "originalScore": "25.65",
        "hsaScore": 110
      },
      {
        "majorName": "Ngôn ngữ Anh",
        "combo": "Q00",
        "originalScore": "25.92",
        "hsaScore": 104
      },
      {
        "majorName": "Ngôn ngữ Hàn Quốc",
        "combo": "Q00",
        "originalScore": "24.3",
        "hsaScore": 101
      },
      {
        "majorName": "Truyền thông quốc tế",
        "combo": "Q00",
        "originalScore": "24.49",
        "hsaScore": 101
      },
      {
        "majorName": "Ngôn ngữ Đức",
        "combo": "Q00",
        "originalScore": "22.8",
        "hsaScore": 91
      },
      {
        "majorName": "Ngôn ngữ Nhật",
        "combo": "Q00",
        "originalScore": "23",
        "hsaScore": 91
      },
      {
        "majorName": "Tiếng Việt và Văn hóa Việt Nam",
        "combo": "Q00",
        "originalScore": "22.26",
        "hsaScore": 87
      },
      {
        "majorName": "Ngôn ngữ Nga",
        "combo": "Q00",
        "originalScore": "22.15",
        "hsaScore": 86
      },
      {
        "majorName": "Tâm lý học giáo dục",
        "combo": "Q00",
        "originalScore": "22.05",
        "hsaScore": 86
      },
      {
        "majorName": "Ngôn ngữ Ả Rập",
        "combo": "Q00",
        "originalScore": "21.05",
        "hsaScore": 82
      },
      {
        "majorName": "Ngôn ngữ Pháp",
        "combo": "Q00",
        "originalScore": "21.45",
        "hsaScore": 81
      }
    ]
  },
  {
    "code": "QHX",
    "shortName": "USSH",
    "fullName": "ĐH KHXH & Nhân văn – ĐHQGHN (USSH)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 29,
    "minHsa": 68,
    "maxHsa": 105,
    "topMajorName": "Tâm lý học",
    "topMajorScore": 105,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-khoa-hoc-xa-hoi-va-nhan-van-dai-hoc-quoc-gia-ha-noi-QHX.html",
    "majors": [
      {
        "majorName": "Tâm lý học",
        "combo": "Q21",
        "originalScore": "25",
        "hsaScore": 105
      },
      {
        "majorName": "Quan hệ công chúng",
        "combo": "Q21",
        "originalScore": "24.2",
        "hsaScore": 99
      },
      {
        "majorName": "Lịch sử",
        "combo": "Q21",
        "originalScore": "24",
        "hsaScore": 98
      },
      {
        "majorName": "Văn học",
        "combo": "Q21",
        "originalScore": "23.91",
        "hsaScore": 97
      },
      {
        "majorName": "Công tác xã hội",
        "combo": "Q21",
        "originalScore": "23.67",
        "hsaScore": 96
      },
      {
        "majorName": "Đông phương học",
        "combo": "Q21",
        "originalScore": "23.23",
        "hsaScore": 93
      },
      {
        "majorName": "Điện ảnh và nghệ thuật đại chúng (ngành Lý luận, lịch sử và phê bình điện ảnh, truyền hình) (dự kiến)",
        "combo": "Q21",
        "originalScore": "23.18",
        "hsaScore": 92
      },
      {
        "majorName": "Chính trị học",
        "combo": "Q21",
        "originalScore": "22.7",
        "hsaScore": 89
      },
      {
        "majorName": "Hàn Quốc học",
        "combo": "Q21",
        "originalScore": "22.73",
        "hsaScore": 89
      },
      {
        "majorName": "Quản trị dịch vụ du lịch và lữ hành",
        "combo": "Q21",
        "originalScore": "22.5",
        "hsaScore": 88
      },
      {
        "majorName": "Truyền thông đa phương tiện",
        "combo": "Q21",
        "originalScore": "22.5",
        "hsaScore": 88
      },
      {
        "majorName": "Hán Nôm",
        "combo": "Q21",
        "originalScore": "22.43",
        "hsaScore": 87
      },
      {
        "majorName": "Xã hội học",
        "combo": "Q21",
        "originalScore": "22.43",
        "hsaScore": 87
      },
      {
        "majorName": "Lưu trữ học",
        "combo": "Q21",
        "originalScore": "22.07",
        "hsaScore": 86
      },
      {
        "majorName": "Báo chí",
        "combo": "Q21",
        "originalScore": "22",
        "hsaScore": 85
      },
      {
        "majorName": "Quốc tế học",
        "combo": "Q21",
        "originalScore": "22",
        "hsaScore": 85
      },
      {
        "majorName": "Ngôn ngữ học",
        "combo": "Q21",
        "originalScore": "21.85",
        "hsaScore": 84
      },
      {
        "majorName": "Văn hóa học",
        "combo": "Q21",
        "originalScore": "21.98",
        "hsaScore": 84
      },
      {
        "majorName": "Nhật Bản học",
        "combo": "Q21",
        "originalScore": "21.6",
        "hsaScore": 83
      },
      {
        "majorName": "Đông Nam Á học",
        "combo": "Q21",
        "originalScore": "21.5",
        "hsaScore": 82
      },
      {
        "majorName": "Thông tin - Thư viện",
        "combo": "Q21",
        "originalScore": "21.5",
        "hsaScore": 82
      },
      {
        "majorName": "Việt Nam học",
        "combo": "Q21",
        "originalScore": "21.5",
        "hsaScore": 82
      },
      {
        "majorName": "Quản trị khách sạn",
        "combo": "Q21",
        "originalScore": "21.24",
        "hsaScore": 80
      },
      {
        "majorName": "Triết học",
        "combo": "Q21",
        "originalScore": "21.25",
        "hsaScore": 80
      },
      {
        "majorName": "Nhân học",
        "combo": "Q21",
        "originalScore": "20.58",
        "hsaScore": 77
      },
      {
        "majorName": "Quản trị văn phòng",
        "combo": "Q21",
        "originalScore": "19.5",
        "hsaScore": 71
      },
      {
        "majorName": "Quản lý thông tin",
        "combo": "Q21",
        "originalScore": "19.27",
        "hsaScore": 70
      },
      {
        "majorName": "Khoa học quản lý",
        "combo": "Q21",
        "originalScore": "19",
        "hsaScore": 68
      },
      {
        "majorName": "Tôn giáo học",
        "combo": "Q21",
        "originalScore": "19",
        "hsaScore": 68
      }
    ]
  },
  {
    "code": "QHT",
    "shortName": "HUS",
    "fullName": "ĐH Khoa học Tự nhiên – ĐHQGHN (HUS)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 28,
    "minHsa": 75,
    "maxHsa": 103,
    "topMajorName": "Toán học",
    "topMajorScore": 103,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-khoa-hoc-tu-nhien-dai-hoc-quoc-gia-ha-noi-QHT.html",
    "majors": [
      {
        "majorName": "Toán học",
        "combo": "Q00",
        "originalScore": "26.35",
        "hsaScore": 103
      },
      {
        "majorName": "Công nghệ Bán dẫn (thuộc ngành Khoa học vật liệu)",
        "combo": "Q00",
        "originalScore": "25.43",
        "hsaScore": 102
      },
      {
        "majorName": "Khoa học dữ liệu",
        "combo": "Q00",
        "originalScore": "26.06",
        "hsaScore": 98
      },
      {
        "majorName": "Khoa học vật liệu",
        "combo": "Q00",
        "originalScore": "24.8",
        "hsaScore": 97
      },
      {
        "majorName": "Toán tin",
        "combo": "Q00",
        "originalScore": "25.69",
        "hsaScore": 96
      },
      {
        "majorName": "Hóa học",
        "combo": "Q00",
        "originalScore": "24.73",
        "hsaScore": 93
      },
      {
        "majorName": "Kỹ thuật điện tử và tin học",
        "combo": "Q00",
        "originalScore": "24.95",
        "hsaScore": 93
      },
      {
        "majorName": "Công nghệ kỹ thuật hóa học",
        "combo": "Q00",
        "originalScore": "24.48",
        "hsaScore": 92
      },
      {
        "majorName": "Khoa học máy tính và thông tin",
        "combo": "Q00",
        "originalScore": "25.28",
        "hsaScore": 92
      },
      {
        "majorName": "Vật lý học",
        "combo": "Q00",
        "originalScore": "24.74",
        "hsaScore": 90
      },
      {
        "majorName": "Công nghệ kỹ thuật hạt nhân",
        "combo": "Q00",
        "originalScore": "24.4",
        "hsaScore": 90
      },
      {
        "majorName": "Khí tượng và khí hậu học",
        "combo": "Q00",
        "originalScore": "23.22",
        "hsaScore": 90
      },
      {
        "majorName": "Địa chất học",
        "combo": "Q00",
        "originalScore": "23.23",
        "hsaScore": 89
      },
      {
        "majorName": "Khoa học thông tin địa không gian",
        "combo": "Q00",
        "originalScore": "24.38",
        "hsaScore": 87
      },
      {
        "majorName": "Môi trường, sức khỏe và an toàn",
        "combo": "Q00",
        "originalScore": "22.52",
        "hsaScore": 85
      },
      {
        "majorName": "Sinh học",
        "combo": "Q00",
        "originalScore": "22",
        "hsaScore": 83
      },
      {
        "majorName": "Quản lý đất đai",
        "combo": "Q00",
        "originalScore": "22.25",
        "hsaScore": 83
      },
      {
        "majorName": "Hải dương học",
        "combo": "Q00",
        "originalScore": "22.4",
        "hsaScore": 80
      },
      {
        "majorName": "Quản lý tài nguyên và môi trường",
        "combo": "Q00",
        "originalScore": "22.75",
        "hsaScore": 80
      },
      {
        "majorName": "Hóa dược",
        "combo": "Q00",
        "originalScore": "23.85",
        "hsaScore": 80
      },
      {
        "majorName": "Tài nguyên và môi trường nước",
        "combo": "Q00",
        "originalScore": "22",
        "hsaScore": 80
      },
      {
        "majorName": "Quản lý phát triển đô thị và bất động sản",
        "combo": "Q00",
        "originalScore": "22.64",
        "hsaScore": 80
      },
      {
        "majorName": "Sinh dược học",
        "combo": "Q00",
        "originalScore": "22.24",
        "hsaScore": 79
      },
      {
        "majorName": "Công nghệ sinh học",
        "combo": "Q00",
        "originalScore": "23.2",
        "hsaScore": 78
      },
      {
        "majorName": "Công nghệ kỹ thuật môi trường",
        "combo": "Q00",
        "originalScore": "22.64",
        "hsaScore": 78
      },
      {
        "majorName": "Khoa học môi trường",
        "combo": "Q00",
        "originalScore": "22.23",
        "hsaScore": 77
      },
      {
        "majorName": "Khoa học và công nghệ thực phẩm",
        "combo": "Q00",
        "originalScore": "23.58",
        "hsaScore": 76
      },
      {
        "majorName": "Địa lý tự nhiên",
        "combo": "Q00",
        "originalScore": "24.2",
        "hsaScore": 75
      }
    ]
  },
  {
    "code": "QHS",
    "shortName": "UEd",
    "fullName": "ĐH Giáo dục – ĐHQGHN (UEd)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 28,
    "minHsa": 64,
    "maxHsa": 124,
    "topMajorName": "Sư phạm Toán học",
    "topMajorScore": 124,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-giao-duc-dai-hoc-quoc-gia-ha-noi-QHS.html",
    "majors": [
      {
        "majorName": "Sư phạm Toán học",
        "combo": "Q21",
        "originalScore": "27.55",
        "hsaScore": 124
      },
      {
        "majorName": "Sư phạm Ngữ văn",
        "combo": "Q21",
        "originalScore": "27.19",
        "hsaScore": 120
      },
      {
        "majorName": "Giáo dục Tiểu học",
        "combo": "Q21",
        "originalScore": "27.18",
        "hsaScore": 120
      },
      {
        "majorName": "Sư phạm Ngữ văn",
        "combo": "Q08; Q09; Q10",
        "originalScore": "27.19",
        "hsaScore": 115
      },
      {
        "majorName": "Sư phạm Lịch sử",
        "combo": "Q08; Q09; Q10",
        "originalScore": "27.18",
        "hsaScore": 115
      },
      {
        "majorName": "Giáo dục Tiểu học",
        "combo": "Q08; Q09; Q10",
        "originalScore": "27.18",
        "hsaScore": 115
      },
      {
        "majorName": "Sư phạm Toán học",
        "combo": "Q02; Q03",
        "originalScore": "27.55",
        "hsaScore": 111
      },
      {
        "majorName": "Giáo dục Mầm non",
        "combo": "Q21",
        "originalScore": "25.85",
        "hsaScore": 111
      },
      {
        "majorName": "Sư phạm Hoá học",
        "combo": "Q02; Q03",
        "originalScore": "27.16",
        "hsaScore": 108
      },
      {
        "majorName": "Giáo dục Tiểu học",
        "combo": "Q02; Q03",
        "originalScore": "27.18",
        "hsaScore": 108
      },
      {
        "majorName": "Sư phạm Toán học",
        "combo": "Q01; Q04; Q05; Q06; Q07",
        "originalScore": "27.55",
        "hsaScore": 107
      },
      {
        "majorName": "Sư phạm Vật lí",
        "combo": "Q01; Q02; Q03; Q04; Q05",
        "originalScore": "26.72",
        "hsaScore": 105
      },
      {
        "majorName": "Giáo dục Mầm non",
        "combo": "Q08; Q09; Q10",
        "originalScore": "25.85",
        "hsaScore": 105
      },
      {
        "majorName": "Sư phạm Hoá học",
        "combo": "Q01; Q06; Q07",
        "originalScore": "27.16",
        "hsaScore": 103
      },
      {
        "majorName": "Giáo dục Tiểu học",
        "combo": "Q01; Q04; Q05; Q06; Q07",
        "originalScore": "27.18",
        "hsaScore": 103
      },
      {
        "majorName": "Sư phạm Lịch sử - Địa lí",
        "combo": "Q08; Q09; Q10",
        "originalScore": "25.28",
        "hsaScore": 101
      },
      {
        "majorName": "Giáo dục Mầm non",
        "combo": "Q02; Q03; Q01; Q04; Q05; Q06; Q07",
        "originalScore": "25.85",
        "hsaScore": 100
      },
      {
        "majorName": "Sư phạm Khoa học Tự nhiên",
        "combo": "Q02; Q03",
        "originalScore": "25.55",
        "hsaScore": 98
      },
      {
        "majorName": "Sư phạm Sinh học",
        "combo": "Q01; Q04; Q05; Q06; Q07",
        "originalScore": "25.55",
        "hsaScore": 94
      },
      {
        "majorName": "Sư phạm Khoa học Tự nhiên",
        "combo": "Q01; Q04; Q05; Q06; Q07",
        "originalScore": "25.55",
        "hsaScore": 94
      },
      {
        "majorName": "Tâm lý học và tâm lý học giáo dục",
        "combo": "Q21",
        "originalScore": "22.25",
        "hsaScore": 86
      },
      {
        "majorName": "Tâm lý học và tâm lý học giáo dục",
        "combo": "Q08; Q09; Q10",
        "originalScore": "22.25",
        "hsaScore": 80
      },
      {
        "majorName": "Tâm lý học và tâm lý học giáo dục",
        "combo": "Q02; Q03",
        "originalScore": "22.25",
        "hsaScore": 78
      },
      {
        "majorName": "Tâm lý học và tâm lý học giáo dục",
        "combo": "Q01; Q04; Q05; Q06; Q07",
        "originalScore": "22.25",
        "hsaScore": 76
      },
      {
        "majorName": "Khoa học giáo dục và khác",
        "combo": "Q21",
        "originalScore": "19.5",
        "hsaScore": 68
      },
      {
        "majorName": "Khoa học giáo dục và khác",
        "combo": "Q02; Q03",
        "originalScore": "19.5",
        "hsaScore": 66
      },
      {
        "majorName": "Khoa học giáo dục và khác",
        "combo": "Q01; Q04; Q05; Q06; Q07",
        "originalScore": "19.5",
        "hsaScore": 65
      },
      {
        "majorName": "Khoa học giáo dục và khác",
        "combo": "Q08; Q09; Q10",
        "originalScore": "19.5",
        "hsaScore": 64
      }
    ]
  },
  {
    "code": "QHY",
    "shortName": "UMP",
    "fullName": "ĐH Y Dược – ĐHQGHN (UMP)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 6,
    "minHsa": 74,
    "maxHsa": 105,
    "topMajorName": "Y khoa",
    "topMajorScore": 105,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-y-duoc-dai-hoc-quoc-gia-ha-noi-QHY.html",
    "majors": [
      {
        "majorName": "Y khoa",
        "combo": "Q00",
        "originalScore": "27.43",
        "hsaScore": 105,
        "note": "Tổ hợp B00"
      },
      {
        "majorName": "Điều dưỡng",
        "combo": "Q00",
        "originalScore": "27.19",
        "hsaScore": 103,
        "note": "Tổ hợp B00"
      },
      {
        "majorName": "Dược học",
        "combo": "Q00",
        "originalScore": "23.39",
        "hsaScore": 84,
        "note": "Tổ hợp A00"
      },
      {
        "majorName": "Răng Hàm Mặt",
        "combo": "Q00",
        "originalScore": "23.21",
        "hsaScore": 80,
        "note": "Tổ hợp B00"
      },
      {
        "majorName": "Kỹ thuật Hình ảnh Y học",
        "combo": "Q00",
        "originalScore": "22.76",
        "hsaScore": 79,
        "note": "Tổ hợp B00"
      },
      {
        "majorName": "Kỹ thuật Xét nghiệm Y học",
        "combo": "Q00",
        "originalScore": "22.51",
        "hsaScore": 74,
        "note": "Tổ hợp B00"
      }
    ]
  },
  {
    "code": "QHL",
    "shortName": "UL",
    "fullName": "ĐH Luật – ĐHQGHN (UL)",
    "group": "Khối ĐHQGHN (VNU)",
    "totalMajors": 3,
    "minHsa": 101,
    "maxHsa": 104,
    "topMajorName": "Luật Kinh tế (CTĐT Luật Kinh doanh)",
    "topMajorScore": 104,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-luat-dai-hoc-quoc-gia-ha-noi-QHL.html",
    "majors": [
      {
        "majorName": "Luật Kinh tế (CTĐT Luật Kinh doanh)",
        "combo": "Q00",
        "originalScore": "24.83",
        "hsaScore": 104
      },
      {
        "majorName": "Luật",
        "combo": "Q00",
        "originalScore": "24.52",
        "hsaScore": 102
      },
      {
        "majorName": "Luật Thương mại quốc tế",
        "combo": "Q00",
        "originalScore": "24.5",
        "hsaScore": 101
      }
    ]
  },
  {
    "code": "TMU",
    "shortName": "TMU",
    "fullName": "ĐH Thương mại (TMU)",
    "group": "Top Kinh Tế",
    "totalMajors": 52,
    "minHsa": 0,
    "maxHsa": 105,
    "topMajorName": "Logistics và Quản lý chuỗi cung ứng (Logistics và Quản lý chuỗi cung ứng)",
    "topMajorScore": 105,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-thuong-mai-TMU.html",
    "majors": [
      {
        "majorName": "Logistics và Quản lý chuỗi cung ứng (Logistics và Quản lý chuỗi cung ứng)",
        "combo": "Q00",
        "originalScore": "26.5",
        "hsaScore": 105
      },
      {
        "majorName": "Logistics và Quản lý chuỗi cung ứng (Logistics và Xuất nhập khẩu - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "25.8",
        "hsaScore": 100.33
      },
      {
        "majorName": "Ngôn ngữ Trung Quốc (Tiếng Trung thương mại)",
        "combo": "Q00",
        "originalScore": "25.75",
        "hsaScore": 100
      },
      {
        "majorName": "Ngôn ngữ Trung Quốc (Tiếng Trung thương mại - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "25.3",
        "hsaScore": 97
      },
      {
        "majorName": "Kinh doanh quốc tế (Thương mại quốc tế)",
        "combo": "Q00",
        "originalScore": "25.25",
        "hsaScore": 96.67
      },
      {
        "majorName": "Thương mại điện tử (Kinh doanh số)",
        "combo": "Q00",
        "originalScore": "25",
        "hsaScore": 95
      },
      {
        "majorName": "Kinh doanh quốc tế (Thương mại quốc tế - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "24.75",
        "hsaScore": 94
      },
      {
        "majorName": "Thương mại điện tử (Quản trị thương mại điện tử)",
        "combo": "Q00",
        "originalScore": "24.75",
        "hsaScore": 94
      },
      {
        "majorName": "Marketing (Marketing số)",
        "combo": "Q00",
        "originalScore": "24.5",
        "hsaScore": 93
      },
      {
        "majorName": "Kế toán (Kế toán doanh nghiệp)",
        "combo": "Q00",
        "originalScore": "24.5",
        "hsaScore": 93
      },
      {
        "majorName": "Kiểm toán (Kiểm toán)",
        "combo": "Q00",
        "originalScore": "24.5",
        "hsaScore": 93
      },
      {
        "majorName": "Kinh tế quốc tế (Kinh tế quốc tế)",
        "combo": "Q00",
        "originalScore": "24.25",
        "hsaScore": 92
      },
      {
        "majorName": "Thương mại điện tử (Thương mại điện tử - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "24.25",
        "hsaScore": 92
      },
      {
        "majorName": "Logistics và Quản lý chuỗi cung ứng (Logistics và Quản lý vận tải đa phương thức - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "24",
        "hsaScore": 91
      },
      {
        "majorName": "Marketing (Marketing Thương mại)",
        "combo": "Q00",
        "originalScore": "23.75",
        "hsaScore": 90
      },
      {
        "majorName": "Tài chính - Ngân hàng (Tài chính - Ngân hàng thương mại)",
        "combo": "Q00",
        "originalScore": "23.75",
        "hsaScore": 90
      },
      {
        "majorName": "Quản trị nhân lực (Quản trị nhân lực doanh nghiệp)",
        "combo": "Q00",
        "originalScore": "23.75",
        "hsaScore": 90
      },
      {
        "majorName": "Tài chính - Ngân hàng (Công nghệ tài chính ngân hàng)",
        "combo": "Q00",
        "originalScore": "23.7",
        "hsaScore": 89.8
      },
      {
        "majorName": "Kinh tế số (Phân tích kinh doanh trong môi trường số)",
        "combo": "Q00",
        "originalScore": "23.7",
        "hsaScore": 89.8
      },
      {
        "majorName": "Marketing (Quản trị Thương hiệu)",
        "combo": "Q00",
        "originalScore": "23.5",
        "hsaScore": 89
      },
      {
        "majorName": "Kế toán (Kế toán công)",
        "combo": "Q00",
        "originalScore": "23.5",
        "hsaScore": 89
      },
      {
        "majorName": "Hệ thống thông tin quản lý (Quản trị Hệ thống thông tin)",
        "combo": "Q00",
        "originalScore": "23.5",
        "hsaScore": 89
      },
      {
        "majorName": "Quản trị kinh doanh (Quản trị kinh doanh)",
        "combo": "Q00",
        "originalScore": "23.25",
        "hsaScore": 88
      },
      {
        "majorName": "Marketing (Marketing thương mại - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "23.25",
        "hsaScore": 88
      },
      {
        "majorName": "Ngôn ngữ Anh (Tiếng Anh thương mại)",
        "combo": "Q00",
        "originalScore": "23",
        "hsaScore": 87
      },
      {
        "majorName": "Logistics và quản lý chuỗi cung ứng (Logistics và quản lý chuỗi cung ứng) - Thương mại và phân phối (Quản lý chuỗi cung ứng và phân phối) - Chương trình đào tạo song bằng quốc tế",
        "combo": "Q00",
        "originalScore": "23",
        "hsaScore": 87
      },
      {
        "majorName": "Kế toán (Kế toán tích hợp chứng chỉ quốc tế ICAEW CFAB) - Bảo hiểm, ngân hàng, tài chính: Quan hệ khách hàng (Thương mại sản phẩm ngân hàng và dịch vụ tài chính) - Chương trình đào tạo song bằng quốc tế",
        "combo": "Q00",
        "originalScore": "23",
        "hsaScore": 87
      },
      {
        "majorName": "Quản trị kinh doanh (Khởi nghiệp và phát triển kinh doanh)",
        "combo": "Q00",
        "originalScore": "22.5",
        "hsaScore": 85
      },
      {
        "majorName": "Quản trị khách sạn (Quản trị khách sạn)",
        "combo": "Q00",
        "originalScore": "22.5",
        "hsaScore": 85
      },
      {
        "majorName": "Quản trị dịch vụ du lịch và lữ hành (Quản trị dịch vụ du lịch và lữ hành)",
        "combo": "Q00",
        "originalScore": "22.5",
        "hsaScore": 85
      },
      {
        "majorName": "Tài chính - Ngân hàng (Tài chính công)",
        "combo": "Q00",
        "originalScore": "22.5",
        "hsaScore": 85
      },
      {
        "majorName": "Luật kinh tế (Luật kinh tế)",
        "combo": "Q00",
        "originalScore": "22.5",
        "hsaScore": 85
      },
      {
        "majorName": "Quản trị kinh doanh (Quản trị kinh doanh) - Khởi nghiệp (Thành lập doanh nghiệp) - Chương trình đào tạo song bằng quốc tế",
        "combo": "Q00",
        "originalScore": "22.5",
        "hsaScore": 85
      },
      {
        "majorName": "Kinh tế (Quản lý kinh tế)",
        "combo": "Q00",
        "originalScore": "22.25",
        "hsaScore": 84.5
      },
      {
        "majorName": "Marketing (Marketing thương mại) - Thương mại sản phẩm và dịch vụ (Bán hàng) - Chương trình đào tạo song bằng quốc tế",
        "combo": "Q00",
        "originalScore": "22",
        "hsaScore": 84
      },
      {
        "majorName": "Quản trị kinh doanh (Quản trị kinh doanh - Chương trình đào tạo tiến tiến)",
        "combo": "Q00",
        "originalScore": "22",
        "hsaScore": 84
      },
      {
        "majorName": "Marketing (Quản trị thương hiệu - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.75",
        "hsaScore": 83.5
      },
      {
        "majorName": "Quản trị kinh doanh (Quản trị kinh doanh - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Quản trị khách sạn (Quản trị khách sạn - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "A01; D01; D07; D09; D10; X25; X26; X27; X28",
        "originalScore": "83",
        "hsaScore": 83
      },
      {
        "majorName": "Kế toán (Kế toán tích hợp chứng chỉ quốc tế ICAEW CFAB - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Kiểm toán (Kiểm toán tích hợp chứng chỉ quốc tế ICAEW CFAB - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Kinh tế (Kinh tế và Quản lý đầu tư - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Tài chính - Ngân hàng (Tài chính - Ngân hàng thương mại - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Hệ thống thông tin quản lý (Quản trị Hệ thống thông tin - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Luật kinh tế (Luật kinh doanh - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Luật kinh tế (Luật thương mại quốc tế)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Quản trị nhân lực (Quản trị nhân lực doanh nghiệp - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Quản trị kinh doanh (Tiếng Pháp thương mại)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Kinh tế số (Phân tích dữ liệu trong kinh tế và kinh doanh - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Quản trị dịch vụ du lịch và lữ hành (Quản trị sự kiện và dịch vụ giải trí - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Khoa học máy tính (Ứng dụng trí tuệ nhân tạo trong kinh doanh)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 83
      },
      {
        "majorName": "Quản trị khách sạn (Quản trị khách sạn - Chương trình định hướng chuyên sâu nghề nghiệp quốc tế - IPOP)",
        "combo": "Q00",
        "originalScore": "21.5",
        "hsaScore": 0
      }
    ]
  },
  {
    "code": "DCN",
    "shortName": "HAUI",
    "fullName": "ĐH Công nghiệp Hà Nội (HAUI)",
    "group": "Công Nghệ & Kỹ Thuật",
    "totalMajors": 18,
    "minHsa": 59,
    "maxHsa": 94,
    "topMajorName": "Logistics và quản lý chuỗi cung ứng",
    "topMajorScore": 94,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-cong-nghiep-ha-noi-DCN.html",
    "majors": [
      {
        "majorName": "Logistics và quản lý chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "23.48",
        "hsaScore": 94
      },
      {
        "majorName": "Thiết kế thời trang",
        "combo": "Q00",
        "originalScore": "21.6",
        "hsaScore": 83
      },
      {
        "majorName": "Marketing",
        "combo": "Q00",
        "originalScore": "21",
        "hsaScore": 79
      },
      {
        "majorName": "Quản trị nhân lực",
        "combo": "Q00",
        "originalScore": "20.75",
        "hsaScore": 77
      },
      {
        "majorName": "Kinh tế đầu tư",
        "combo": "Q00",
        "originalScore": "20.5",
        "hsaScore": 76
      },
      {
        "majorName": "Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "19",
        "hsaScore": 68
      },
      {
        "majorName": "Tài chính - Ngân hàng",
        "combo": "Q00",
        "originalScore": "19",
        "hsaScore": 68
      },
      {
        "majorName": "Kế toán",
        "combo": "Q00",
        "originalScore": "19",
        "hsaScore": 68
      },
      {
        "majorName": "Ngôn ngữ học",
        "combo": "Q00",
        "originalScore": "18.25",
        "hsaScore": 64
      },
      {
        "majorName": "Quản trị dịch vụ du lịch và lữ hành",
        "combo": "Q00",
        "originalScore": "17.85",
        "hsaScore": 63
      },
      {
        "majorName": "Kiểm toán",
        "combo": "Q00",
        "originalScore": "17.75",
        "hsaScore": 62
      },
      {
        "majorName": "Phân tích dữ liệu kinh doanh",
        "combo": "Q00",
        "originalScore": "17.25",
        "hsaScore": 60
      },
      {
        "majorName": "Quản trị văn phòng",
        "combo": "Q00",
        "originalScore": "17",
        "hsaScore": 59
      },
      {
        "majorName": "Công nghệ vật liệu dệt; may",
        "combo": "Q00",
        "originalScore": "17",
        "hsaScore": 59
      },
      {
        "majorName": "Công nghệ dệt; may",
        "combo": "Q00",
        "originalScore": "17",
        "hsaScore": 59
      },
      {
        "majorName": "Du lịch",
        "combo": "Q00",
        "originalScore": "17",
        "hsaScore": 59
      },
      {
        "majorName": "Quản trị khách sạn",
        "combo": "Q00",
        "originalScore": "17",
        "hsaScore": 59
      },
      {
        "majorName": "Quản trị nhà hàng và dịch vụ ăn uống",
        "combo": "Q00",
        "originalScore": "17",
        "hsaScore": 59
      }
    ]
  },
  {
    "code": "GHA",
    "shortName": "UTC",
    "fullName": "ĐH Giao thông Vận tải (UTC)",
    "group": "Công Nghệ & Kỹ Thuật",
    "totalMajors": 44,
    "minHsa": 69.33,
    "maxHsa": 103.87,
    "topMajorName": "Kỹ thuật điều khiển và tự động hoá (chuyên ngành: Tự động hoá; Kỹ thuật điều khiển và tự động hoá giao thông)",
    "topMajorScore": 103.87,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/dai-hoc-giao-thong-van-tai-GHA.html",
    "majors": [
      {
        "majorName": "Kỹ thuật điều khiển và tự động hoá (chuyên ngành: Tự động hoá; Kỹ thuật điều khiển và tự động hoá giao thông)",
        "combo": "Q00",
        "originalScore": "103.87",
        "hsaScore": 103.87,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Logistics và quản lý chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "103.48",
        "hsaScore": 103.48
      },
      {
        "majorName": "Kỹ thuật cơ khí (chuyên ngành: Công nghệ chế tạo cơ khí; Tự động hoá thiết kế cơ khí)",
        "combo": "Q00",
        "originalScore": "100.67",
        "hsaScore": 100.67,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật điều khiển và tự động hóa (Chuyên ngành Hệ thống giao thông thông minh)",
        "combo": "Q00",
        "originalScore": "99.16",
        "hsaScore": 99.16,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật điện (chuyên ngành: Trang bị điện trong công nghiệp và GTVT; Hệ thống điện trong giao thông và công nghiệp)",
        "combo": "Q00",
        "originalScore": "98.18",
        "hsaScore": 98.18,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Logistics và quản lý chuỗi cung ứng (Chương trình CLC Logistics và quản lý chuỗi cung ứng Việt -Anh)",
        "combo": "Q00",
        "originalScore": "98.11",
        "hsaScore": 98.11
      },
      {
        "majorName": "Kỹ thuật điều khiển và tự động hoá (chuyên ngành: Điều khiển và thông tin tín hiệu đường sắt hiện đại)",
        "combo": "Q00",
        "originalScore": "97.46",
        "hsaScore": 97.46,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật xây dựng công trình giao thông (Chuyên ngành Đường sắt tốc độ cao)",
        "combo": "Q00",
        "originalScore": "97.46",
        "hsaScore": 97.46,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật nhiệt (chuyên ngành: Kỹ thuật nhiệt lạnh và điều hoà không khí)",
        "combo": "Q00",
        "originalScore": "97",
        "hsaScore": 97,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật robot (chuyên ngành Kỹ thuật robot & trí tuệ nhân tạo)",
        "combo": "Q00",
        "originalScore": "95.23",
        "hsaScore": 95.23,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật điện tử - viễn thông (chuyên ngành: Kỹ thuật điện tử và tin học công nghiệp)",
        "combo": "Q00",
        "originalScore": "94.06",
        "hsaScore": 94.06,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Khoa học máy tính",
        "combo": "Q00",
        "originalScore": "93.6",
        "hsaScore": 93.6
      },
      {
        "majorName": "Kỹ thuật điện (chuyên ngành: Hệ thống điện đường sắt tốc độ cao; đường sắt đô thị)",
        "combo": "Q00",
        "originalScore": "93.4",
        "hsaScore": 93.4,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật điện tử - viễn thông (chuyên ngành: Kỹ thuật viễn thông; Kỹ thuật thông tin và truyền thông)",
        "combo": "Q00",
        "originalScore": "93.2",
        "hsaScore": 93.2,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Khai thác vận tải (Chuyên ngành: Vận tải - Thương mại quốc tế, Quy hoạch và quản lý GTVT đô thị, Vận tải - Kinh tế đường bộ và thành phố, Vận tải đường sắt)",
        "combo": "Q00",
        "originalScore": "92.94",
        "hsaScore": 92.94
      },
      {
        "majorName": "Kỹ thuật máy tính (theo hướng chuyên sâu vi mạch-bán dẫn; bao gồm lớp kỹ sư tài năng)",
        "combo": "Q00",
        "originalScore": "92.94",
        "hsaScore": 92.94,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật ô tô",
        "combo": "Q00",
        "originalScore": "92.48",
        "hsaScore": 92.48,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên."
      },
      {
        "majorName": "Kinh tế vận tải (Chuyên ngành: Kinh tế vận tải ô tô, Kinh tế vận tải hàng không, Kinh tế vận tải đường sắt, Kinh tế vận tải thủy bộ)",
        "combo": "Q00",
        "originalScore": "92.35",
        "hsaScore": 92.35
      },
      {
        "majorName": "Kế toán (chuyên ngành Kế toán tổng hợp)",
        "combo": "Q00",
        "originalScore": "91.76",
        "hsaScore": 91.76
      },
      {
        "majorName": "Kỹ thuật cơ khí động lực (chuyên ngành: Kỹ thuật phương tiện đường sắt; Máy xây dựng; Kỹ thuật máy động lực)",
        "combo": "Q00",
        "originalScore": "91.18",
        "hsaScore": 91.18,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên."
      },
      {
        "majorName": "Trí tuệ nhân tạo",
        "combo": "Q00",
        "originalScore": "90.19",
        "hsaScore": 90.19,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật cơ khí (Chương trình CLC Tự động hóa thiết kế cơ khí)",
        "combo": "Q00",
        "originalScore": "90",
        "hsaScore": 90,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Tài chính - Ngân hàng",
        "combo": "Q00",
        "originalScore": "89.74",
        "hsaScore": 89.74
      },
      {
        "majorName": "Kỹ thuật cơ khí động lực (chuyên ngành: Kỹ thuật phương tiện đường sắt tốc độ cao)",
        "combo": "Q00",
        "originalScore": "89.02",
        "hsaScore": 89.02
      },
      {
        "majorName": "Kinh tế xây dựng (Chuyên ngành: Kinh tế và quản lý cơ sở hạ tầng, Kinh tế và quản lý đầu tư xây dựng)",
        "combo": "Q00",
        "originalScore": "88.82",
        "hsaScore": 88.82
      },
      {
        "majorName": "Công nghệ thông tin",
        "combo": "Q00",
        "originalScore": "88.82",
        "hsaScore": 88.82,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kinh tế (chuyên ngành: Kinh tế và quản lý đầu tư; Kinh tế bưu chính viễn thông)",
        "combo": "Q00",
        "originalScore": "88.1",
        "hsaScore": 88.1,
        "note": "Thí sinh phải chọn thi môn tiếng Anh trong phần thi thứ ba"
      },
      {
        "majorName": "Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "87.58",
        "hsaScore": 87.58
      },
      {
        "majorName": "Khai thác vận tải (Chuyên ngành: Khai thác và quản lý đường sắt tốc độ cao, Khai thác và quản lý đường sắt đô thị)",
        "combo": "Q00",
        "originalScore": "85.63",
        "hsaScore": 85.63,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Quản lý xây dựng (Chuyên ngành Quản lý dự án)",
        "combo": "Q00",
        "originalScore": "85.41",
        "hsaScore": 85.41
      },
      {
        "majorName": "Kỹ thuật điện tử - viễn thông (Chuyên ngành Kỹ thuật điện tử và tin học công nghiệp)",
        "combo": "Q00",
        "originalScore": "83.25",
        "hsaScore": 83.25,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Quản trị dịch vụ du lịch và lữ hành",
        "combo": "Q00",
        "originalScore": "80.99",
        "hsaScore": 80.99
      },
      {
        "majorName": "Kỹ thuật ô tô (Chương trình CLC Kỹ thuật ô tô Việt - Anh)",
        "combo": "Q00",
        "originalScore": "80.72",
        "hsaScore": 80.72,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Ngôn ngữ Anh",
        "combo": "Q00",
        "originalScore": "80.24",
        "hsaScore": 80.24,
        "note": "D01: Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Công nghệ thông tin (Chương trình CLC Công nghệ thông tin Việt-Anh)",
        "combo": "Q00",
        "originalScore": "78.83",
        "hsaScore": 78.83
      },
      {
        "majorName": "Kinh tế xây dựng (Chương trình CLC Kinh tế xây dựng công trình giao thông Việt - Anh)",
        "combo": "Q00",
        "originalScore": "76.35",
        "hsaScore": 76.35
      },
      {
        "majorName": "Kỹ thuật xây dựng (Chương trình tiên tiến Kỹ thuật xây dựng công trình giao thông)",
        "combo": "Q00",
        "originalScore": "74.45",
        "hsaScore": 74.45,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kế toán (Chương trình CLC Kế toán tổng hợp Việt-Anh)",
        "combo": "Q00",
        "originalScore": "74.25",
        "hsaScore": 74.25
      },
      {
        "majorName": "Quản trị kinh doanh (Chương trình CLC Quản trị kinh doanh Việt-Anh)",
        "combo": "Q00",
        "originalScore": "72.12",
        "hsaScore": 72.12,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật xây dựng công trình giao thông (Chương trình CLC Cầu- Đường bộ Việt - Anh)",
        "combo": "Q00",
        "originalScore": "71.13",
        "hsaScore": 71.13,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Quản lý xây dựng (Chương trình CLC Quản lý xây dựng Việt - Anh)",
        "combo": "Q00",
        "originalScore": "70.74",
        "hsaScore": 70.74
      },
      {
        "majorName": "Kỹ thuật xây dựng (Chương trình CLC Xây dựng dân dụng và công nghiệp)",
        "combo": "Q00",
        "originalScore": "70.18",
        "hsaScore": 70.18,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật xây dựng công trình giao thông (Chương trình CLC Cầu - Đường bộ Việt - Pháp)",
        "combo": "Q00",
        "originalScore": "69.85",
        "hsaScore": 69.85,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      },
      {
        "majorName": "Kỹ thuật xây dựng công trình giao thông (Chương trình CLC Công trình giao thông đô thị) (Mã tuyển sinh các năm trước: Chương trình CLC Công trình giao thông đô thị Việt-Nhật)",
        "combo": "Q00",
        "originalScore": "69.33",
        "hsaScore": 69.33,
        "note": "Thí sinh có học môn Vật lý với ĐTB 3 năm THPT từ 5.5 trở lên"
      }
    ]
  },
  {
    "code": "BVH",
    "shortName": "PTIT",
    "fullName": "HV Công nghệ Bưu chính Viễn thông (PTIT)",
    "group": "Công Nghệ & Kỹ Thuật",
    "totalMajors": 39,
    "minHsa": 75.33,
    "maxHsa": 105.79,
    "topMajorName": "Kỹ thuật Điều khiển và tự động hóa",
    "topMajorScore": 105.79,
    "sourceUrl": "https://diemthi.tuyensinh247.com/diem-chuan/hoc-vien-cong-nghe-buu-chinh-vien-thong-BVH.html",
    "majors": [
      {
        "majorName": "Kỹ thuật Điều khiển và tự động hóa",
        "combo": "Q00",
        "originalScore": "105.79",
        "hsaScore": 105.79
      },
      {
        "majorName": "Khoa học dữ liệu",
        "combo": "Q00",
        "originalScore": "100.34",
        "hsaScore": 100.34
      },
      {
        "majorName": "Công nghệ vi mạch bán dẫn",
        "combo": "Q00",
        "originalScore": "98.22",
        "hsaScore": 98.22
      },
      {
        "majorName": "An toàn thông tin",
        "combo": "Q00",
        "originalScore": "95.34",
        "hsaScore": 95.34
      },
      {
        "majorName": "Kỹ thuật Điện tử viễn thông",
        "combo": "Q00",
        "originalScore": "95.06",
        "hsaScore": 95.06
      },
      {
        "majorName": "Trí tuệ nhân tạo",
        "combo": "Q00",
        "originalScore": "93.83",
        "hsaScore": 93.83
      },
      {
        "majorName": "Công nghệ Kỹ thuật Điện, điện tử",
        "combo": "Q00",
        "originalScore": "92.94",
        "hsaScore": 92.94
      },
      {
        "majorName": "Truyền thông đa phương tiện",
        "combo": "Q00",
        "originalScore": "90.67",
        "hsaScore": 90.67
      },
      {
        "majorName": "Trí tuệ nhân tạo vạn vật (AIoT)",
        "combo": "Q00",
        "originalScore": "90.19",
        "hsaScore": 90.19
      },
      {
        "majorName": "Logistics và quản trị chuỗi cung ứng",
        "combo": "Q00",
        "originalScore": "89.99",
        "hsaScore": 89.99
      },
      {
        "majorName": "Kỹ thuật dữ liệu",
        "combo": "Q00",
        "originalScore": "85.38",
        "hsaScore": 85.38
      },
      {
        "majorName": "Thương mại điện tử",
        "combo": "Q00",
        "originalScore": "84.63",
        "hsaScore": 84.63
      },
      {
        "majorName": "Công nghệ tài chính (Liên kết đại học Huddersfield, Vương Quốc Anh)",
        "combo": "Q00",
        "originalScore": "84.31",
        "hsaScore": 84.31
      },
      {
        "majorName": "Công nghệ tài chính (Fintech)",
        "combo": "Q00",
        "originalScore": "82.87",
        "hsaScore": 82.87
      },
      {
        "majorName": "An toàn thông tin (Chất lượng cao)",
        "combo": "Q00",
        "originalScore": "82.71",
        "hsaScore": 82.71
      },
      {
        "majorName": "UAV và Robot di động tự hành",
        "combo": "Q00",
        "originalScore": "82.39",
        "hsaScore": 82.39
      },
      {
        "majorName": "Công nghệ thông tin",
        "combo": "Q00",
        "originalScore": "81.64",
        "hsaScore": 81.64
      },
      {
        "majorName": "Thiết kế đồ họa game",
        "combo": "Q00",
        "originalScore": "81.11",
        "hsaScore": 81.11
      },
      {
        "majorName": "Công nghệ đa phương tiện",
        "combo": "Q00",
        "originalScore": "80.31",
        "hsaScore": 80.31
      },
      {
        "majorName": "Công nghệ Đa phương tiện (Liên kết với đại học Canberra, Australia)",
        "combo": "Q00",
        "originalScore": "80.31",
        "hsaScore": 80.31
      },
      {
        "majorName": "Marketing",
        "combo": "Q00",
        "originalScore": "80.31",
        "hsaScore": 80.31
      },
      {
        "majorName": "Kế toán",
        "combo": "Q00",
        "originalScore": "78.95",
        "hsaScore": 78.95
      },
      {
        "majorName": "Truyền thông Đa phương tiện (Liên kết với đại học Công nghệ Queensland, Úc",
        "combo": "Q00",
        "originalScore": "78.84",
        "hsaScore": 78.84
      },
      {
        "majorName": "Quan hệ công chúng",
        "combo": "Q00",
        "originalScore": "78.61",
        "hsaScore": 78.61
      },
      {
        "majorName": "Quản trị Đổi mới sáng tạo và khởi nghiệp",
        "combo": "Q00",
        "originalScore": "78.6",
        "hsaScore": 78.6
      },
      {
        "majorName": "Truyền thông đa phương tiện (Chất lượng cao)",
        "combo": "Q00",
        "originalScore": "78.56",
        "hsaScore": 78.56
      },
      {
        "majorName": "Thiết kế và phát triển Game (Chất lượng cao)",
        "combo": "Q00",
        "originalScore": "78.37",
        "hsaScore": 78.37
      },
      {
        "majorName": "Báo chí",
        "combo": "Q00",
        "originalScore": "78.2",
        "hsaScore": 78.2
      },
      {
        "majorName": "Quản trị kinh doanh",
        "combo": "Q00",
        "originalScore": "78.09",
        "hsaScore": 78.09
      },
      {
        "majorName": "Công nghệ công nghiệp văn hóa số (định hướng điện ảnh)",
        "combo": "Q00",
        "originalScore": "77.43",
        "hsaScore": 77.43
      },
      {
        "majorName": "Marketing (Chất lượng cao)",
        "combo": "Q00",
        "originalScore": "77.3",
        "hsaScore": 77.3
      },
      {
        "majorName": "Công nghệ thông tin Việt - Nhật",
        "combo": "Q00",
        "originalScore": "76.95",
        "hsaScore": 76.95
      },
      {
        "majorName": "Kỹ thuật Truyền thông Hàng không vũ trụ",
        "combo": "Q00",
        "originalScore": "76.87",
        "hsaScore": 76.87
      },
      {
        "majorName": "Công nghệ thông tin (Chất lượng cao)",
        "combo": "Q00",
        "originalScore": "76.6",
        "hsaScore": 76.6
      },
      {
        "majorName": "Công nghệ thông tin Liên kết với Đại học Macquarie, Australia)",
        "combo": "Q00",
        "originalScore": "76.6",
        "hsaScore": 76.6
      },
      {
        "majorName": "Logistics trong kinh tế tầm thấp",
        "combo": "Q00",
        "originalScore": "75.86",
        "hsaScore": 75.86
      },
      {
        "majorName": "Kế toán (chuẩn quốc tế ACCA)",
        "combo": "Q00",
        "originalScore": "75.8",
        "hsaScore": 75.8
      },
      {
        "majorName": "Phân tích dữ liệu trong tài chính, kinh doanh",
        "combo": "Q00",
        "originalScore": "75.4",
        "hsaScore": 75.4
      },
      {
        "majorName": "Công nghệ thông tin (định hướng ứng dụng)",
        "combo": "Q00",
        "originalScore": "75.33",
        "hsaScore": 75.33
      }
    ]
  }
];
