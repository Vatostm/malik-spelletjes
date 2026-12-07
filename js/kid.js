/* Which child is this copy for?
   The page sets window.KID before this file loads:
     index.html        -> window.KID = 'malik'
     rayan/index.html  -> window.KID = 'rayan'
   Everything else (games, voices, updates) is shared. Each child keeps their own stars and progress. */
const KIDS = {
  malik: { name: 'Malik Jakub', call: 'Malik' },
  // sayAs: how the voice recorder should pronounce the name (spelling only used for the recordings)
  rayan: { name: 'Rayan', call: 'Rayan', sayAs: { nl: 'Rajaan', pl: 'Rajan', en: 'Rah-yahn' } }
};
const KID_ID = (typeof window !== 'undefined' && window.KID && KIDS[window.KID]) ? window.KID : 'malik';
const KID = KIDS[KID_ID];
