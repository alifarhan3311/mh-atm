# Smart Access Solution

Website for an Ontario ATM placement and cash management company. React 19 (JSX), Vite, Three.js, GSAP and Lenis.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # output in dist/
```

- `src/lib/content.js`: all business copy, prices, addresses and specs
- `src/three/`: 3D scenes (`seasons` for the home page, `showroom` for ATM machines, `ontario` for the maps)
- `src/components/`, `src/pages/`, `src/styles/`: interface

**Forms:** set `VITE_FORM_ENDPOINT` (see `.env.example`) to receive form submissions as JSON. Without it, forms open the visitor's email app addressed to info@mhatm.ca.

**Hosting:** serve `index.html` for unknown paths so that links such as `/about` work on refresh.
