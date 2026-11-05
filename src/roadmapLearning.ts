
export type RoadmapResource = {course:string;lesson?:string;embedded?:boolean}
export type RoadmapPair = {id:string;title:string;note?:string;study:RoadmapResource[];practice:RoadmapResource[]}
const course=(id:string):RoadmapResource=>({course:id})
const exercise=(id:string,lesson:string):RoadmapResource=>({course:id,lesson,embedded:true})
export const roadmapLearning:Record<string,RoadmapPair[]>={
 foundation:[
  {id:'da-foundation',title:'Hiểu công việc trước khi chọn công cụ',study:[course('theory/da101')],practice:[exercise('theory/da101','da101-16')]},
  {id:'thinking',title:'Đặt câu hỏi và đọc chỉ số',study:[course('theory/data-driven'),course('theory/business-thinking'),course('theory/kpi-metrics')],practice:[exercise('theory/data-driven','data-driven-19'),exercise('theory/business-thinking','business-12'),exercise('theory/kpi-metrics','metrics-12')]},
 ],
 sheets:[
  {id:'excel',title:'Bắt đầu với Excel',note:'Chọn Excel hoặc Google Sheets theo công cụ bạn đang dùng; không cần hoàn thành cả hai trước khi học SQL.',study:[course('theory/excel')],practice:[exercise('theory/excel','excel-15'),exercise('theory/excel','excel-21')]},
  {id:'sheets',title:'Hoặc học bằng Google Sheets',study:[course('theory/google-sheets')],practice:[exercise('theory/google-sheets','sheets-14')]},
 ],
 sql:[
  {id:'sql-basic',title:'SQL cơ bản → luyện truy vấn',study:[course('theory/sql')],practice:[course('practice/sql')]},
  {id:'sql-advanced',title:'SQL nâng cao → giải bài nhiều bước',study:[course('theory/sql-advanced')],practice:[course('practice/sql-advanced')]},
 ],
 quality:[
  {id:'clean-sheets',title:'Kiểm tra bảng tính',study:[{course:'theory/google-sheets',lesson:'sheets-03'}],practice:[exercise('theory/google-sheets','sheets-12')]},
  {id:'clean-python',title:'Làm sạch và kiểm tra bằng pandas',note:'Có thể quay lại phần này sau chặng Python nếu bạn chưa viết Python.',study:[{course:'theory/python-data-analyst',lesson:'py-da-basic-05-01'},{course:'theory/python-data-analyst',lesson:'py-da-basic-05-03'}],practice:[{course:'practice/python-data-analyst',lesson:'py-da-cleaning-01'},{course:'practice/python-data-analyst',lesson:'py-da-validation-02'}]},
 ],
 statistics:[
  {id:'math',title:'Tỷ lệ, tăng trưởng và trọng số',study:[course('theory/applied-math')],practice:[exercise('theory/applied-math','math-04-2')]},
  {id:'statistics',title:'Thống kê và kiểm chứng',study:[course('theory/statistics')],practice:[exercise('theory/statistics','statistics-14')]},
 ],
 python:[
  {id:'python-basics',title:'Viết Python và rèn tư duy',study:[course('theory/python'),course('theory/python-intermediate')],practice:[course('practice/python'),course('practice/python-thinking')]},
  {id:'python-analysis',title:'Phân tích dữ liệu từ cơ bản đến nâng cao',study:[course('theory/python-data-analyst'),course('theory/python-data-analyst-intermediate'),course('theory/python-data-analyst-advanced')],practice:[course('practice/python-data-analyst')]},
 ],
 dashboard:[
  {id:'powerbi',title:'Mô hình và báo cáo Power BI',study:[course('certification/power-bi')],practice:[exercise('certification/power-bi','case-study')]},
  {id:'storytelling',title:'Chọn biểu đồ và giải thích kết quả',study:[course('theory/data-storytelling')],practice:[course('practice/python-visualization')]},
 ],
 portfolio:[
  {id:'portfolio',title:'Đưa dự án vào hồ sơ ứng tuyển',study:[course('theory/cv-portfolio-da')],practice:[exercise('theory/cv-portfolio-da','cv-portfolio-15'),exercise('theory/cv-portfolio-da','cv-portfolio-16')]},
  {id:'interview',title:'Luyện trình bày và trả lời phỏng vấn',study:[course('theory/da-interview-intern')],practice:[exercise('theory/da-interview-intern','interview-intern-05')]},
 ],
}
export const roadmapDomains:RoadmapPair[]=[
 {id:'banking',title:'Ngân hàng',note:'Sau SQL cơ bản và phần nghiệp vụ, chọn một bộ dữ liệu để bắt đầu. Năm bộ là các hướng luyện khác nhau, không phải năm lớp bắt buộc học hết.',study:[course('theory/banking-analytics')],practice:[course('practice/sql-retail-banking'),course('practice/sql-credit'),course('practice/sql-banking-fraud'),course('practice/sql-banking-debt-collection'),course('practice/sql-digital-banking')]},
 {id:'product',title:'Sản phẩm số & tăng trưởng',study:[course('theory/product-analytics'),course('theory/growth-analytics')],practice:[course('practice/sql-product')]},
 {id:'marketing',title:'Marketing',study:[course('theory/domain-knowledge'),course('theory/data-driven-marketing')],practice:[course('practice/sql-marketing')]},
 {id:'ecommerce',title:'Thương mại điện tử',study:[course('theory/ecommerce-analytics')],practice:[exercise('theory/ecommerce-analytics','ecommerce-14')]},
 {id:'finance',title:'Tài chính',study:[course('theory/financial-analytics')],practice:[exercise('theory/financial-analytics','finance-13')]},
 {id:'operations',title:'Vận hành',study:[course('theory/operations-analytics')],practice:[exercise('theory/operations-analytics','operations-15')]},
]
