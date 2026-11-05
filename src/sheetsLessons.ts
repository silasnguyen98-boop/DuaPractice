import beginnerLessons from './sheetsBeginnerLessons.json' with {type:'json'}
export type SheetsLesson = {
 id:string;title:string;category:string;intro:string;goal:string;needs:string
 sections:{title:string;text:string;formula?:string;result?:string;steps?:string[];optional?:boolean}[]
 exercise:string;answer:string;notes:string[];sources:{title:string;url:string}[]
}
export const sheetsTitle='Google Sheet cho Data Analyst (Cơ bản)'

// All business examples are original, fictional learning data. Amounts are thousand VND.
export const sheetsColumns = ['order_id', 'order_date', 'customer_id', 'product_id', 'region', 'quantity', 'unit_price', 'status', 'revenue', 'month']
export const sheetsRows = [
  ['O01', '2026-01-05', 'C01', 'P01', 'Bắc', '2', '100', 'Paid'],
  ['O02', '2026-01-12', 'C02', 'P02', 'Nam', '1', '300', 'Paid'],
  ['O03', '2026-01-20', 'C01', 'P01', 'Bắc', '1', '100', 'Cancelled'],
  ['O04', '2026-02-03', 'C03', 'P01', 'Bắc', '3', '100', 'Paid'],
  ['O05', '2026-02-14', 'C02', 'P02', 'Nam', '2', '300', 'Paid'],
  ['O06', '2026-02-20', 'C04', 'P03', 'Nam', '1', '900', 'Paid'],
]
export const sheetsProducts = [['P01', 'Sổ tay', 'Văn phòng phẩm'], ['P02', 'Bút máy', 'Văn phòng phẩm'], ['P03', 'Đèn bàn', 'Gia dụng']]
export const sheetsSetup = '=IF(H2="Paid",F2*G2,0)'
export const sheetsMonth = '=DATE(YEAR(B2),MONTH(B2),1)'

export const sheetsLessons:SheetsLesson[]=beginnerLessons
