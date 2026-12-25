// Drawings share a 320 × 240 canvas
export const products = [
  {
    name: "Apples",
    amount: "1 kg",
    price: 3.9,
    art: (
      <>
        <path d="M92 118c-34-20-62 8-54 48 6 32 32 50 54 40 22 10 48-8 54-40 8-40-20-68-54-48z" fill="#8a5a4c"/>
        <path d="M92 118c0-18 6-30 18-38" stroke="#5f5648" strokeWidth="7" fill="none" strokeLinecap="round"/>
        <path d="M104 96c10-18 28-20 38-16-6 16-20 24-38 16z" fill="#7d8a68"/>
        <path d="M222 104c-36-22-66 8-58 52 7 34 34 54 58 43 24 11 51-9 58-43 8-44-22-74-58-52z" fill="#7d8a68"/>
        <path d="M222 104c0-16 4-26 12-34" stroke="#5f5648" strokeWidth="7" fill="none" strokeLinecap="round"/>
        <path d="M184 128c-6 10-7 22-4 34M56 138c-5 8-6 18-4 28" stroke="#ecebe6" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".35"/>
      </>
    ),
  },
  {
    name: "Milk",
    amount: "1 l",
    price: 1.6,
    art: (
      <>
        <path d="M112 84L132 36h62l18 48v132H112z" fill="#c9c8c2"/>
        <path d="M178 84l16-48 18 48v132h-34z" fill="#9b9c98"/>
        <path d="M128 22h70v16h-70z" fill="#77797a"/>
        <path d="M112 118h66v52h-66z" fill="#62707a"/>
        <path d="M178 118h34v52h-34z" fill="#4e5a62"/>
        <path d="M145 126c-10 16-13 20-13 26a13 13 0 0026 0c0-6-3-10-13-26z" fill="#ecebe6"/>
      </>
    ),
  },
  {
    name: "Bread",
    amount: "500 g",
    price: 2.7,
    art: (
      <>
        <path d="M52 148c-14-54 40-84 108-84s122 30 108 84c-3 14-8 44-10 52H62c-2-8-7-38-10-52z" fill="#a07a4f"/>
        <path d="M52 148c-14-54 40-84 108-84s122 30 108 84c-40-18-176-18-216 0z" fill="#b98f60"/>
        <path d="M104 82l20 42M150 72l16 46M198 76l12 44" stroke="#e0c9a2" strokeWidth="9" strokeLinecap="round"/>
      </>
    ),
  },
  {
    name: "Cheese",
    amount: "200 g",
    price: 4.95,
    art: (
      <>
        <path d="M42 142L226 62c30 10 50 36 52 80z" fill="#d3b979"/>
        <path d="M42 142h236v58H42z" fill="#b89b5c"/>
        <g fill="#8f7843">
        <circle cx="96" cy="172" r="13"/>
        <circle cx="168" cy="166" r="9"/>
        <circle cx="228" cy="178" r="15"/>
        </g>
        <ellipse cx="200" cy="108" rx="18" ry="10" fill="#b89b5c"/>
      </>
    ),
  },
  {
    name: "Chocolate",
    amount: "100 g",
    price: 2.2,
    art: (
      <>
        <path d="M74 44h172v90H74z" fill="#5a3f31"/>
        <path d="M80 50h48v34H80zM136 50h48v34h-48zM192 50h48v34h-48zM80 92h48v34H80zM136 92h48v34h-48zM192 92h48v34h-48z" fill="#6e4e3d"/>
        <path d="M66 122h188v86H66z" fill="#77797a"/>
        <path d="M66 122l16 10 16-10 16 10 16-10 16 10 16-10 16 10 16-10 16 10 16-10 16 10 12-10v14H66z" fill="#c9c8c2"/>
        <path d="M96 162h128M96 182h84" stroke="#c9c8c2" strokeWidth="8"/>
      </>
    ),
  },
];
