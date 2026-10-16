import type { AiArticleImageData } from './aiArticleImages'

export type Pl300Image = AiArticleImageData & { placement: 'concept' | 'step' | 'result'; afterStep?: number; originalUrl?: string }
export const pl300Images: Record<string, Pl300Image[]> = {
  "lab-setup": [
    {
      "src": "/images/pl300/get-data.png",
      "width": 1105,
      "height": 834,
      "alt": "Screenshot of the list of all data sources.",
      "caption": "Mở Get data để chọn nguồn. Với bộ dữ liệu bài học, chọn Text/CSV và tải Sales.csv, Products.csv, Regions.csv.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-connect-to-data",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/media/desktop-connect-to-data/get-data-from-web.png",
      "afterStep": 0,
      "placement": "step"
    },
    {
      "src": "/images/pl300/close-apply.png",
      "width": 183,
      "height": 209,
      "alt": "Screenshot of the Close and Apply button on the Home ribbon.",
      "caption": "Sau khi kiểm tra kiểu dữ liệu trong Power Query, chọn Close & Apply để nạp các bảng vào model.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-connect-to-data",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/media/desktop-connect-to-data/close-apply.png",
      "afterStep": 4,
      "placement": "step"
    }
  ],
  "connections": [
    {
      "src": "/images/pl300/create-parameter.png",
      "width": 969,
      "height": 943,
      "alt": "Screenshot showing how to create a parameter from the Manage Parameters window.",
      "caption": "Manage Parameters → New Parameter. Trong bài, tạo parameter Text tên DataFolder và đặt giá trị là thư mục chứa các file mẫu.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-query/power-query-query-parameters",
      "originalUrl": "https://learn.microsoft.com/en-us/power-query/media/power-query-query-parameters/create-parameter.png",
      "afterStep": 1,
      "placement": "step"
    }
  ],
  "data-quality": [
    {
      "src": "/images/pl300/enable-profiling.png",
      "width": 983,
      "height": 214,
      "alt": "Screenshot of the Data profiling tools selected under the Power Query View tab.",
      "caption": "View → bật Column quality, Column distribution và Column profile để quan sát dữ liệu trước khi xử lý lỗi.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-query/data-profiling-tools",
      "originalUrl": "https://learn.microsoft.com/en-us/power-query/media/data-profiling-tools/enable-data-preview-tools.png",
      "afterStep": 0,
      "placement": "step"
    },
    {
      "src": "/images/pl300/filter-rows.png",
      "width": 912,
      "height": 443,
      "alt": "Screenshot of an example filter rows dialog opened from the Account Code text column, with one filter set to begins with.",
      "caption": "Hộp thoại Filter Rows hiển thị cột đang lọc và điều kiện. Chọn bộ lọc theo kiểu dữ liệu của cột; với Quantity, kiểm tra kiểu số trước khi đặt điều kiện.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-query/filter-values",
      "originalUrl": "https://learn.microsoft.com/en-us/power-query/media/filter-values/filter-rows-window.png",
      "afterStep": 2,
      "placement": "step"
    }
  ],
  "power-query-transforms": [
    {
      "src": "/images/pl300/merge-dialog.png",
      "width": 966,
      "height": 1082,
      "alt": "Merge dialog box with left and right tables and columns selected.",
      "caption": "Merge: chọn bảng trái, bảng phải, cột khóa và Join kind. Với bài học, chọn Sales + Products theo ProductID, dùng Left outer rồi expand UnitCost.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-query/merge-queries-overview",
      "originalUrl": "https://learn.microsoft.com/en-us/power-query/media/merge-queries-overview/merge-window-one-column-sample.png",
      "afterStep": 0,
      "placement": "step"
    },
    {
      "src": "/images/pl300/unpivot-menu.png",
      "width": 976,
      "height": 459,
      "alt": "Screenshot of the Unpivot columns command on the Transform tab.",
      "caption": "Unpivot Columns chuyển các cột tháng thành dòng. Với TargetsWide, giữ Region và unpivot ba cột 2025-01, 2025-02, 2025-03.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-query/unpivot-column",
      "originalUrl": "https://learn.microsoft.com/en-us/power-query/media/unpivot-column/unpivot-transform-tab.png",
      "afterStep": 2,
      "placement": "step"
    }
  ],
  "star-schema": [
    {
      "src": "/images/pl300/sales-star-schema.svg",
      "width": 1100,
      "height": 630,
      "alt": "Sơ đồ của bài học: Products, Regions và Date lọc Sales. OrderDate dùng quan hệ active; ShipDate dùng quan hệ inactive trong measure ngày giao.",
      "caption": "Sơ đồ của bài học: Products, Regions và Date lọc Sales. OrderDate dùng quan hệ active; ShipDate dùng quan hệ inactive trong measure ngày giao.",
      "sourceLabel": "DUA DataLab · sơ đồ bài học",
      "placement": "concept"
    },
    {
      "src": "/images/pl300/relationship-cardinality.png",
      "width": 593,
      "height": 321,
      "alt": "Screenshot of two tables in the model diagram with the cardinality indicators highlighted.",
      "caption": "Ký hiệu 1 và * thể hiện cardinality. Với bài học, Products[ProductID] nằm phía 1, Sales[ProductID] nằm phía nhiều.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-relationships-understand",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/media/desktop-relationships-understand/model-diagram-cardinality.png",
      "afterStep": 0,
      "placement": "step"
    }
  ],
  "dates-relationships": [
    {
      "src": "/images/pl300/mark-date-table.png",
      "width": 799,
      "height": 574,
      "alt": "Screenshot of Power BI Desktop showing the Mark as date table dialog box.",
      "caption": "Chọn Mark as date table và cột ngày. Với bảng Date của bài học, chọn Date[Date] để dùng các công thức time intelligence đã hướng dẫn.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-date-tables",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/media/desktop-date-tables/date-tables_01.png",
      "afterStep": 1,
      "placement": "step"
    }
  ],
  "dax-fundamentals": [
    {
      "src": "/images/pl300/new-measure.png",
      "width": 410,
      "height": 166,
      "alt": "Screenshot of new measure from the ribbon.",
      "caption": "Chọn New measure để nhập DAX. Tạo riêng Revenue, Orders và Region Share như công thức trong bài; kiểm tra tên bảng/cột trước khi xác nhận.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-tutorial-create-measures",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/media/desktop-tutorial-create-measures/meastut_netsales_newmeasureribbon.png",
      "afterStep": 0,
      "placement": "step"
    }
  ],
  "advanced-model": [
    {
      "src": "/images/pl300/calculation-group.png",
      "width": 991,
      "height": 254,
      "alt": "Screenshot of calculation groups button in the ribbon.",
      "caption": "Model view → Calculation group. Trong bài, tạo các calculation item Current và YTD để áp dụng lên explicit measure Revenue.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/calculation-groups",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/media/calculation-groups/calculation-groups-01.png",
      "afterStep": 3,
      "placement": "step"
    }
  ],
  "performance": [
    {
      "src": "/images/pl300/performance-recording.png",
      "width": 420,
      "height": 226,
      "alt": "Screenshot of Performance Analyzer with the Start recording button highlighted.",
      "caption": "Performance Analyzer → Start recording, sau đó đổi slicer hoặc refresh visuals. Đọc thời gian DAX query và visual display để tìm phần cần tối ưu.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/create-reports/performance-analyzer",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/create-reports/media/desktop-performance-analyzer/performance-analyzer-03.png",
      "afterStep": 0,
      "placement": "step"
    }
  ],
  "report-design": [
    {
      "src": "/images/pl300/slicer-selections.png",
      "width": 1030,
      "height": 791,
      "alt": "Screenshot of Segment slicers showing that Select all applies no filter and cleared values use an inverted is-not filter.",
      "caption": "Slicer thể hiện lựa chọn đang lọc báo cáo. Trong bài, dùng Regions[Region] và Date[YearMonth], rồi đối chiếu các card Revenue/Orders.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-slicers",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/visuals/media/power-bi-visualization-slicers/select-all-is-not-filtering.png",
      "afterStep": 1,
      "placement": "step"
    }
  ],
  "report-navigation": [
    {
      "src": "/images/pl300/bookmark-options.png",
      "width": 724,
      "height": 789,
      "alt": "Screenshot of a bookmark selected and the More options menu displayed.",
      "caption": "Trong menu bookmark, kiểm tra Data, Display và Current page. Khi chỉ mở/đóng phần trợ giúp, cấu hình Data để giữ lựa chọn slicer như mong muốn.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-bookmarks",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/create-reports/media/desktop-bookmarks/power-bi-bookmark-display.png",
      "afterStep": 3,
      "placement": "step"
    }
  ],
  "analytics": [
    {
      "src": "/images/pl300/decomposition-menu.png",
      "width": 765,
      "height": 599,
      "alt": "Screenshot showing the plus icon selected which displays options from the Explain by list.",
      "caption": "Dấu + trong decomposition tree mở các trường Explain by. Trong bài, phân rã Revenue theo Region rồi ProductName và kiểm tra tổng các nhánh.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-decomposition-tree",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/visuals/media/power-bi-visualization-decomposition-tree/tree-menu.png",
      "afterStep": 0,
      "placement": "step"
    }
  ],
  "copilot-visual-calculations": [
    {
      "src": "/images/pl300/visual-calculation-editor.png",
      "width": 1401,
      "height": 772,
      "alt": "Screenshot showing areas of the visual calculations edit screen.",
      "caption": "Màn hình visual calculation gồm visual, thanh công thức và visual matrix. Trong bài, nhập Running Revenue = RUNNINGSUM([Revenue]) trên table đã sắp theo tháng.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-visual-calculations-overview",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/transform-model/media/desktop-visual-calculations-overview/desktop-visual-calculations-03.png",
      "afterStep": 1,
      "placement": "step"
    }
  ],
  "workspaces-apps": [
    {
      "src": "/images/pl300/workspace-access.png",
      "width": 779,
      "height": 1061,
      "alt": "Screenshot of setting roles in the Access dialog of the workspace.",
      "caption": "Hộp thoại Access dùng để cấp vai trò workspace. Chọn vai trò theo nhu cầu: xây dựng nội dung hoặc chỉ xem; với người cần chịu RLS, kiểm tra vai trò Viewer.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-roles-new-workspaces",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/collaborate-share/media/service-roles-new-workspaces/power-bi-roles-access.png",
      "afterStep": 1,
      "placement": "step"
    }
  ],
  "refresh": [
    {
      "src": "/images/pl300/scheduled-refresh.png",
      "width": 1079,
      "height": 919,
      "alt": "Screenshot of time zone setting for refresh.",
      "caption": "Settings của semantic model → lịch refresh. Kiểm tra credentials, gateway nếu cần và múi giờ trước khi đặt lịch cập nhật dữ liệu Import.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/media/refresh-data/power-bi-refresh-data-01.png",
      "afterStep": 0,
      "placement": "step"
    },
    {
      "src": "/images/pl300/refresh-history.png",
      "width": 638,
      "height": 298,
      "alt": "Refresh history",
      "caption": "Refresh history cho biết lần chạy, trạng thái và lỗi. Đọc kết quả lần refresh thủ công trước khi cấu hình lịch chạy.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data",
      "originalUrl": "https://learn.microsoft.com/en-us/power-bi/connect-data/media/refresh-data/refresh-history.png",
      "afterStep": 3,
      "placement": "step"
    }
  ],
  "rls-governance": [
    {
      "src": "/images/pl300/rls-membership.png",
      "width": 470,
      "height": 188,
      "alt": "Screenshot showing how to add a member.",
      "caption": "Sau khi publish, thêm người dùng hoặc nhóm vào role trong Security. Với NorthOnly, kiểm tra membership và quyền Viewer của tài khoản nhận report.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security",
      "originalUrl": "https://learn.microsoft.com/en-us/fabric/security/media/service-admin-row-level-security/row-level-security-add-member.png",
      "afterStep": 2,
      "placement": "step"
    },
    {
      "src": "/images/pl300/rls-test-role.png",
      "width": 447,
      "height": 130,
      "alt": "Screenshot of Test as role option.",
      "caption": "Test as role giúp kiểm tra dữ liệu được hiển thị theo role. Đối chiếu NorthOnly với 3 đơn và Revenue 800 trong bộ mẫu.",
      "sourceLabel": "Microsoft Learn",
      "sourceUrl": "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security",
      "originalUrl": "https://learn.microsoft.com/en-us/fabric/security/media/service-admin-row-level-security/row-level-security-test-role.png",
      "afterStep": 3,
      "placement": "step"
    }
  ],
  "exam-overview": [
    {
      "src": "/images/pl300/exam-skills.svg",
      "width": 1100,
      "height": 430,
      "alt": "Bốn nhóm kỹ năng và tỷ trọng trong phạm vi PL-300.",
      "caption": "Bốn nhóm kỹ năng và tỷ trọng trong phạm vi PL-300.",
      "sourceLabel": "DUA DataLab · sơ đồ bài học",
      "placement": "concept"
    }
  ],
  "dax-time-intelligence": [
    {
      "src": "/images/pl300/revenue-time-checkpoints.svg",
      "width": 1100,
      "height": 580,
      "alt": "Đối chiếu bộ CSV: Revenue YTD tháng 2 bằng 980. Đơn 2 có doanh thu 180 chuyển từ tháng 1 sang tháng 2 khi phân tích theo ngày giao.",
      "caption": "Đối chiếu bộ CSV: Revenue YTD tháng 2 bằng 980. Đơn 2 có doanh thu 180 chuyển từ tháng 1 sang tháng 2 khi phân tích theo ngày giao.",
      "sourceLabel": "DUA DataLab · sơ đồ bài học",
      "placement": "result"
    }
  ],
  "case-study": [
    {
      "src": "/images/pl300/report-layout.svg",
      "width": 1100,
      "height": 720,
      "alt": "Bố cục report để thực hành với CSV của bài học: Revenue 1.430, 6 đơn, 11 sản phẩm bán ra. Kiểm tra NorthOnly trả 3 đơn và Revenue 800.",
      "caption": "Bố cục report để thực hành với CSV của bài học: Revenue 1.430, 6 đơn, 11 sản phẩm bán ra. Kiểm tra NorthOnly trả 3 đơn và Revenue 800.",
      "sourceLabel": "DUA DataLab · sơ đồ bài học",
      "placement": "result"
    }
  ],
  "exam-day": [
    {
      "src": "/images/pl300/exam-workflow.svg",
      "width": 1100,
      "height": 465,
      "alt": "Các bước chuẩn bị: ôn kỹ năng, đặt lịch, làm quen giao diện thi và đọc kết quả để tiếp tục củng cố.",
      "caption": "Các bước chuẩn bị: ôn kỹ năng, đặt lịch, làm quen giao diện thi và đọc kết quả để tiếp tục củng cố.",
      "sourceLabel": "DUA DataLab · sơ đồ bài học",
      "placement": "concept"
    }
  ]
}
