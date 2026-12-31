// The ready plans of the released app, by their real titles and days a week (assets/plans there).
export const PLANS = [
  {
    where: 'At the gym',
    who: 'From your first day to six days a week.',
    plans: [
      ['New to the gym, 2 days', 2],
      ['New to the gym, 3 days', 3],
      ['New to the gym, 4 days', 4],
      ['Already lifting, 2 days', 2],
      ['Already lifting, 3 days', 3],
      ['Already lifting, 4 days', 4],
      ['Already lifting, 5 days', 5],
      ['Already lifting, 6 days', 6],
      ['Glutes and legs, 3 days', 3],
      ['Gym once a week, 45 min', 1],
      ['Easy day at the gym, 50 min', 1],
    ],
  },
  {
    where: 'With dumbbells',
    who: 'At home, with two dumbbells.',
    plans: [
      ['At home with dumbbells, 2 days', 2],
      ['At home with dumbbells, 3 days', 3],
      ['At home with dumbbells, 4 days', 4],
      ['At home with dumbbells, 5 days', 5],
      ['Dumbbells once a week, 55 min', 1],
      ['Busy day with dumbbells, 30 min', 1],
    ],
  },
  {
    where: 'No equipment',
    who: 'Some floor is enough.',
    plans: [
      ['No equipment, 2 days', 2],
      ['No equipment, 3 days', 3],
      ['No equipment, 4 days', 4],
      ['No equipment once a week, 50 min', 1],
      ['Quiet workout, 20 min', 1],
      ['Stretching, 20 min', 1],
    ],
  },
  {
    where: 'Gentle start',
    who: 'For older people, or if you are unsure or out of shape. Strength and balance with a chair, a wall and a kitchen counter.',
    plans: [['Gentle start, 3 days', 3]],
  },
] as const;
