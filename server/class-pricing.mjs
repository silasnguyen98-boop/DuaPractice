export function applyClassOffer(course, now = Date.now()) {
  if (!course.id.startsWith('classes/') || !course.discountBefore) return course
  const offerActive = course.pricing === 'paid' && course.priceVnd === course.originalPriceVnd && now < Date.parse(`${course.discountBefore}T00:00:00+07:00`)
  return {...course, offerActive, priceVnd: offerActive ? course.earlyPriceVnd : course.priceVnd}
}
