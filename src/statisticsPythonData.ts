export const sampleOrderAmounts = [
  [100, 120, 120, 130, 130],
  [90, 100, 110, 120, 400],
]
export const sampleSurvey = [
  {channel: 'Website', respondents: 400, satisfied: 260},
  {channel: 'Cửa hàng', respondents: 100, satisfied: 50},
]
export const sampleExperiment = [
  {variant: 'A', people: 2000, buyers: 160},
  {variant: 'B', people: 2000, buyers: 196},
]
export const sampleShipping = {viewers: 800, buyers: 120}
export const experimentSize = sampleExperiment.reduce((sum, {people}) => sum + people, 0)

export const statisticsPythonSetup = `import numpy as np
import pandas as pd

# Bộ dữ liệu giả lập Dưa Home. Cùng seed thì kết quả lặp lại được.
rng = np.random.default_rng(42)

orders = pd.DataFrame({
    "order_id": [f"DH{i:03}" for i in range(1, 11)],
    "customer_id": ["C01", "C02", "C03", "C01", "C04", "C05", "C02", "C06", "C04", "C07"],
    "month": ["Tháng 1"] * 5 + ["Tháng 2"] * 5,
    "channel": ["Website", "Cửa hàng", "Website", "Cửa hàng", "Website",
                "Cửa hàng", "Website", "Website", "Cửa hàng", "Website"],
    "amount": ${JSON.stringify(sampleOrderAmounts.flat())},
})

day = np.arange(84)
date = pd.date_range("2026-01-01", periods=len(day))
weekend = date.dayofweek >= 5
promo = rng.random(len(day)) < np.where(weekend, 0.72, 0.25)
ad_spend = 2 + 0.035 * day + 0.9 * weekend + rng.normal(0, 0.35, len(day))
daily = pd.DataFrame({
    "date": date,
    "weekend": weekend,
    "promo": promo,
    "ad_spend": ad_spend.round(2),
    "revenue": (19 + 1.8 * ad_spend + 3 * weekend + 1.4 * promo
                + 0.07 * day + rng.normal(0, 1.2, len(day))).round(2),
})

survey = pd.DataFrame({
    "channel": ${sampleSurvey.map(({channel,respondents}) => `[${JSON.stringify(channel)}] * ${respondents}`).join(' + ')},
    "satisfied": ${sampleSurvey.map(({respondents,satisfied}) => `[1] * ${satisfied} + [0] * ${respondents - satisfied}`).join(' + ')},
})

deliveries = pd.DataFrame({
    "channel": np.repeat(["Website", "Cửa hàng", "Sàn"], 60),
    "days": np.concatenate([
        rng.normal(2.4, 0.55, 60),
        rng.normal(1.8, 0.52, 60),
        rng.normal(2.7, 0.58, 60),
    ]).round(2),
})

# Mỗi dòng là một người tham gia, chỉ được phân vào một phiên bản.
# Số lượt mua được đặt sẵn để dễ kiểm tra phép tính trong khóa học.
visits = pd.DataFrame({
    "visitor_id": np.arange(1, ${1 + experimentSize}),
    "variant": rng.permutation(${sampleExperiment.map(({variant,people}) => `[${JSON.stringify(variant)}] * ${people}`).join(' + ')}),
    "device": rng.choice(["Điện thoại", "Máy tính"], ${experimentSize}, p=[0.65, 0.35]),
    "purchased": 0,
    "viewed_shipping": 0,
})
for variant, buyers in ${JSON.stringify(sampleExperiment.map(({variant,buyers}) => [variant,buyers]))}:
    candidates = visits.index[visits["variant"] == variant]
    visits.loc[rng.choice(candidates, buyers, replace=False), "purchased"] = 1

for purchased, viewers in [(1, ${sampleShipping.buyers}), (0, ${sampleShipping.viewers - sampleShipping.buyers})]:
    candidates = visits.index[visits["purchased"] == purchased]
    visits.loc[rng.choice(candidates, viewers, replace=False), "viewed_shipping"] = 1
`
