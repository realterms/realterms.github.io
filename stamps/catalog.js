// Everything the shop owner edits lives here: business details, stamp types, sizes and inks.
window.SHOP = {
  name: 'Your Stamp Shop',
  note: 'Sample built by Demosala. Shop name, sizes and models are placeholders.',
  whatsapp: '',               // e.g. '34600000000'  (empty = button shows how it would work)
  email: '',                  // e.g. 'orders@yourshop.com'
  types: [
    { id: 'self',   name: 'Self-inking', text: 'Built-in pad that re-inks after every press. For daily office use.' },
    { id: 'pre',    name: 'Pre-inked',   text: 'Ink sits inside the die. The cleanest, quietest impression.' },
    { id: 'rubber', name: 'Rubber',      text: 'Classic handle with a separate ink pad. Works on almost any surface.' }
  ],
  sizes: [                    // millimetres; shape: 'rect' or 'round'
    { id: 'r38', w: 38, h: 14, shape: 'rect'  },
    { id: 'r47', w: 47, h: 18, shape: 'rect'  },
    { id: 'r58', w: 58, h: 22, shape: 'rect'  },
    { id: 'o30', w: 30, h: 30, shape: 'round' },
    { id: 'o40', w: 40, h: 40, shape: 'round' }
  ],
  inks: [
    { name: 'Blue',   hex: '#1f3fa8' }, { name: 'Black', hex: '#1b1b1f' }, { name: 'Red', hex: '#c4242b' },
    { name: 'Green',  hex: '#17714a' }, { name: 'Violet', hex: '#5b2d91' }
  ]
};
