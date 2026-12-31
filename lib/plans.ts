// What the released app's ready plans offer (assets/plans there): the days a week of each kind, and the special
// ones by name. It is a copy by hand: look at it again when the app's plans change.
export const PLANS = [
  { where: 'At the gym', days: [1, 2, 3, 4, 5, 6], note: 'New or already lifting. Also glutes and legs, and an easy day.' },
  { where: 'With dumbbells', days: [1, 2, 3, 4, 5], note: 'Two dumbbells at home. Also a busy day in 30 minutes.' },
  { where: 'No equipment', days: [1, 2, 3, 4], note: 'Some floor is enough. Also a quiet workout and stretching.' },
  { where: 'Gentle start', days: [3], note: 'For older people, or if you are unsure or out of shape. A chair, a wall and a counter.' },
] as const;
