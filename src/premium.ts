/**
 * Premium is one in-app purchase at $2.99.
 * The StoreKit / Play product id is not issued yet. Do not treat this
 * placeholder as a real product id.
 */
export const PREMIUM_PRODUCT_ID = 'PLACEHOLDER_STOREKIT_PRODUCT_ID';
export const PREMIUM_PRICE = '$2.99';

export const PREMIUM_FEATURES = [
  {
    title: 'More than 2 presses a day',
    detail: 'Free play stays at 2 presses a day with each friend. Premium lifts that limit. Nobody is told.',
  },
  {
    title: 'Chat after a match',
    detail: 'Chat and Notify + chat stay locked until Premium is purchased.',
  },
  {
    title: 'Hide your match count',
    detail: 'Unlocks a toggle. Your count stays visible until you turn it on. Friends then see Hidden. You still see your number.',
  },
  {
    title: 'Auto-press with a friend',
    detail: 'Press a chosen friend\'s button for you. They are not told, and the button looks the same. A match still needs them to press too.',
  },
] as const;
