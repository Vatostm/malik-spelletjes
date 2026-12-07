/* Which child is this copy for?
   The page sets window.KID before this file loads:
     index.html        -> window.KID = 'malik'
     rayan/index.html  -> window.KID = 'rayan'
   Everything else (games, voices, updates) is shared. Each child keeps their own stars and progress. */
const KIDS = {
  malik: { name: 'Malik Jakub', call: 'Malik' },
  rayan: { name: 'Rayan', call: 'Rayan' }
};
const KID_ID = (typeof window !== 'undefined' && window.KID && KIDS[window.KID]) ? window.KID : 'malik';
const KID = KIDS[KID_ID];
